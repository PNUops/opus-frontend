import { useQuery } from '@tanstack/react-query';
import useContestName from '@hooks/useContestName';
import { useContestIdOrRedirect } from '@hooks/useId';
import QueryWrapper from '@providers/QueryWrapper';
import ContestNoticeList, { ContestNoticeListError } from './ContestNoticeList';
import { ContestBannerSkeleton, ContestNoticeListSkeleton, ContestTitleSkeleton } from './ContestPageSkeleton';
import TeamCardGrid from '@pages/contest/TeamCardGrid';
import { contestTeamOption } from '@queries/contest';
import { API_BASE_URL } from '@constants/env';
import { useState } from 'react';

const ContestBanner = ({ src, name }: { src: string; name?: string }) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  if (status === 'error') return null;

  return (
    <>
      {status === 'loading' && <ContestBannerSkeleton />}
      <img
        src={src}
        alt={name ?? ''}
        hidden={status === 'loading'}
        className="border-lightGray max-h-50 rounded-sm shadow-sm"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
      />
    </>
  );
};

const ContestPage = () => {
  const contestId = useContestIdOrRedirect();
  const contestName = useContestName();

  const { data: teams, isLoading, isError } = useQuery(contestTeamOption(contestId));

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-3">
        {!contestName && isLoading ? (
          <ContestTitleSkeleton />
        ) : (
          <h3 className="lg:text-title text-2xl font-bold">{contestName}</h3>
        )}
        <ContestBanner
          key={contestId}
          src={`${API_BASE_URL}/api/contests/${contestId}/image/banner`}
          name={contestName}
        />
      </div>
      <QueryWrapper
        loadingFallback={<ContestNoticeListSkeleton />}
        errorFallback={(props) => <ContestNoticeListError {...props} />}
      >
        <ContestNoticeList />
      </QueryWrapper>
      <TeamCardGrid teams={teams} isLoading={isLoading} isError={isError} />
    </div>
  );
};

export default ContestPage;
