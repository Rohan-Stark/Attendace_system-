import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { forgotPassword } from '../services/auth.service';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ErrorMessage } from '../components/ui/ErrorMessage';

export function ForgotPasswordPage() {
  const [loginId, setLoginId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await forgotPassword(loginId.trim());
      setSuccess(true);
    } catch (err: any) {
      setError(err.detail || 'Failed to process request.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 mb-4">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Request Received
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          If the account exists, password reset instructions have been initiated.
        </p>
        <Link
          to="/login"
          className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap rounded"
        >
          Return to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 text-center">
        Reset your password
      </h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6 text-center text-sm">
        Enter your login ID and we&apos;ll process your request.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />

        <Input
          label="Login ID (Email or USN)"
          type="text"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          required
          autoComplete="username"
        />

        <Button type="submit" className="w-full" isLoading={isLoading}>
          Reset Password
        </Button>

        <div className="text-center pt-1">
          <Link
            to="/login"
            className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap rounded"
          >
            Back to login
          </Link>
        </div>
      </form>
    </div>
  );
}
