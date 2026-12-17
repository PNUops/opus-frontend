import type { ReactNode } from 'react';

interface AuthFieldProps {
  id: string;
  label?: string;
  children: ReactNode;
  error?: string;
  hint?: ReactNode;
}

const AuthField = ({ id, label = '', children, error, hint }: AuthFieldProps) => (
  <div className="flex min-w-0 flex-col gap-2">
    {label?.trim() ? (
      <label htmlFor={id} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
    ) : null}
    {children}
    {hint && !error && (
      <p id={`${id}-hint`} className="mx-1 text-xs leading-5 text-neutral-600">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="text-destructive mx-1 text-sm leading-5 font-medium break-keep" role="alert">
        {error}
      </p>
    )}
  </div>
);

export default AuthField;
