import { useEffect, useState, useCallback } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { Badge } from '../../components/ui/Badge';
import { getHodSubjects, createHodSubject, removeHodSubject } from '../../services/subject.service';
import type { SubjectItem } from '../../types/api';
import { BookOpen, Plus, Trash2 } from 'lucide-react';

export function SubjectManagement() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [semesterFilter, setSemesterFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Add modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [semester, setSemester] = useState('1');
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Remove confirmation state
  const [removeTarget, setRemoveTarget] = useState<SubjectItem | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const fetchSubjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getHodSubjects(semesterFilter ? Number(semesterFilter) : undefined);
      setSubjects(data);
      setError('');
    } catch (err: any) {
      setError(err.detail || 'Failed to load subjects.');
    } finally {
      setIsLoading(false);
    }
  }, [semesterFilter]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleOpenAdd = () => {
    setName('');
    setCode('');
    setSemester(semesterFilter || '1');
    setFormError('');
    setIsAddOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSaving(true);
    try {
      await createHodSubject({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        semester: Number(semester),
      });
      setIsAddOpen(false);
      await fetchSubjects();
    } catch (err: any) {
      setFormError(err.detail || 'Failed to add subject.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setIsRemoving(true);
    setError('');
    try {
      await removeHodSubject(removeTarget.id);
      setSubjects((prev) => prev.filter((s) => s.id !== removeTarget.id));
    } catch (err: any) {
      setError(err.detail || 'Failed to remove subject.');
    } finally {
      setIsRemoving(false);
      setRemoveTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Department Subjects</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Add and manage the subject pool available for teachers and students in each semester.
          </p>
        </div>
        <Button onClick={handleOpenAdd}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          Add Subject
        </Button>
      </div>

      <ErrorMessage message={error} />

      <div className="flex flex-wrap items-end gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-surface-card">
        <div className="flex flex-col space-y-1.5 w-full sm:w-44">
          <label htmlFor="hod-subject-semester-filter" className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Filter by Semester
          </label>
          <select
            id="hod-subject-semester-filter"
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
        </div>
        {semesterFilter && (
          <Button variant="secondary" size="sm" onClick={() => setSemesterFilter('')}>
            Clear Filter
          </Button>
        )}
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} cols={6} />
      ) : (
        <Table>
          <Thead>
            <Tr>
              <Th>Code</Th>
              <Th>Subject Name</Th>
              <Th>Semester</Th>
              <Th>Students</Th>
              <Th>Teachers</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {subjects.map((subject) => (
              <Tr key={subject.id}>
                <Td className="font-data font-medium text-slate-900 dark:text-white">{subject.code}</Td>
                <Td className="font-medium text-slate-900 dark:text-white">{subject.name}</Td>
                <Td>
                  <Badge variant="info">Sem {subject.semester}</Badge>
                </Td>
                <Td className="font-data">{subject.enrolled_students_count}</Td>
                <Td className="font-data">{subject.assigned_teachers_count}</Td>
                <Td>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                    onClick={() => setRemoveTarget(subject)}
                  >
                    <Trash2 className="w-4 h-4 mr-1" aria-hidden="true" />
                    Remove
                  </Button>
                </Td>
              </Tr>
            ))}
            {subjects.length === 0 && (
              <Tr>
                <Td colSpan={6} className="text-center text-slate-600 dark:text-slate-400 py-8">
                  No subjects found. Click &ldquo;Add Subject&rdquo; to create your department&apos;s subject pool.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      )}

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Subject">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <ErrorMessage message={formError} />
          <Input
            label="Subject Code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. 21EI71"
            required
          />
          <Input
            label="Subject Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Embedded Systems"
            required
          />
          <div className="flex flex-col space-y-1.5">
            <label htmlFor="add-subject-semester" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Semester
            </label>
            <select
              id="add-subject-semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white"
              required
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Add Subject
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!removeTarget}
        title="Remove Subject"
        message={
          removeTarget
            ? `Are you sure you want to remove ${removeTarget.name} (${removeTarget.code})? It will be removed from teacher and student selection pools.`
            : ''
        }
        confirmLabel="Remove"
        isDestructive
        isLoading={isRemoving}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
