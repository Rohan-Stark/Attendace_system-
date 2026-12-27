from sqlalchemy import Column, Integer, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from .base import Base, TimestampMixin


class StudentSubject(TimestampMixin, Base):
    __tablename__ = "student_subjects"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True)

    student = relationship("StudentProfile", back_populates="subject_enrollments")
    subject = relationship("Subject", back_populates="student_enrollments")

    __table_args__ = (
        UniqueConstraint("student_id", "subject_id", name="uix_student_subject"),
    )


class TeacherSubject(TimestampMixin, Base):
    __tablename__ = "teacher_subjects"

    id = Column(Integer, primary_key=True, index=True)
    teacher_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True)

    teacher = relationship("User")
    subject = relationship("Subject", back_populates="teacher_assignments")

    __table_args__ = (
        UniqueConstraint("teacher_user_id", "subject_id", name="uix_teacher_subject"),
    )
