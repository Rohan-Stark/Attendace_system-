from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.user import User
from app.models.subject import Subject
from app.models.subject_enrollment import StudentSubject, TeacherSubject
from app.models.student import StudentProfile
from app.models.session import ClassSession
from app.models.attendance import AttendanceRecord
from app.schemas.subject import (
    SubjectCreate,
    SubjectResponse,
    SubjectSelectionItem,
    SubjectSelectionUpdate,
    StudentSubjectPoolResponse,
)
from app.services.audit import log_audit

router = APIRouter(prefix="/subjects", tags=["subjects"])


def _subject_counts(db: Session, subject_ids: List[int]):
    if not subject_ids:
        return {}, {}
    student_counts = dict(
        db.query(StudentSubject.subject_id, func.count(StudentSubject.id))
        .filter(StudentSubject.subject_id.in_(subject_ids))
        .group_by(StudentSubject.subject_id)
        .all()
    )
    teacher_counts = dict(
        db.query(TeacherSubject.subject_id, func.count(TeacherSubject.id))
        .filter(TeacherSubject.subject_id.in_(subject_ids))
        .group_by(TeacherSubject.subject_id)
        .all()
    )
    return student_counts, teacher_counts


# ══════════════════════════════════════════════════
# HOD ENDPOINTS (Manage department subject pool)
# ══════════════════════════════════════════════════

@router.get("/hod", response_model=List[SubjectResponse])
def list_hod_subjects(
    semester: Optional[int] = Query(None, ge=1, le=8),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("hod")),
):
    query = db.query(Subject).filter(
        Subject.department_id == current_user.department_id,
        Subject.is_active == True,
    )
    if semester is not None:
        query = query.filter(Subject.semester == semester)
    subjects = query.order_by(Subject.semester.asc(), Subject.code.asc()).all()
    s_counts, t_counts = _subject_counts(db, [s.id for s in subjects])

    return [
        SubjectResponse(
            id=s.id,
            name=s.name,
            code=s.code,
            semester=s.semester,
            department_id=s.department_id,
            is_active=s.is_active,
            enrolled_students_count=s_counts.get(s.id, 0),
            assigned_teachers_count=t_counts.get(s.id, 0),
        )
        for s in subjects
    ]


@router.post("/hod", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(
    body: SubjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("hod")),
):
    code = body.code.strip().upper()
    name = body.name.strip()
    existing = db.query(Subject).filter(Subject.code == code).first()
    if existing:
        if not existing.is_active and existing.department_id == current_user.department_id:
            existing.name = name
            existing.semester = body.semester
            existing.is_active = True
            log_audit(
                db,
                current_user.id,
                "reactivate_subject",
                "Subject",
                existing.id,
                new_value={"name": name, "code": code, "semester": body.semester},
            )
            db.commit()
            db.refresh(existing)
            return SubjectResponse(
                id=existing.id,
                name=existing.name,
                code=existing.code,
                semester=existing.semester,
                department_id=existing.department_id,
                is_active=existing.is_active,
            )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Subject code '{code}' already exists.",
        )

    subject = Subject(
        name=name,
        code=code,
        semester=body.semester,
        department_id=current_user.department_id,
        is_active=True,
    )
    db.add(subject)
    db.flush()
    log_audit(
        db,
        current_user.id,
        "create_subject",
        "Subject",
        subject.id,
        new_value={"name": name, "code": code, "semester": body.semester},
    )
    db.commit()
    db.refresh(subject)
    return SubjectResponse(
        id=subject.id,
        name=subject.name,
        code=subject.code,
        semester=subject.semester,
        department_id=subject.department_id,
        is_active=subject.is_active,
    )


@router.delete("/hod/{subject_id}")
def remove_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("hod")),
):
    subject = db.query(Subject).filter(
        Subject.id == subject_id,
        Subject.department_id == current_user.department_id,
    ).first()
    if not subject:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subject not found.")

    # Remove active enrollments/assignments so it no longer appears in pickers
    db.query(StudentSubject).filter(StudentSubject.subject_id == subject.id).delete(synchronize_session=False)
    db.query(TeacherSubject).filter(TeacherSubject.subject_id == subject.id).delete(synchronize_session=False)

    has_history = (
        db.query(ClassSession.id).filter(ClassSession.subject_id == subject.id).first() is not None
        or db.query(AttendanceRecord.id).filter(AttendanceRecord.subject_id == subject.id).first() is not None
    )

    log_audit(
        db,
        current_user.id,
        "remove_subject",
        "Subject",
        subject.id,
        old_value={"name": subject.name, "code": subject.code, "semester": subject.semester},
    )

    if has_history:
        subject.is_active = False
    else:
        db.delete(subject)

    db.commit()
    return {"message": "Subject removed successfully."}


# ══════════════════════════════════════════════════
# TEACHER ENDPOINTS (Select subjects they teach)
# ══════════════════════════════════════════════════

