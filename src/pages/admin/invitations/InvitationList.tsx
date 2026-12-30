import Pagination from '@components/Pagination';
import { Button } from '@components/ui/button';
import { AdminActionButton } from '@components/admin';
import { AdminResponsiveList, type AdminListColumn } from '@components/admin/AdminResponsiveList';
import type { InvitationPage, InvitationRow } from '@dto/invitationDto';
import { intervalMs } from '@utils/invitation';
import type { InvitationAction } from './InvitationDialog';
import { displayTime, remainingTime, statusLabels } from './invitationDisplay';
import { InvitationStatusChip } from './InvitationStatusChip';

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
  data?: InvitationPage;
  loading: boolean;
  page: number;
  onPageChange: (page: number) => void;
  open: (action: InvitationAction) => void;
  emptyText: string;
}
const InvitationList = ({ data, loading, page, onPageChange, open, emptyText }: InvitationListProps) => {
  const columns: AdminListColumn<InvitationRow>[] = [
    {
      key: 'recipient',
      label: '초대 대상',
      render: (row) => (
        <span className="grid grid-cols-1 gap-1 [overflow-wrap:anywhere]">
          {row.status === 'ACCEPTED' ? (
            <Button
              variant="link"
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
    {
      key: 'contest',
      label: '대상 대회',
      className: '[overflow-wrap:anywhere] break-keep',
      render: (row) => row.contestName,
    },
    {
      key: 'status',
      label: '초대 상태',
      className: 'w-32',
      render: (row) => <InvitationStatusChip status={row.status} />,
    },
    { key: 'time', label: '수락 기한 / 처리 일시', className: 'w-48', render: (row) => <InvitationTime row={row} /> },
  ];

  return (
    <section className="flex min-w-0 flex-col gap-6" aria-label="초대 검색 결과">
      <AdminResponsiveList
        label="외부멘토 초대 목록"
        columns={columns}
        primaryKey="recipient"
        getKey={(row) => row.invitationId}
        tableClassName="min-w-[680px] table-fixed [&_th:last-child]:w-44"
        loading={loading}
        items={data?.content ?? []}
        emptyText={emptyText}
        actions={(row) =>
          (row.status === 'PENDING' || row.status === 'EXPIRED') && (
            <>
              <AdminActionButton size="sm" variant="outline" onClick={() => open({ kind: 'reissue', row })}>
                재발급
              </AdminActionButton>
              {row.status === 'PENDING' && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => open({ kind: 'cancel', row })}
                >
                  취소
                </Button>
              )}
            </>
          )
        }
      />
      {data && data.content.length > 0 && (
        <Pagination currentPage={page} totalPages={data.totalPages} onPageChange={onPageChange} />
      )}
    </section>
  );
};

export default InvitationList;
