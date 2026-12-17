import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@utils/classname';

export const AccountNotice = ({ children, muted = false }: { children: ReactNode; muted?: boolean }) => (
  <div
    className={cn(
      'flex items-start gap-2.5 rounded-md px-3 py-3 text-sm leading-6 text-neutral-600',
      muted ? 'bg-whiteGray' : 'bg-mainBlue/10',
    )}
  >
    <span className="mt-1 flex size-5 shrink-0 items-center justify-center">
      <Info size={16} aria-hidden />
    </span>
    <div className="min-w-0">{children}</div>
  </div>
);
