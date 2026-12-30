import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { AdminHeader } from '@components/admin';
import Pagination from '@components/Pagination';
import { NoData } from '@components/NoData';
import { useContestIdOrRedirect } from '@hooks/useId';
import { getVoteLog } from '@apis/statistics';
import QueryWrapper from '@providers/QueryWrapper';

const VoteLogSection = () => {
  return (
    <section className="flex flex-col gap-5">
      <AdminHeader title="투표 로그" description="투표 시각 | 투표 대상 팀 | 투표자 이름 | 투표자 이메일" />
      <QueryWrapper loadingStyle="h-60 my-0 rounded-sm" errorStyle="h-60">
        <VoteLogList />
      </QueryWrapper>
    </section>
  );
};

export default VoteLogSection;

const VoteLogList = () => {
  const contestId = useContestIdOrRedirect();
  const [page, setPage] = useState<number>(1);

  const { data: voteLogs } = useSuspenseQuery({
    queryKey: ['voteLog', contestId, page - 1],
    queryFn: () => getVoteLog(contestId, { page: page - 1, size: 20 }),
  });

  if (voteLogs.totalElements === 0) return <NoData className="h-30 text-sm font-normal text-neutral-600" />;

  return (
    <div className="flex flex-col gap-5">
      {voteLogs.content.map((v) => (
        <dl
          key={`${v.votedAt}-${v.voterName}-${v.teamName}`}
          className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b py-4 text-sm leading-6 last:border-b-0 lg:flex lg:gap-0 lg:[&>dd]:px-5"
        >
          <dt className="text-neutral-600 lg:sr-only">투표 시각</dt>
          <dd className="min-w-0 break-words lg:flex-1/3">{dayjs(v.votedAt).format('YYYY년 MM월 DD일 HH:mm')}</dd>
          <dt className="text-neutral-600 lg:sr-only">대상 팀</dt>
          <dd className="min-w-0 break-words lg:flex-1/6">{v.teamName}</dd>
          <dt className="text-neutral-600 lg:sr-only">투표자</dt>
          <dd className="min-w-0 break-words lg:flex-1/6">{v.voterName?.trim() || '이름 정보 없음'}</dd>
          <dt className="text-neutral-600 lg:sr-only">이메일</dt>
          <dd className="min-w-0 break-words lg:flex-1/3">{v.voterEmail?.trim() || '이메일 정보 없음'}</dd>
        </dl>
      ))}

      <Pagination currentPage={page} onPageChange={(page) => setPage(page)} totalPages={voteLogs.totalPages} />
    </div>
  );
};
