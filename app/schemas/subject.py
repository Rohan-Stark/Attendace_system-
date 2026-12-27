from pydantic import BaseModel, Field
from typing import List, Optional


class SubjectCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    code: str = Field(..., min_length=2, max_length=50)
    semester: int = Field(..., ge=1, le=8)


class SubjectResponse(BaseModel):
    id: int
    name: str
    code: str
    semester: int
    department_id: int
    is_active: bool
    enrolled_students_count: int = 0
    assigned_teachers_count: int = 0

    class Config:
        from_attributes = True


class SubjectSelectionItem(BaseModel):
    id: int
    name: str
    code: str
    semester: int
    selected: bool = False
    enrolled_students_count: int = 0


class SubjectSelectionUpdate(BaseModel):
    subject_ids: List[int] = Field(default_factory=list)


class StudentSubjectPoolResponse(BaseModel):
    semester: int
    subjects: List[SubjectSelectionItem]
