import { useState } from 'react';
import type { UseSuspenseQueryResult } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { AdminResponsiveList, type AdminListColumn } from '@components/admin/AdminResponsiveList';
import { AdminPopoverMenu } from '@components/admin/AdminPopover';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import Tag from '@components/Tag';
import type { MemberDto, MemberListResponseDto } from '@dto/admin/memberDto';
import { canRevokeAdmin, getAccountRestriction, maskStudentId } from '../accountManage';
import { AccountRoles } from './AccountRoles';
import { RefreshCw, ShieldCheck, Trash2, type LucideIcon } from 'lucide-react';
import { RoleChangeDialog } from './RoleChangeDialog';
import { AdminPermissionDialog } from './AdminPermissionDialog';
import { WithdrawalDialog } from './WithdrawalDialog';
import { WithdrawalHistoryDialog } from './WithdrawalHistoryDialog';
import { getMemberErrorMessage } from '../memberError';
import { Button } from '@components/ui/button';
import { Skeleton } from '@components/ui/skeleton';
import { ColumnHeader } from './AccountTableSizing';

type AccountAction = 'roles' | 'permission' | 'withdraw' | 'history';
type AccountRow = MemberDto & { rowNumber: number };

const tableClassName =
  'w-max min-w-full table-auto lg:w-(--account-table) lg:min-w-0 lg:table-fixed [&_td]:px-3 max-lg:[&_td]:whitespace-nowrap lg:[&_th]:relative [&_th]:px-3 [&_th:last-child]:w-[96px]';

const columns: AdminListColumn<AccountRow>[] = [
  { key: 'rowNumber', label: 'No.', className: 'w-[64px] whitespace-nowrap', render: (member) => member.rowNumber },
  {
    key: 'name',
    label: '이름',
    header: <ColumnHeader column="name" label="이름" />,
    className: 'lg:w-(--account-name) lg:[overflow-wrap:anywhere] lg:break-keep',
    render: (member) => member.name,
  },
  {
    key: 'email',
    label: '이메일',
    header: <ColumnHeader column="email" label="이메일" />,
    className: 'lg:w-(--account-email) lg:[overflow-wrap:anywhere]',
    render: (member) => {
      const split = member.email.indexOf('@') + 1;
      return (
        <>
          {member.email.slice(0, split)}
          <wbr className="max-lg:hidden" />
          {member.email.slice(split)}
        </>
      );
    },
  },
  {
    key: 'studentId',
    label: '학번/식별자',
    header: <ColumnHeader column="studentId" label="학번/식별자" />,
    className: 'w-(--account-id) whitespace-nowrap',
    render: (member) =>
      maskStudentId(member.studentId) ?? (
        <span className="text-xs text-neutral-500">{member.status === 'WITHDRAWN' ? '탈퇴로 비공개' : '미등록'}</span>
      ),
  },
  {
    key: 'status',
    label: '계정 상태',
    className: 'w-[96px] whitespace-nowrap',
    render: (member) => (
      <Tag className={member.status === 'ACTIVE' ? 'bg-mainGreen/10 text-mainGreen' : 'bg-mainRed/10 text-mainRed'}>
        {member.status === 'ACTIVE' ? '활성' : '탈퇴'}
      </Tag>
    ),
  },
  {
    key: 'roles',
    label: 'OPUS 역할',
    header: <ColumnHeader column="roles" label="OPUS 역할" />,
    className: 'lg:w-(--account-roles) max-lg:[&>span]:flex-nowrap [&_span>span]:whitespace-nowrap',
    render: (member) => <AccountRoles roles={member.roles} />,
  },
  {
    key: 'createdAt',
    label: '가입일',
    className: 'w-[112px] whitespace-nowrap',
    render: (member) => {
      const date = dayjs(member.createdAt);
      return member.createdAt && date.isValid() ? (
        date.format('YYYY.MM.DD')
      ) : (
        <span className="text-xs text-neutral-500">기록 없음</span>
      );
    },
  },
];

const skeletonColumns = columns.map((column) => ({
  ...column,
  render: () => <Skeleton className="h-4 w-full max-w-24" />,
}));

export const AccountTableSkeleton = () => (
  <div role="status">
    <span className="sr-only">계정 목록을 불러오는 중입니다.</span>
    <div inert>
      <AdminResponsiveList
        label="계정 목록"
        items={[1, 2, 3, 4, 5]}
        getKey={(row) => row}
        columns={skeletonColumns}
        primaryKey="name"
        compactLayout="table"
        pinCompactActions
        tableClassName={tableClassName}
        emptyText=""
        actions={() => (
          <div className="flex h-11 items-center">
            <Skeleton className="size-5" />
          </div>
        )}
      />
    </div>
  </div>
);

