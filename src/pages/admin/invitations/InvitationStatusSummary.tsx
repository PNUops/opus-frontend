import { useQuery } from '@tanstack/react-query';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { CircleCheck, Clock, Hourglass, Link2Off, Mail } from 'lucide-react';
import { SummaryFilterCard } from '@components/ui/summary-filter-card';
import type { InvitationStatus } from '@dto/invitationDto';
import { summaryOption } from '@queries/invitation';
import { statusLabels } from './invitationDisplay';

const cards = [
  { status: '', count: 'total', icon: Mail, tone: 'blue' },
  { status: 'PENDING', count: 'pending', icon: Clock, tone: 'blue' },
  { status: 'ACCEPTED', count: 'accepted', icon: CircleCheck, tone: 'green' },
  { status: 'EXPIRED', count: 'expired', icon: Hourglass, tone: 'amber' },
  { status: 'CANCELED', count: 'canceled', icon: Link2Off, tone: 'muted' },
] as const;

export const InvitationStatusSummary = ({
  contestId,
  value,
  onChange,
}: {
  contestId?: number;
  value: InvitationStatus | '';
  onChange: (status: InvitationStatus | '') => void;
}) => {
  const query = useQuery(summaryOption(contestId));
  return (
    <section aria-labelledby="invitation-summary-title" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h2 id="invitation-summary-title" className="text-lg font-semibold">
          {contestId === undefined ? '전체 대회의 초대 현황' : '선택한 대회의 초대 현황'}
        </h2>
        {query.isPlaceholderData && (
          <span role="status" className="text-sm text-neutral-600">
            집계 갱신 중…
          </span>
        )}
      </div>
      <div
        aria-busy={query.isPending || query.isPlaceholderData}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 [&>:first-child]:col-span-2 sm:[&>:first-child]:col-span-1"
      >
        {cards.map(({ status, count, icon, tone }) => (
          <SummaryFilterCard
            key={count}
            label={status ? statusLabels[status] : '전체'}
            count={query.isError ? undefined : query.data?.[count]}
            loading={query.isPending}
            icon={icon}
            tone={tone}
            selected={value === status}
            onClick={() => onChange(status)}
          />
        ))}
      </div>
      {query.isPending && (
        <span role="status" className="sr-only">
          초대 현황을 불러오는 중입니다.
        </span>
      )}
      {query.isError && (
        <AdminQueryState query={query} label="초대 현황">
          {null}
        </AdminQueryState>
      )}
    </section>
  );
};
