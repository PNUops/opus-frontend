import { useQueryClient } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import { AdminHeader } from '@components/admin';
import Pagination from '@components/Pagination';
import { useUserStore } from '@stores/useUserStore';
import { membersOption, invalidateMemberQueries } from '@queries/admin/member';
import { AccountFilterBar, AccountSummary, AccountTable } from '@pages/admin/account-manage/components';
import { useAccountList } from './hooks/useAccountList';

const AccountManagePage = () => {
  const list = useAccountList();
  const client = useQueryClient();
  const userId = useUserStore((state) => state.user?.id);

  const refreshMember = async (memberId: number) => {
    await invalidateMemberQueries(client);
    const data = await client.fetchQuery({ ...membersOption(list.params), staleTime: 0 });
    const refreshedMember = data.content.find((member) => member.memberId === memberId);

    return refreshedMember;
  };

  return (
    <div id="account-page-focus" tabIndex={-1} className="flex w-full min-w-0 flex-col gap-5 outline-none">
      <AdminHeader title="계정 관리" description="일반 회원의 계정 상태와 서비스 전체 역할을 관리합니다." />
      <AccountSummary />
      <div className="flex min-w-0 flex-col gap-6">
        <AccountFilterBar filters={list.filters} onChange={list.updateFilters} />
        <AccountTable query={list.query} currentUserId={userId} refreshMember={refreshMember} />
        {list.query.isSuccess && (
          <div className="flex flex-col gap-6">
            <p className="flex items-start gap-2 text-xs leading-6 text-neutral-500">
              <Info aria-hidden className="text-mainBlue mt-1 size-4 shrink-0" />
              회원의 계정 상태와 서비스 역할을 관리합니다.
            </p>
            {list.totalPages > 0 && (
              <Pagination currentPage={list.currentPage} totalPages={list.totalPages} onPageChange={list.setPage} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default AccountManagePage;
