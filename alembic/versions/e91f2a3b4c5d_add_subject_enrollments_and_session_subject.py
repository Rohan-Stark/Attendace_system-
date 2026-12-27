"""Add student_subjects, teacher_subjects, and class_sessions.subject_id

Revision ID: e91f2a3b4c5d
Revises: dc6ba12d3d3c
Create Date: 2026-12-28 00:08:00.000000
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = "e91f2a3b4c5d"
down_revision: Union[str, None] = "dc6ba12d3d3c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "student_subjects",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("student_id", sa.Integer(), sa.ForeignKey("student_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("subject_id", sa.Integer(), sa.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True),
        sa.UniqueConstraint("student_id", "subject_id", name="uix_student_subject"),
    )
    op.create_index("ix_student_subjects_id", "student_subjects", ["id"])
    op.create_index("ix_student_subjects_student_id", "student_subjects", ["student_id"])
    op.create_index("ix_student_subjects_subject_id", "student_subjects", ["subject_id"])

    op.create_table(
        "teacher_subjects",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("teacher_user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("subject_id", sa.Integer(), sa.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True),
        sa.UniqueConstraint("teacher_user_id", "subject_id", name="uix_teacher_subject"),
    )
    op.create_index("ix_teacher_subjects_id", "teacher_subjects", ["id"])
    op.create_index("ix_teacher_subjects_teacher_user_id", "teacher_subjects", ["teacher_user_id"])
    op.create_index("ix_teacher_subjects_subject_id", "teacher_subjects", ["subject_id"])

    op.add_column(
        "class_sessions",
        sa.Column("subject_id", sa.Integer(), sa.ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True),
    )
    op.create_index("ix_class_sessions_subject_id", "class_sessions", ["subject_id"])


def downgrade() -> None:
    op.drop_index("ix_class_sessions_subject_id", table_name="class_sessions")
    op.drop_column("class_sessions", "subject_id")

    op.drop_index("ix_teacher_subjects_subject_id", table_name="teacher_subjects")
    op.drop_index("ix_teacher_subjects_teacher_user_id", table_name="teacher_subjects")
    op.drop_index("ix_teacher_subjects_id", table_name="teacher_subjects")
    op.drop_table("teacher_subjects")

    op.drop_index("ix_student_subjects_subject_id", table_name="student_subjects")
    op.drop_index("ix_student_subjects_student_id", table_name="student_subjects")
    op.drop_index("ix_student_subjects_id", table_name="student_subjects")
    op.drop_table("student_subjects")
