import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProfileHeaderCard } from '../../components/ProfileHeaderCard';
import { getFaceStatus } from '../../services/face.service';
import { CheckCircle2, XCircle, CalendarDays, BookOpen } from 'lucide-react';

export function StudentDashboard() {
  const navigate = useNavigate();
  const [faceRegistered, setFaceRegistered] = useState<boolean | null>(null);

  useEffect(() => {
    getFaceStatus()
      .then((res) => setFaceRegistered(res.face_registered))
      .catch((err) => console.error('Failed to fetch face status:', err));
  }, []);

  return (
    <div className="space-y-6">
      <ProfileHeaderCard portalLabel="Student Portal" idLabel="USN" />

      {/* Biometric Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Biometric Registration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-3">
              {faceRegistered === true ? (
                <>
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Face Registered</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Your face is actively registered for attendance.</p>
                  </div>
                </>
              ) : faceRegistered === false ? (
                <>
                  <XCircle className="w-8 h-8 text-red-500 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Face Not Registered</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">You must register your face to be marked present.</p>
                  </div>
                </>
              ) : (
                <div className="animate-pulse flex items-center space-x-3">
                  <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full" />
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-48" />
                  </div>
                </div>
              )}
            </div>

            {faceRegistered !== null && (
              <Button
                variant={faceRegistered ? 'outline' : 'primary'}
                onClick={() => navigate('/student/face-registration')}
              >
                {faceRegistered ? 'Re-register Face' : 'Register Face'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              My Attendance
            </CardTitle>
            <CardDescription>
              View your attendance history and overall attendance rate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/student/attendance')}>
              <CalendarDays className="w-4 h-4 mr-2" aria-hidden="true" />
              View Attendance
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              My Subjects
            </CardTitle>
            <CardDescription>
              Select or update the subjects you are enrolled in for the current semester.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/student/subjects')}>
              <BookOpen className="w-4 h-4 mr-2" aria-hidden="true" />
              Manage Subjects
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
