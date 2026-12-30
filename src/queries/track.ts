import { queryOptions } from '@tanstack/react-query';
import { getTrackThumbnail } from '@apis/track';

export const trackThumbnailOption = (contestId: number, trackId: number) =>
  queryOptions({
    queryKey: ['trackThumbnail', contestId, trackId],
    retry: false,
    refetchInterval: (query) => (query.state.status === 'success' && query.state.data === 'processing' ? 1500 : false),
    queryFn: () => getTrackThumbnail(contestId, trackId),
  });
