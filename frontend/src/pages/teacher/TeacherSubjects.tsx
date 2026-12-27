import { useEffect, useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { getTeacherSubjectPool, updateTeacherMySubjects } from '../../services/subject.service';
import type { SubjectSelectionItem } from '../../types/api';
import { BookOpen, CheckCircle2, Save, Users } from 'lucide-react';

export function TeacherSubjects() {
  const [pool, setPool] = useState<SubjectSelectionItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [semesterFilter, setSemesterFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await getTeacherSubjectPool();
        setPool(data);
        setSelectedIds(data.filter((s) => s.selected).map((s) => s.id));
        setError('');
      } catch (err: any) {
        setError(err.detail || 'Failed to load department subjects.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const toggleSubject = (id: number) => {
    setSuccessMsg('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      await updateTeacherMySubjects(selectedIds);
      const updated = await getTeacherSubjectPool();
      setPool(updated);
      setSelectedIds(updated.filter((s) => s.selected).map((s) => s.id));
      setSuccessMsg('Your teaching subjects have been saved.');
    } catch (err: any) {
      setError(err.detail || 'Failed to save subjects.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <PageSkeleton />;

  const semesters = Array.from(new Set(pool.map((s) => s.semester))).sort((a, b) => a - b);
  const visibleSubjects = semesterFilter
    ? pool.filter((s) => s.semester === Number(semesterFilter))
    : pool;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>My Teaching Subjects</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select the subjects you teach. When starting an attendance session, only students enrolled in that subject will appear.
          </p>
        </div>
        <Button onClick={handleSave} isLoading={isSaving} disabled={pool.length === 0}>
          <Save className="w-4 h-4 mr-2" aria-hidden="true" />
          Save Subjects ({selectedIds.length})
        </Button>
      </div>

      <ErrorMessage message={error} />
      {successMsg && (
        <div
          role="status"
          className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 rounded-lg text-sm flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {semesters.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={semesterFilter === '' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSemesterFilter('')}
          >
            All Semesters
          </Button>
          {semesters.map((sem) => (
            <Button
              key={sem}
              variant={semesterFilter === String(sem) ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setSemesterFilter(String(sem))}
            >
              Sem {sem}
            </Button>
          ))}
        </div>
      )}

      {visibleSubjects.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-300 dark:border-slate-700">
          <CardContent className="text-center py-10">
            <BookOpen className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-1">
              No Subjects Available Yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Your HOD hasn&apos;t added any subjects for this department yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleSubjects.map((subject) => {
            const checked = selectedIds.includes(subject.id);
            return (
              <label
                key={subject.id}
                className={`block cursor-pointer rounded-xl border p-5 transition-colors duration-150 ${
                  checked
                    ? 'bg-blue-50/70 dark:bg-blue-950/35 border-blue-500 dark:border-blue-500/80'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSubject(subject.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-data font-semibold text-slate-600 dark:text-slate-300">
                        {subject.code}
                      </span>
                      <Badge variant="info">Sem {subject.semester}</Badge>
                    </div>
                    <p className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {subject.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-data">
                      <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {subject.enrolled_students_count} enrolled student(s)
                    </p>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
