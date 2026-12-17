import AccountList from './components/AccountList';
import type { FallbackProps } from 'react-error-boundary';
import { AdminActionButton, AdminHeader } from '@components/admin';
import { AccountFilterBar, AccountSummary } from '@pages/admin/account-manage/components';
import { useAccountList } from './hooks/useAccountList';
import QueryWrapper from '@providers/QueryWrapper';
import { getMemberErrorMessage } from './memberError';

const AccountManagePage = () => {
  const list = useAccountList();

  return (
    <div id="account-page-focus" tabIndex={-1} className="flex w-full min-w-0 flex-col gap-5 outline-none">
      <AdminHeader title="계정 관리" description="일반 회원의 계정 상태와 서비스 전체 역할을 관리합니다." />
      <section aria-label="전체 회원 요약">
        <QueryWrapper loadingStyle="my-0 h-20 rounded-md" errorFallback={AccountQueryError}>
          <AccountSummary />
        </QueryWrapper>
      </section>
      <div className="flex min-w-0 flex-col gap-6">
        <AccountFilterBar filters={list.filters} onChange={list.updateFilters} />
        <QueryWrapper
          loadingStyle="my-0 h-96 rounded-md"
          errorFallback={AccountQueryError}
          resetKeys={[list.params.keyword, list.params.roleType, list.params.status, list.params.page]}
        >
          <AccountList params={list.params} currentPage={list.currentPage} setPage={list.setPage} />
        </QueryWrapper>
      </div>
    </div>
  );
};

const AccountQueryError = ({ error, resetErrorBoundary }: FallbackProps) => (
  <div className="flex flex-col items-center gap-4 py-10">
    <p role="alert" className="text-destructive text-sm leading-6">
      {getMemberErrorMessage(error)}
    </p>
    <AdminActionButton variant="outline" onClick={resetErrorBoundary}>
      다시 시도
    </AdminActionButton>
  </div>
);

export default AccountManagePage;
