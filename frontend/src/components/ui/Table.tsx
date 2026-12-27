import React from 'react';

export function Table({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-surface-card bg-white dark:bg-slate-900 ${className}`}
    >
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-slate-50 dark:bg-slate-900/80">{children}</thead>;
}

export function Tbody({ children }: { children: React.ReactNode }) {
  return <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">{children}</tbody>;
}

export function Tr({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <tr className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-150 ${className}`}>
      {children}
    </tr>
  );
}

export function Th({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`px-4 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className = '',
  ...props
}: { children: React.ReactNode; className?: string } & React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={`px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-200 ${className}`}
      {...props}
    >
      {children}
    </td>
  );
}
