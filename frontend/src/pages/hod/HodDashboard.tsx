import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { getTeachers, getStudents } from '../../services/hod.service';
import { BookOpen, Users } from 'lucide-react';

export function HodDashboard() {
  const [stats, setStats] = useState({ teachers: 0, students: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [teachers, students] = await Promise.all([getTeachers(), getStudents()]);
        setStats({
          teachers: teachers.filter((t) => t.is_active).length,
          students: students.length,
        });
        setError('');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard statistics.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">HOD Dashboard</h1>
      <ErrorMessage message={error} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Active Teachers
            </CardTitle>
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900 dark:text-white font-data">
              {stats.teachers}
            </div>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm">
              Active teachers in your department
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total Students
            </CardTitle>
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900 dark:text-white font-data">
              {stats.students}
            </div>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm">
              Enrolled in your department
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
