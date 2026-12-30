import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { changeTrackThumbnail } from '@apis/track';
import { useToast } from '@hooks/useToast';
import { trackThumbnailOption } from '@queries/track';

type Pending =
  | { phase: 'scheduled'; file: File | null; deadline: number; timer: ReturnType<typeof setTimeout> }
  | { phase: 'saving'; file: File | null; settled: Promise<void> };

const pendingKey = (contestId: number, trackId: number) => ['pendingTrackThumbnail', contestId, trackId] as const;

export function settleTrackThumbnail(client: QueryClient, contestId: number, trackId: number) {
  const key = pendingKey(contestId, trackId);
  const pending = client.getQueryData<Pending | null>(key);
  if (pending?.phase === 'saving') return pending.settled;
  if (pending) {
    clearTimeout(pending.timer);
    client.setQueryData(key, null);
  }
}

export function useTrackThumbnail(contestId: number, trackId: number) {
  const client = useQueryClient();
  const toast = useToast();
  const option = trackThumbnailOption(contestId, trackId);
  const image = useQuery(option);
  const key = pendingKey(contestId, trackId);
  const { data: pending } = useQuery<Pending | null>({ queryKey: key, initialData: null, enabled: false });
  const change = useMutation({
    mutationFn: (file: File | null) => changeTrackThumbnail(contestId, trackId, file),
    onError: () => toast('이미지 변경에 실패했어요. 다시 시도해 주세요.', 'error'),
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: option.queryKey }),
        client.invalidateQueries({ queryKey: ['thumbnail'] }),
      ]);
      client.setQueryData(key, null);
    },
  });

  const cancel = () => settleTrackThumbnail(client, contestId, trackId);
  const schedule = (file: File | null) => {
    if (client.getQueryData<Pending>(key)?.phase === 'saving') return;
    cancel();
    if (!file && !image.data) return;
    const delay = 5000;
    const deadline = Date.now() + delay;
    const timer = setTimeout(() => {
      // A confirmed track deletion waits for settlement, including a failed image change.
      const settled = change.mutateAsync(file).then(
        () => undefined,
        () => undefined,
      );
      client.setQueryData<Pending>(key, { phase: 'saving', file, settled });
    }, delay);
    client.setQueryData<Pending>(key, { phase: 'scheduled', file, deadline, timer });
  };

  return {
    image,
    current: pending ? pending.file : image.data instanceof Blob ? image.data : null,
    processing: image.isSuccess && image.data === 'processing',
    saving: pending?.phase === 'saving',
    deadline: pending?.phase === 'scheduled' ? pending.deadline : undefined,
    cancel,
    schedule,
  };
}
