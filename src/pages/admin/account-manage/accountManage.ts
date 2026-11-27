export type AccountStatus = 'active' | 'suspended';
export type AccountRole = 'ROLE_회원' | 'ROLE_관리자';

// 화면 모델입니다. API 연동 시 서버의 상태 값을 이 모델로 변환합니다.
export interface Account {
  memberId: number;
  name: string;
  email: string;
  status: AccountStatus;
  roleType: AccountRole;
}

export interface AccountFilters {
  search: string;
  statuses: AccountStatus[];
  roles: AccountRole[];
}

export const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  active: '활성',
  suspended: '정지',
};

export const ACCOUNT_ROLE_LABEL: Record<AccountRole, string> = {
  ROLE_회원: '일반 회원',
  ROLE_관리자: '관리자',
};

export const ACCOUNT_STATUS_OPTIONS = [
  { value: 'active', label: ACCOUNT_STATUS_LABEL.active },
  { value: 'suspended', label: ACCOUNT_STATUS_LABEL.suspended },
] satisfies { value: AccountStatus; label: string }[];

export const ACCOUNT_ROLE_OPTIONS = [
  { value: 'ROLE_회원', label: ACCOUNT_ROLE_LABEL.ROLE_회원 },
  { value: 'ROLE_관리자', label: ACCOUNT_ROLE_LABEL.ROLE_관리자 },
] satisfies { value: AccountRole; label: string }[];

const PAGE_SIZE = 10;

export const getAccountListPage = (accounts: readonly Account[], filters: AccountFilters, page: number) => {
  const keyword = filters.search.trim().toLowerCase();
  const filteredAccounts = accounts.filter(
    (account) =>
      (!keyword || account.name.toLowerCase().includes(keyword) || account.email.toLowerCase().includes(keyword)) &&
      (filters.statuses.length === 0 || filters.statuses.includes(account.status)) &&
      (filters.roles.length === 0 || filters.roles.includes(account.roleType)),
  );
  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / PAGE_SIZE));
  const currentPage = Math.max(1, Math.min(page, totalPages));

  return {
    accounts: filteredAccounts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    totalPages,
    currentPage,
  };
};
