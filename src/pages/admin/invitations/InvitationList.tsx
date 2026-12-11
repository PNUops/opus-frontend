import Pagination from '@components/Pagination';
import { Button } from '@components/ui/button';
import { AdminActionButton } from '@components/admin';
import { AdminResponsiveList, type AdminListColumn } from '@components/admin/AdminResponsiveList';
import { Chip, type ChipProps } from '@components/ui/chip';
import type { InvitationPage, InvitationRow, InvitationStatus } from '@dto/invitationDto';
import { intervalMs } from '@utils/invitation';
import type { InvitationAction } from './InvitationDialog';
import { displayTime, remainingTime, statusLabels } from './invitationDisplay';

const statusChips: Record<InvitationStatus, Pick<ChipProps, 'variant' | 'className'>> = {
  PENDING: { variant: 'primary' },
  ACCEPTED: { className: 'bg-green-50 text-green-700' },
  EXPIRED: { className: 'bg-orange-50 text-orange-700' },
  CANCELED: { variant: 'muted' },
};

const InvitationTime = ({ row }: { row: InvitationRow }) => {
  if (row.status === 'PENDING' && row.expiresAt)
    return (
      <span className="grid gap-1">
        <span>{displayTime(row.expiresAt)}까지</span>
        <span className="text-xs text-neutral-500">{remainingTime(intervalMs(row.expiresAt, row.serverTime))}</span>
      </span>
    );
  const time = row.status === 'EXPIRED' ? row.expiresAt : row.processedAt;
  return time ? (
    <>
      {displayTime(time)} {row.status === 'ACCEPTED' ? '수락' : statusLabels[row.status]}
    </>
  ) : (
    <>—</>
  );
};

interface InvitationListProps {
  data: InvitationPage;
  page: number;
  onPageChange: (page: number) => void;
  open: (action: InvitationAction) => void;
  emptyText: string;
}
const InvitationList = ({ data, page, onPageChange, open, emptyText }: InvitationListProps) => {
  const columns: AdminListColumn<InvitationRow>[] = [
    {
      key: 'recipient',
      label: '초대 대상',
      render: (row) => (
        <span className="grid gap-1">
          {row.status === 'ACCEPTED' ? (
            <Button
              variant="link"
              type="button"
              aria-label={row.name + ' 배정 상세'}
              className="text-mainBlue h-auto w-fit max-w-full justify-start p-0 text-left whitespace-normal underline"
              onClick={() => open({ kind: 'assignment', row })}
            >
              {row.name}
            </Button>
          ) : (
            <span className="font-medium">{row.name}</span>
          )}
          <span className="text-xs font-normal break-all text-neutral-500">{row.email}</span>
        </span>
      ),
    },
    { key: 'contest', label: '대상 대회', render: (row) => row.contestName },
    {
      key: 'status',
      label: '초대 상태',
      render: (row) => (
        <Chip size="sm" shape="pill" {...statusChips[row.status]}>
          {statusLabels[row.status]}
        </Chip>
      ),
    },
    { key: 'time', label: '수락 기한 / 처리 일시', render: (row) => <InvitationTime row={row} /> },
  ];

  return (
    <section className="min-w-0" aria-label="초대 검색 결과">
      <AdminResponsiveList
        label="외부멘토 초대 목록"
        columns={columns}
        primaryKey="recipient"
        getKey={(row) => row.invitationId}
        tableClassName="border-y border-lightGray min-w-[680px] [&_th]:text-xs"
        items={data.content}
        emptyText={emptyText}
        actions={(row) =>
          (row.status === 'PENDING' || row.status === 'EXPIRED') && (
            <div className="flex flex-wrap items-center gap-1">
              <AdminActionButton size="sm" variant="outline" onClick={() => open({ kind: 'reissue', row })}>
                재발급
              </AdminActionButton>
              {row.status === 'PENDING' && (
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  className="text-destructive min-h-9 px-2 text-sm hover:underline"
                  onClick={() => open({ kind: 'cancel', row })}
                >
                  취소
                </Button>
              )}
            </div>
          )
        }
      />
      {data.content.length > 0 && (
        <Pagination currentPage={page} totalPages={data.totalPages} onPageChange={onPageChange} />
      )}
    </section>
  );
};

export default InvitationList;
