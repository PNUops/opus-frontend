import { queryOptions } from '@tanstack/react-query';
import { getMainStats, getVoteRanking } from '@apis/statistics';

const STATS_REFRESH_INTERVAL = 10 * 60 * 1000;

export const mainStatsOption = queryOptions({
  queryKey: ['mainStats'],
  queryFn: getMainStats,
  // prefetchQuery는 기본 재시도가 없어 화면 조회와 같은 횟수를 명시
  retry: 3,
  staleTime: STATS_REFRESH_INTERVAL,
  refetchInterval: STATS_REFRESH_INTERVAL,
  refetchIntervalInBackground: false,
});

export const voteRankingOption = (contestId: number) => {
  return queryOptions({ queryKey: ['voteRanking', contestId], queryFn: () => getVoteRanking(contestId) });
};
