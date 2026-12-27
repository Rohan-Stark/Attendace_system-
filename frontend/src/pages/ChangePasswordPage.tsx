import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { changePassword } from '../services/auth.service';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ErrorMessage } from '../components/ui/ErrorMessage';

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await changePassword(currentPassword, newPassword);
      await refreshUser();

      if (user?.role === 'primary_admin') navigate('/admin');
      else if (user?.role === 'hod') navigate('/hod');
      else if (user?.role === 'teacher') navigate('/teacher');
      else if (user?.role === 'student') navigate('/student');
      else navigate('/');
    } catch (err: any) {
      setError(err.detail || 'Failed to change password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
        Change Password
      </h1>

      {user?.must_change_password && (
        <div
          className="mb-5 p-4 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-2.5"
          role="note"
        >
          <ShieldAlert className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-blue-900 dark:text-blue-200 text-sm font-semibold">
              Password Change Required
            </p>
            <p className="text-blue-800 dark:text-blue-300 text-sm mt-0.5">
              For security reasons, you must update your password before accessing the system.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />

        <Input
          label="Current Password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        <Input
          label="New Password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
        />

        <Input
          label="Confirm New Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
        />

        <div className="pt-2">
          <Button type="submit" className="w-full" isLoading={isLoading}>
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}
