import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function UnauthorizedPage() {
  const { user } = useAuth();

  let backLink = '/login';
  if (user?.role === 'primary_admin') backLink = '/admin';
  else if (user?.role === 'hod') backLink = '/hod';
  else if (user?.role === 'teacher') backLink = '/teacher';
  else if (user?.role === 'student') backLink = '/student';

  return (
    <div className="flex flex-col items-center justify-center text-center py-4">
      <div className="h-16 w-16 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-full flex items-center justify-center mb-5">
        <ShieldAlert className="w-8 h-8 text-red-600 dark:text-red-400" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
        Access Denied
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mb-6">
        You do not have permission to access this resource. Contact your administrator if you believe this is an error.
      </p>
      <Link
        to={backLink}
        className="inline-flex items-center justify-center whitespace-nowrap px-5 py-2.5 text-sm font-medium rounded-lg shadow-brand-primary text-white bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
