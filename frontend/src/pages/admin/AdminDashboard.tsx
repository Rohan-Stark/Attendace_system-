import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { getDepartments, getHods } from '../../services/admin.service';
import { Building2, Users } from 'lucide-react';

export function AdminDashboard() {
  const [stats, setStats] = useState({ departments: 0, hods: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [deps, hodsList] = await Promise.all([getDepartments(), getHods()]);
        setStats({
          departments: deps.length,
          hods: hodsList.filter((h) => h.is_active).length,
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
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
      <ErrorMessage message={error} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total Departments
            </CardTitle>
            <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900 dark:text-white font-data">
              {stats.departments}
            </div>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm">
              Registered across the institution
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Active HODs
            </CardTitle>
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900 dark:text-white font-data">
              {stats.hods}
            </div>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm">
              Active Heads of Department
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
