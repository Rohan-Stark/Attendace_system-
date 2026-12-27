import { del, get, post, put } from '../lib/api-client';
import type {
  SubjectItem,
  SubjectCreate,
  SubjectSelectionItem,
  StudentSubjectPoolResponse,
} from '../types/api';

/* ── HOD Subject Management ── */

export function getHodSubjects(semester?: number): Promise<SubjectItem[]> {
  const query = semester ? `?semester=${semester}` : '';
  return get<SubjectItem[]>(`/subjects/hod${query}`);
}

export function createHodSubject(data: SubjectCreate): Promise<SubjectItem> {
  return post<SubjectItem>('/subjects/hod', data);
}

export function removeHodSubject(subjectId: number): Promise<{ message: string }> {
  return del<{ message: string }>(`/subjects/hod/${subjectId}`);
}

/* ── Teacher Subject Selection ── */

export function getTeacherSubjectPool(semester?: number): Promise<SubjectSelectionItem[]> {
  const query = semester ? `?semester=${semester}` : '';
  return get<SubjectSelectionItem[]>(`/subjects/teacher/pool${query}`);
}

export function getTeacherMySubjects(): Promise<SubjectSelectionItem[]> {
  return get<SubjectSelectionItem[]>('/subjects/teacher/mine');
}

export function updateTeacherMySubjects(subjectIds: number[]): Promise<SubjectSelectionItem[]> {
  return put<SubjectSelectionItem[]>('/subjects/teacher/mine', { subject_ids: subjectIds });
}

/* ── Student Subject Selection ── */

export function getStudentSubjectPool(): Promise<StudentSubjectPoolResponse> {
  return get<StudentSubjectPoolResponse>('/subjects/student/pool');
}

export function updateStudentMySubjects(subjectIds: number[]): Promise<StudentSubjectPoolResponse> {
  return put<StudentSubjectPoolResponse>('/subjects/student/mine', { subject_ids: subjectIds });
}
