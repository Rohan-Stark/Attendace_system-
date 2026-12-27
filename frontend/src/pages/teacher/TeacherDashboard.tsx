import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProfileHeaderCard } from '../../components/ProfileHeaderCard';
import { ClipboardList, BarChart3 } from 'lucide-react';

export function TeacherDashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <ProfileHeaderCard portalLabel="Teacher Portal" idLabel="ID" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              Attendance Management
            </CardTitle>
            <CardDescription>
              Create sessions, mark attendance via face recognition or manually, and submit records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/teacher/attendance')}>
              <ClipboardList className="w-4 h-4 mr-2" aria-hidden="true" />
              Open Attendance Portal
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              Class Analytics
            </CardTitle>
            <CardDescription>
              Review student attendance percentages across your classes and export PDF/CSV reports.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/teacher/analytics')}>
              <BarChart3 className="w-4 h-4 mr-2" aria-hidden="true" />
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
