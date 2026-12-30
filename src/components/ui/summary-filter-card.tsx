import type { LucideIcon } from 'lucide-react';
import { cn } from '@utils/classname';
import { Button } from './button';
import { Skeleton } from './skeleton';

const tones = {
  blue: 'bg-blue-50 text-mainBlue',
  green: 'bg-subGreen text-mainGreen',
  amber: 'bg-yellow-50 text-yellow-700',
  muted: 'bg-neutral-100 text-neutral-600',
};

interface SummaryFilterCardProps {
  label: string;
  count?: number;
  loading?: boolean;
  description?: string;
  icon: LucideIcon;
  tone?: keyof typeof tones;
  selected: boolean;
  onClick: () => void;
}

export function SummaryFilterCard({
  label,
  count,
  loading,
  description,
  icon: Icon,
  tone = 'blue',
  selected,
  onClick,
}: SummaryFilterCardProps) {
  return (
    <Button
      variant="ghost"
      aria-pressed={selected}
      onClick={onClick}
      className="border-lightGray hover:border-mainBlue/50 aria-pressed:border-mainBlue grid h-auto min-w-0 grid-cols-[minmax(0,1fr)_auto] justify-items-start gap-1 rounded-xl border p-3 text-left break-keep whitespace-normal hover:bg-blue-50/50 aria-pressed:bg-blue-50 sm:p-4"
    >
      <span className="col-span-2 text-neutral-600">{label}</span>
      {loading ? (
        <Skeleton className="h-6 w-10" />
      ) : (
        <span className="text-darkGray text-xl font-bold tabular-nums sm:text-2xl">
          {count !== undefined && `${count.toLocaleString('ko-KR')}건`}
        </span>
      )}
      <span className={cn('flex size-7 items-center justify-center rounded-full sm:size-9', tones[tone])}>
        <Icon aria-hidden />
      </span>
      {description && <span className="col-span-2 text-xs text-neutral-600">{description}</span>}
    </Button>
  );
}
