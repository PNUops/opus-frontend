import { useState, useRef, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AdminActionButton, AdminHeader } from '@components/admin';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import InvitationList from './InvitationList';
import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import { AdminSearchInput } from '@components/admin/AdminSearchInput';
import { parsePositiveId } from '@utils/id';
import { contestsOption } from '@queries/contest';
import { listOption } from '@queries/invitation';
import type { InvitationStatus } from '@dto/invitationDto';
import InvitationDialog, { type InvitationAction } from './InvitationDialog';
import { pageSize, statusLabels } from './invitationDisplay';
import { INVITATION_REISSUE_INTERVAL_MS, intervalMs } from '@utils/invitation';

const statuses = (Object.keys(statusLabels) as InvitationStatus[]).map((value) => ({
  value,
  label: statusLabels[value],
}));

const InvitationManagePage = () => {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<InvitationStatus | ''>('');
  const [contest, setContest] = useState('');
  const contestId = parsePositiveId(contest) ?? undefined;
  const contests = useQuery(contestsOption());
  const list = useQuery(
    listOption({
      keyword: keyword.trim() || undefined,
      status: status || undefined,
      contestId,
      page: page - 1,
      size: pageSize,
    }),
  );
  const totalPages = list.data?.totalPages;

  useEffect(() => {
    if (totalPages !== undefined && page > Math.max(1, totalPages)) setPage(Math.max(1, totalPages));
  }, [totalPages, page]);

  const [action, setAction] = useState<InvitationAction | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const open = (next: InvitationAction) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setAction(next);
  };
  const contestOptions = [
    { value: '', label: '대회 전체' },
    ...(contests.data ?? []).map((c) => ({ value: String(c.contestId), label: c.contestName })),
  ];

  return (
    <div tabIndex={-1} ref={root} className="grid min-w-0 gap-6 outline-none">
      <AdminHeader title="외부멘토 초대" description="초대 링크를 발급하고 외부멘토의 수락 상태를 관리합니다.">
        <AdminActionButton onClick={() => open({ kind: 'issue' })}>
          <Plus aria-hidden="true" />
          초대 링크 발급
        </AdminActionButton>
      </AdminHeader>
      <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,360px)_minmax(0,230px)_minmax(0,190px)]">
        <AdminSearchInput
          label="이름 또는 이메일 검색"
          value={keyword}
          onChange={(value) => {
            setKeyword(value);
            setPage(1);
          }}
        />
        <AdminQueryState query={contests} label="대회 목록">
          <AdminFilterSelect
            className="w-full min-w-0"
            label={contestOptions.find((o) => o.value === contest)?.label ?? '대회 전체'}
            value={contest}
            options={contestOptions}
            onChange={(v) => {
              setContest(v);
              setPage(1);
            }}
          />
        </AdminQueryState>
        <AdminFilterSelect
          className="w-full min-w-0"
          label={status ? statusLabels[status] : '초대 상태 전체'}
          value={status}
          options={[{ value: '', label: '초대 상태 전체' }, ...statuses]}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
      </div>
      <AdminQueryState query={list} label="초대 목록">
        {list.data && (
          <InvitationList
            data={list.data}
            page={page}
            onPageChange={setPage}
            open={open}
            emptyText={keyword || status || contest ? '조건에 맞는 초대가 없습니다.' : '발급한 초대가 없습니다.'}
          />
        )}
      </AdminQueryState>
      {action && (
        <InvitationDialog
          action={action}
          onClose={() => setAction(null)}
          restoreFocus={() => {
            (opener.current?.isConnected ? opener.current : root.current)?.focus();
          }}
          cooldownUntil={
            action.kind === 'reissue'
              ? list.dataUpdatedAt +
                INVITATION_REISSUE_INTERVAL_MS -
                intervalMs(action.row.serverTime, action.row.issuedAt)
              : 0
          }
        />
      )}
    </div>
  );
};

export default InvitationManagePage;
