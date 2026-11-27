import { AdminResponsiveList, type AdminListColumn } from '@components/admin/AdminResponsiveList';
import { ACCOUNT_ROLE_LABEL, ACCOUNT_STATUS_LABEL, type Account } from '../accountManage';

const columns: AdminListColumn<Account>[] = [
  { key: 'name', label: '이름', render: (account) => account.name },
  { key: 'email', label: '이메일', render: (account) => account.email },
  { key: 'status', label: '계정 상태', render: (account) => ACCOUNT_STATUS_LABEL[account.status] },
  { key: 'role', label: '서비스 역할', render: (account) => ACCOUNT_ROLE_LABEL[account.roleType] },
];

export const AccountTable = ({ accounts }: { accounts: readonly Account[] }) => (
  <AdminResponsiveList
    label="계정 목록"
    items={accounts}
    getKey={(account) => account.memberId}
    primaryKey="name"
    emptyText="표시할 계정이 없어요."
    columns={columns}
  />
);
