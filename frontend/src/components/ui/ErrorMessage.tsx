import { AlertCircle } from 'lucide-react';

export function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div
      className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/80 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg text-sm flex items-start gap-2.5"
      role="alert"
      aria-live="assertive"
    >
      <AlertCircle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" aria-hidden="true" />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}
