import { Outlet } from 'react-router-dom';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function AuthLayout() {
  return (
    <div className="min-h-dvh auth-surface flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <header className="fixed top-4 right-4 z-10">
        <ThemeToggle />
      </header>

      <main className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <span className="inline-block text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Smart<span className="text-blue-600 dark:text-blue-400">Attend</span>
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-8 rounded-2xl shadow-surface-elevated border border-slate-200 dark:border-slate-800">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
