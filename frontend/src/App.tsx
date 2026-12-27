import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RouteMetadata } from './components/RouteMetadata';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/ui/Skeleton';

// Layouts (eager for instant shell)
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Lazy-loaded Route Pages (splits bundle by role/feature)
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage })));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage').then((m) => ({ default: m.UnauthorizedPage })));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const DepartmentList = lazy(() => import('./pages/admin/DepartmentList').then((m) => ({ default: m.DepartmentList })));
const HodList = lazy(() => import('./pages/admin/HodList').then((m) => ({ default: m.HodList })));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics').then((m) => ({ default: m.AdminAnalytics })));

const HodDashboard = lazy(() => import('./pages/hod/HodDashboard').then((m) => ({ default: m.HodDashboard })));
const TeacherList = lazy(() => import('./pages/hod/TeacherList').then((m) => ({ default: m.TeacherList })));
const StudentList = lazy(() => import('./pages/hod/StudentList').then((m) => ({ default: m.StudentList })));
const HodAnalytics = lazy(() => import('./pages/hod/HodAnalytics').then((m) => ({ default: m.HodAnalytics })));
const SubjectManagement = lazy(() => import('./pages/hod/SubjectManagement').then((m) => ({ default: m.SubjectManagement })));

const TeacherDashboard = lazy(() => import('./pages/teacher/TeacherDashboard').then((m) => ({ default: m.TeacherDashboard })));
const AttendancePortal = lazy(() => import('./pages/teacher/AttendancePortal').then((m) => ({ default: m.AttendancePortal })));
const AttendanceSession = lazy(() => import('./pages/teacher/AttendanceSession').then((m) => ({ default: m.AttendanceSession })));
const TeacherAnalytics = lazy(() => import('./pages/teacher/TeacherAnalytics').then((m) => ({ default: m.TeacherAnalytics })));
const TeacherSubjects = lazy(() => import('./pages/teacher/TeacherSubjects').then((m) => ({ default: m.TeacherSubjects })));

const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const StudentAttendance = lazy(() => import('./pages/student/StudentAttendance').then((m) => ({ default: m.StudentAttendance })));
const StudentSubjects = lazy(() => import('./pages/student/StudentSubjects').then((m) => ({ default: m.StudentSubjects })));
const FaceRegistration = lazy(() => import('./pages/student/FaceRegistration').then((m) => ({ default: m.FaceRegistration })));
const FaceRecognitionTest = lazy(() => import('./pages/developer/FaceRecognitionTest').then((m) => ({ default: m.FaceRecognitionTest })));

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <RouteMetadata />
        <AuthProvider>
          <Suspense fallback={<div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto"><PageSkeleton /></div>}>
            <Routes>
              {/* Public Auth Routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
              </Route>

              {/* Protected Global Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AuthLayout />}>
                  <Route path="/change-password" element={<ChangePasswordPage />} />
                </Route>
              </Route>

              {/* Primary Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['primary_admin']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/departments" element={<DepartmentList />} />
                  <Route path="/admin/hods" element={<HodList />} />
                  <Route path="/admin/analytics" element={<AdminAnalytics />} />
                  <Route path="/admin/test-face" element={<FaceRecognitionTest />} />
                </Route>
              </Route>

              {/* HOD Routes */}
              <Route element={<ProtectedRoute allowedRoles={['hod']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/hod" element={<HodDashboard />} />
                  <Route path="/hod/teachers" element={<TeacherList />} />
                  <Route path="/hod/students" element={<StudentList />} />
                  <Route path="/hod/subjects" element={<SubjectManagement />} />
                  <Route path="/hod/analytics" element={<HodAnalytics />} />
                </Route>
              </Route>

              {/* Teacher Routes */}
              <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/teacher" element={<TeacherDashboard />} />
                  <Route path="/teacher/subjects" element={<TeacherSubjects />} />
                  <Route path="/teacher/attendance" element={<AttendancePortal />} />
                  <Route path="/teacher/attendance/:sessionId" element={<AttendanceSession />} />
                  <Route path="/teacher/analytics" element={<TeacherAnalytics />} />
                </Route>
              </Route>

              {/* Student Routes */}
              <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/student" element={<StudentDashboard />} />
                  <Route path="/student/subjects" element={<StudentSubjects />} />
                  <Route path="/student/attendance" element={<StudentAttendance />} />
                  <Route path="/student/face-registration" element={<FaceRegistration />} />
                </Route>
              </Route>

              {/* Fallback routing */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
