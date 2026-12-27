import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { getTodaySessions, createSession, cancelSession } from '../../services/attendance.service';
import { getTeacherMySubjects } from '../../services/subject.service';
import type { AttendanceSession, SubjectSelectionItem } from '../../types/api';
import { ClipboardList, Plus, Clock, CheckCircle2, Trash2, BookOpen } from 'lucide-react';

export function AttendancePortal() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [mySubjects, setMySubjects] = useState<SubjectSelectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  // Cancel dialog state
  const [cancelTarget, setCancelTarget] = useState<AttendanceSession | null>(null);
  const [canceling, setCanceling] = useState(false);

  // New session form state
  const [showForm, setShowForm] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [semester, setSemester] = useState(1);
  const [section, setSection] = useState('A');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sessionsData, subjectsData] = await Promise.all([
        getTodaySessions(),
        getTeacherMySubjects(),
      ]);
      setSessions(sessionsData);
      setMySubjects(subjectsData);
      if (subjectsData.length > 0 && !selectedSubjectId) {
        setSelectedSubjectId(String(subjectsData[0].id));
        setSemester(subjectsData[0].semester);
      }
      setError('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load sessions';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubjectChange = (value: string) => {
    setSelectedSubjectId(value);
    const subj = mySubjects.find((s) => String(s.id) === value);
    if (subj) {
      setSemester(subj.semester);
    }
  };

  const handleCreateSession = async () => {
    try {
      setCreating(true);
      setError('');
      const newSession = await createSession({
        semester,
        section,
        subject_id: selectedSubjectId ? Number(selectedSubjectId) : undefined,
      });
      setSessions((prev) => [newSession, ...prev]);
      setShowForm(false);
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      setCanceling(true);
      setError('');
      await cancelSession(cancelTarget.id);
      setSessions((prev) => prev.filter((s) => s.id !== cancelTarget.id));
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to cancel session');
    } finally {
      setCanceling(false);
      setCancelTarget(null);
    }
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Attendance Portal</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{today}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="md">
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          New Session
        </Button>
      </div>

      <ErrorMessage message={error} />

      {/* New Session Form */}
      {showForm && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20">
          <CardHeader>
            <CardTitle>Start New Attendance Session</CardTitle>
            <CardDescription>
              Select the subject and class section. Only students enrolled in the selected subject will appear.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mySubjects.length === 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
                <span>You haven&apos;t selected any teaching subjects yet.</span>
                <Button variant="outline" size="sm" onClick={() => navigate('/teacher/subjects')}>
                  <BookOpen className="w-4 h-4 mr-1.5" aria-hidden="true" />
                  Select Subjects
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div>
                <label htmlFor="subject-select" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Subject
                </label>
                <select
                  id="subject-select"
                  value={selectedSubjectId}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white"
                >
                  <option value="">All Students (No Subject)</option>
                  {mySubjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.code} — {subj.name} (Sem {subj.semester})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="semester-select" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Semester
                </label>
                <select
                  id="semester-select"
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  disabled={!!selectedSubjectId}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white disabled:opacity-60"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="section-select" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Section
                </label>
                <select
                  id="section-select"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white"
                >
                  {['A', 'B', 'C', 'D'].map((s) => (
                    <option key={s} value={s}>Section {s}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateSession} isLoading={creating} disabled={creating}>
                  Create Session
                </Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sessions List */}
      {loading ? (
        <LoadingSpinner text="Loading today's sessions..." />
      ) : sessions.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-300 dark:border-slate-700">
          <CardContent>
            <div className="text-center py-8">
              <ClipboardList className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">No Sessions Today</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Create a new attendance session to get started.
              </p>
              <Button onClick={() => setShowForm(true)} size="sm">
                <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                Start Session
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.map((session) => (
            <Card
              key={session.id}
              className="cursor-pointer hover:shadow-md transition-shadow hover:border-blue-300 dark:hover:border-blue-700"
              onClick={() => navigate(`/teacher/attendance/${session.id}`)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      Sem {session.semester} — Sec {session.section}
                    </p>
                    {session.subject_name && (
                      <p className="text-sm text-blue-700 dark:text-blue-400 font-medium truncate mt-0.5">
                        {session.subject_code ? `${session.subject_code} · ` : ''}
                        {session.subject_name}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-data mt-0.5">{session.date}</p>
                  </div>
                  <Badge variant={session.status === 'submitted' ? 'success' : 'info'}>
                    {session.status === 'submitted' ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Submitted
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" /> Active
                      </span>
                    )}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-data">
                    {session.started_at
                      ? `Started ${new Date(session.started_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                      : `Session #${session.id}`}
                  </p>
                  {session.status === 'active' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50 -mr-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCancelTarget(session);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                      Cancel Class
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!cancelTarget}
        title="Cancel Ongoing Class"
        message={
          cancelTarget
            ? `Are you sure you want to cancel the ongoing session for Semester ${cancelTarget.semester} — Section ${cancelTarget.section}${cancelTarget.subject_name ? ` (${cancelTarget.subject_name})` : ''}? Its draft attendance records will be discarded.`
            : ''
        }
        confirmLabel="Cancel Class"
        cancelLabel="Keep Class"
        isDestructive
        isLoading={canceling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