export const AccountTable = ({
  query,
  currentUserId,
  refreshMember,
}: {
  query: UseSuspenseQueryResult<MemberListResponseDto>;
  currentUserId: number | undefined;
  refreshMember: (memberId: number) => Promise<MemberDto | undefined>;
}) => {
  const [selection, setSelection] = useState<{ action: AccountAction; member: MemberDto } | null>(null);
  const rows: AccountRow[] = query.data.content.map((member, index) => ({
    ...member,
    rowNumber: query.data.number * query.data.size + index + 1,
  }));
  const closeDialog = () => setSelection(null);
  const refreshSelectedMember = async () => {
    if (!selection) return;
    return refreshMember(selection.member.memberId);
  };
  return (
    <>
      <AdminQueryState query={query} errorMessage={query.error ? getMemberErrorMessage(query.error) : undefined}>
        <p role="status" className="sr-only">
          검색 결과 {query.data.totalElements.toLocaleString('ko-KR')}명
        </p>
        <AdminResponsiveList
          label="계정 목록"
          items={rows}
          getKey={(member) => member.memberId}
          primaryKey="name"
          compactLayout="table"
          pinCompactActions
          tableClassName={tableClassName}
          emptyText="검색 조건에 맞는 회원이 없습니다."
          columns={columns}
          actions={(member) => (
            <AccountActions
              member={member}
              currentUserId={currentUserId}
              onAction={(action, member) => setSelection({ action, member })}
            />
          )}
        />
      </AdminQueryState>
      {selection?.action === 'roles' && (
        <RoleChangeDialog member={selection.member} onClose={closeDialog} refreshMember={refreshSelectedMember} />
      )}
      {selection?.action === 'permission' && (
        <AdminPermissionDialog member={selection.member} onClose={closeDialog} refreshMember={refreshSelectedMember} />
      )}
      {selection?.action === 'withdraw' && (
        <WithdrawalDialog member={selection.member} onClose={closeDialog} refreshMember={refreshSelectedMember} />
      )}
      {selection?.action === 'history' && <WithdrawalHistoryDialog member={selection.member} onClose={closeDialog} />}
    </>
  );
};
const AccountActions = ({
  member,
  currentUserId,
  onAction,
}: {
  member: MemberDto;
  currentUserId: number | undefined;
  onAction: (action: AccountAction, member: MemberDto) => void;
}) => {
  const [open, setOpen] = useState(false);
  const restriction = getAccountRestriction(member, currentUserId);
  const admin = member.roles.includes('ROLE_관리자');
  const permissionRestriction =
    restriction ??
    (admin && !canRevokeAdmin(member) ? '기본 역할을 먼저 부여해야 관리자 권한을 해제할 수 있습니다.' : null);
  const actions: { kind: AccountAction; label: string; reason: string | null; icon: LucideIcon }[] = [
    { kind: 'roles', label: '역할 변경', reason: restriction, icon: RefreshCw },
    {
      kind: 'permission',
      label: admin ? '관리자 권한 해제' : '관리자 권한 부여',
      reason: permissionRestriction,
      icon: ShieldCheck,
    },
    { kind: 'withdraw', label: '강제 탈퇴', reason: restriction, icon: Trash2 },
  ];
  return (
    <div id={`account-action-${member.memberId}`}>
      {member.status === 'WITHDRAWN' ? (
        <Button
          variant="unstyled"
          className="text-mainBlue min-h-11 rounded-md px-2 text-sm whitespace-nowrap"
          onClick={() => onAction('history', member)}
        >
          탈퇴 내역
        </Button>
      ) : (
        <AdminPopoverMenu label={`${member.name} 계정 작업`} open={open} onOpenChange={setOpen}>
          {actions.map(({ kind, label, reason, icon: Icon }) => (
            <div key={kind} className={`max-w-64 ${kind === 'withdraw' ? 'border-lightGray mt-1 border-t pt-1' : ''}`}>
              <Button
                variant="unstyled"
                disabled={!!reason}
                aria-describedby={reason ? `restriction-${member.memberId}-${kind}` : undefined}
                className={`hover:bg-whiteGray flex min-h-11 w-full items-center gap-2.5 rounded-sm px-2 py-2 text-left text-sm disabled:cursor-not-allowed disabled:text-neutral-400 ${kind === 'withdraw' ? 'text-mainRed' : 'text-neutral-700'}`}
                onClick={() => {
                  setOpen(false);
                  onAction(kind, member);
                }}
              >
                <Icon size={24} aria-hidden className="shrink-0" />
                {label}
              </Button>
              {reason && (
                <p
                  id={`restriction-${member.memberId}-${kind}`}
                  className="px-3 pb-2 text-xs leading-5 text-neutral-500"
                >
                  {reason}
                </p>
              )}
            </div>
          ))}
        </AdminPopoverMenu>
      )}
    </div>
  );
};
