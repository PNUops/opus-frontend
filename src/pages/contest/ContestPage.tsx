import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teamDetailOption } from '@queries/team';
import { getContestTracks } from '@apis/track';
import { OptionSelect } from '@components/ui/select';
import { Button } from '@components/ui/button';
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
  const [selection, setSelection] = useState<{ contestId: number; trackId: number }>();
  const trackId = selection?.contestId === contestId ? selection.trackId : 0;
  const client = useQueryClient();
  const tracks = useQuery({
    queryKey: ['tracks', contestId],
    queryFn: () => getContestTracks(contestId),
    enabled: !!teams?.length,
  });
  const membership = useQuery({
    queryKey: ['contestTeamTracks', contestId, teams?.map((team) => team.teamId)],
    enabled: !!trackId && !!teams?.length,
    queryFn: async ({ signal }) => {
      const result: Record<number, number | null> = {};
      const list = teams ?? [];
      for (let start = 0; start < list.length; start += 5) {
        signal.throwIfAborted();
        await Promise.all(
          list.slice(start, start + 5).map(async (team) => {
            const detail = await client.fetchQuery({ ...teamDetailOption(team.teamId), staleTime: 60000 });
            result[team.teamId] = detail.trackId;
          }),
        );
      }
      return result;
    },
  });
  const filtered = trackId ? teams?.filter((team) => membership.data?.[team.teamId] === trackId) : teams;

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
      {!!tracks.data?.length && (
        <OptionSelect
          aria-label="프로젝트 분과"
          className="w-full sm:w-60"
          options={[
            { value: 0, label: '전체 분과' },
            ...tracks.data.map((t) => ({ value: t.trackId, label: t.trackName })),
          ]}
          value={trackId}
          onChange={(next) => setSelection({ contestId, trackId: next })}
        />
      )}
      {tracks.isError && (
        <Button variant="outline" onClick={() => tracks.refetch()}>
          분과 목록 다시 불러오기
        </Button>
      )}
      <TeamCardGrid
        teams={filtered}
        isLoading={isLoading || (!!teams?.length && !!trackId && membership.isLoading)}
        isError={isError || (!!trackId && membership.isError)}
        filtered={!!trackId}
      />
    </div>
  );
};

export default ContestPage;
