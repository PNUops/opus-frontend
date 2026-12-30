import AccountList from './components/AccountList';
import { AccountTableSizing } from './components/AccountTableSizing';
import { AdminHeader } from '@components/admin';
import { AccountFilterBar, AccountSummary, AccountSummaryCards, AccountTableSkeleton } from './components';
import { useAccountList } from './hooks/useAccountList';
import QueryWrapper from '@providers/QueryWrapper';
import { getMemberErrorMessage } from './memberError';

const AccountManagePage = () => {
  const list = useAccountList();

  return (
    <div id="account-page-focus" tabIndex={-1} className="flex w-full min-w-0 flex-col gap-5 outline-none">
      <AdminHeader title="계정 관리" description="일반 회원의 계정 상태와 서비스 전체 역할을 관리합니다." />
      <section aria-label="전체 회원 요약">
        <QueryWrapper
          loadingFallback={<AccountSummaryCards />}
          errorStyle="py-10"
          getErrorMessage={getMemberErrorMessage}
        >
          <AccountSummary />
        </QueryWrapper>
      </section>
      <AccountTableSizing>
        <AccountFilterBar filters={list.filters} onChange={list.updateFilters} />
        <QueryWrapper
          loadingFallback={<AccountTableSkeleton />}
          errorStyle="py-10"
          getErrorMessage={getMemberErrorMessage}
          resetKeys={[list.params.keyword, list.params.roleType, list.params.status, list.params.page]}
        >
          <AccountList params={list.params} currentPage={list.currentPage} setPage={list.setPage} />
        </QueryWrapper>
      </AccountTableSizing>
    </div>
  );
};

export default AccountManagePage;
