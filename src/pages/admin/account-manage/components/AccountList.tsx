import { useEffect } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import Pagination from '@components/Pagination';
import { useUserStore } from '@stores/useUserStore';
import { membersOption, invalidateMemberQueries } from '@queries/admin/member';
import type { MemberListParams } from '@dto/admin/memberDto';
import { AccountTable } from './AccountTable';

const AccountList = ({
  params,
  currentPage,
  setPage,
}: {
  params: MemberListParams;
  currentPage: number;
  setPage: (page: number) => void;
}) => {
  const query = useSuspenseQuery(membersOption(params));
  const totalPages = query.data.totalPages;
  const client = useQueryClient();
  const userId = useUserStore((state) => state.user?.id);

  useEffect(() => {
    if (query.isSuccess && currentPage > Math.max(1, totalPages)) setPage(Math.max(1, totalPages));
  }, [query.isSuccess, currentPage, totalPages, setPage]);

  const refreshMember = async (memberId: number) => {
    await invalidateMemberQueries(client);
    const data = await client.fetchQuery({ ...membersOption(params), staleTime: 0 });
    return data.content.find((member) => member.memberId === memberId);
  };

  return (
    <>
      <AccountTable query={query} currentUserId={userId} refreshMember={refreshMember} />
      {query.isSuccess && (
        <div className="flex flex-col gap-6">
          <p className="flex items-start gap-2 text-xs leading-6 text-neutral-500">
            <Info aria-hidden className="text-mainBlue mt-1 size-4 shrink-0" />
            회원의 계정 상태와 서비스 역할을 관리합니다.
          </p>
          {totalPages > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />}
        </div>
      )}
    </>
  );
};

export default AccountList;
