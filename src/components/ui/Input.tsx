import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

// Best Practice: Simple polymorphic button with variant/size props
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          'block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm',
          'placeholder:text-gray-400',
          'focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary',
          'disabled:bg-gray-50 disabled:text-gray-500',
          error && 'border-danger focus:border-danger focus:ring-danger',
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}