import React, { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({
  label,
  error,
  className = '',
  id,
  type = 'text',
  disabled,
  ...props
}: InputProps) {
  const reactId = useId();
  const inputId = id || reactId;
  const errorId = `${inputId}-error`;
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordField = type === 'password';
  const resolvedType = isPasswordField ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col space-y-1.5 ${className}`}>
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-slate-950/70 text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:bg-slate-100 disabled:dark:bg-slate-800 disabled:text-slate-500 disabled:dark:text-slate-400 ${
            isPasswordField ? 'pr-10' : ''
          } ${
            error
              ? 'border-red-500 dark:border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/35'
              : 'border-slate-300 dark:border-slate-700 focus-visible:border-blue-600 dark:focus-visible:border-blue-500 focus-visible:ring-blue-600/25 dark:focus-visible:ring-blue-500/30'
          }`}
          {...props}
        />
        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-r-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1.5 pt-0.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
