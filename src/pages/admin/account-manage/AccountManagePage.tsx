import { AdminHeader } from '@components/admin';
import Pagination from '@components/Pagination';
import { AccountFilterBar } from './components/AccountFilterBar';
import { AccountTable } from './components/AccountTable';
import { useAccountList } from './hooks/useAccountList';
import type { Account } from './accountManage';

// TODO: 계정 상태를 포함하는 계정 목록 API와 연결
const accounts: readonly Account[] = [];

const AccountManagePage = () => {
  const {
    filters,
    updateFilters,
    accounts: pagedAccounts,
    currentPage,
    totalPages,
    setPage,
  } = useAccountList(accounts);

  return (
    <div className="flex w-full flex-col gap-5">
      <AdminHeader title="계정 관리" description="일반 회원의 계정 상태와 서비스 전체 역할을 관리합니다." />
      <div>계정 요약</div>

      <div className="flex flex-col gap-6">
        <AccountFilterBar filters={filters} onChange={updateFilters} />
        <AccountTable accounts={pagedAccounts} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default AccountManagePage;
