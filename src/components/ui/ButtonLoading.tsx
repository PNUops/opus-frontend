import type { ReactNode } from 'react';
import { FaSpinner } from 'react-icons/fa';
import { cn } from '@components/lib/utils';

type LoadingVariant = 'spinner' | 'pulse' | 'flashing';

export interface ButtonLoadingProps {
  loading?: boolean;
  loadingVariant?: LoadingVariant;
}

export function ButtonLoadingIndicator({ variant, size = 16 }: { variant: LoadingVariant; size?: number }) {
  if (variant === 'spinner') {
    return <FaSpinner aria-hidden size={size} className="shrink-0 animate-spin motion-reduce:animate-none" />;
  }

  return (
    <span aria-hidden className="inline-flex shrink-0 items-center gap-[0.25em]">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          style={{ animationDelay: `${dot * 120}ms` }}
          className={cn(
            'size-[0.35em] rounded-full bg-current motion-reduce:animate-none',
            variant === 'pulse' ? 'animate-button-dot-pulse' : 'animate-button-dot-flash',
          )}
        />
      ))}
    </span>
  );
}

export function ButtonLoadingContent({
  children,
  loading,
  loadingVariant = 'pulse',
}: ButtonLoadingProps & { children: ReactNode }) {
  if (!loading) return children;

  return (
    <span className="relative inline-flex items-center justify-center gap-[inherit]">
      <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
      <span className="absolute inset-0 flex items-center justify-center">
        <ButtonLoadingIndicator variant={loadingVariant} />
      </span>
    </span>
  );
}
