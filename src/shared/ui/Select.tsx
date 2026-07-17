import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
}

export function Select({ label, options, className = '', id, ...rest }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={[
          'w-full rounded-lg border px-3 py-2.5',
          'border-slate-200 bg-white text-slate-800',
          'dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100',
          'text-sm transition-colors duration-150',
          'hover:border-slate-300 dark:hover:border-slate-500',
          'focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100',
          'dark:focus:border-blue-400 dark:focus:ring-blue-900/40',
          'disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500',
          'cursor-pointer',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