@router.get("/teacher/pool", response_model=List[SubjectSelectionItem])
def get_teacher_subject_pool(
    semester: Optional[int] = Query(None, ge=1, le=8),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("teacher")),
):
    query = db.query(Subject).filter(
        Subject.department_id == current_user.department_id,
        Subject.is_active == True,
    )
    if semester is not None:
        query = query.filter(Subject.semester == semester)
    subjects = query.order_by(Subject.semester.asc(), Subject.code.asc()).all()

    assigned_ids = {
        row[0]
        for row in db.query(TeacherSubject.subject_id)
        .filter(TeacherSubject.teacher_user_id == current_user.id)
        .all()
    }
    s_counts, _ = _subject_counts(db, [s.id for s in subjects])

    return [
        SubjectSelectionItem(
            id=s.id,
            name=s.name,
            code=s.code,
            semester=s.semester,
            selected=s.id in assigned_ids,
            enrolled_students_count=s_counts.get(s.id, 0),
        )
        for s in subjects
    ]


@router.get("/teacher/mine", response_model=List[SubjectSelectionItem])
def get_teacher_my_subjects(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("teacher")),
):
    subjects = (
        db.query(Subject)
        .join(TeacherSubject, TeacherSubject.subject_id == Subject.id)
        .filter(
            TeacherSubject.teacher_user_id == current_user.id,
            Subject.department_id == current_user.department_id,
            Subject.is_active == True,
        )
        .order_by(Subject.semester.asc(), Subject.code.asc())
        .all()
    )
    s_counts, _ = _subject_counts(db, [s.id for s in subjects])
    return [
        SubjectSelectionItem(
            id=s.id,
            name=s.name,
            code=s.code,
            semester=s.semester,
            selected=True,
            enrolled_students_count=s_counts.get(s.id, 0),
        )
        for s in subjects
    ]


@router.put("/teacher/mine", response_model=List[SubjectSelectionItem])
def update_teacher_my_subjects(
    body: SubjectSelectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("teacher")),
):
    requested_ids = list(dict.fromkeys(body.subject_ids))
    if requested_ids:
        valid_subjects = (
            db.query(Subject)
            .filter(
                Subject.id.in_(requested_ids),
                Subject.department_id == current_user.department_id,
                Subject.is_active == True,
            )
            .all()
        )
        if len(valid_subjects) != len(requested_ids):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more selected subjects are invalid for your department.",
            )
    else:
        valid_subjects = []

    db.query(TeacherSubject).filter(
        TeacherSubject.teacher_user_id == current_user.id
    ).delete(synchronize_session=False)

    for sid in requested_ids:
        db.add(TeacherSubject(teacher_user_id=current_user.id, subject_id=sid))

    db.commit()
    return get_teacher_my_subjects(db=db, current_user=current_user)


# ══════════════════════════════════════════════════
# STUDENT ENDPOINTS (Select subjects for current semester)
# ══════════════════════════════════════════════════

@router.get("/student/pool", response_model=StudentSubjectPoolResponse)
def get_student_subject_pool(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student")),
):
    student = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found.")

    subjects = (
        db.query(Subject)
        .filter(
            Subject.department_id == current_user.department_id,
            Subject.semester == student.current_semester,
            Subject.is_active == True,
        )
        .order_by(Subject.code.asc())
        .all()
    )
    enrolled_ids = {
        row[0]
        for row in db.query(StudentSubject.subject_id)
        .filter(StudentSubject.student_id == student.id)
        .all()
    }
    return StudentSubjectPoolResponse(
        semester=student.current_semester,
        subjects=[
            SubjectSelectionItem(
                id=s.id,
                name=s.name,
                code=s.code,
                semester=s.semester,
                selected=s.id in enrolled_ids,
            )
            for s in subjects
        ],
    )


@router.put("/student/mine", response_model=StudentSubjectPoolResponse)
def update_student_my_subjects(
    body: SubjectSelectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student")),
):
    student = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found.")

    requested_ids = list(dict.fromkeys(body.subject_ids))
    if requested_ids:
        valid_subjects = (
            db.query(Subject)
            .filter(
                Subject.id.in_(requested_ids),
                Subject.department_id == current_user.department_id,
                Subject.semester == student.current_semester,
                Subject.is_active == True,
            )
            .all()
        )
        if len(valid_subjects) != len(requested_ids):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more selected subjects are not available for your current semester.",
            )

    # Replace enrollments for the student's current semester only
    current_sem_subject_ids = [
        row[0]
        for row in db.query(Subject.id)
        .filter(
            Subject.department_id == current_user.department_id,
            Subject.semester == student.current_semester,
        )
        .all()
    ]
    if current_sem_subject_ids:
        db.query(StudentSubject).filter(
            StudentSubject.student_id == student.id,
            StudentSubject.subject_id.in_(current_sem_subject_ids),
        ).delete(synchronize_session=False)

    for sid in requested_ids:
        db.add(StudentSubject(student_id=student.id, subject_id=sid))

    db.commit()
    return get_student_subject_pool(db=db, current_user=current_user)
