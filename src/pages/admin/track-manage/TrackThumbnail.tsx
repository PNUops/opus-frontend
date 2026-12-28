import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTrackThumbnail, changeTrackThumbnail } from '@apis/track';
import { useImageObjectUrl } from '@hooks/useImageBlob';
import { FilePickerButton } from '@components/ui/FilePickerButton';
import { Button } from '@components/ui/button';
import { imageValidator } from '@utils/image';
import { useToast } from '@hooks/useToast';

export function TrackThumbnail({ contestId, trackId }: { contestId: number; trackId: number }) {
  const toast = useToast();
  const client = useQueryClient();
  const queryKey = ['trackThumbnail', contestId, trackId];
  const image = useQuery({
    queryKey,
    queryFn: () => getTrackThumbnail(contestId, trackId),
    refetchInterval: (q) => (q.state.data === 'processing' ? 1500 : false),
  });
  const url = useImageObjectUrl(image.data instanceof Blob ? image.data : null);
  const change = useMutation({
    mutationFn: (file: File | null) => changeTrackThumbnail(contestId, trackId, file),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey }),
        client.invalidateQueries({ queryKey: ['thumbnail'] }),
      ]);
      toast('분과 기본 이미지를 변경했어요.', 'success');
    },
  });
  return (
    <section className="space-y-2" aria-label="분과 기본 이미지">
      <p className="text-sm font-medium">분과 기본 이미지</p>
      {url ? (
        <img src={url} alt="현재 분과 기본 이미지" className="h-24 max-w-full rounded object-contain" />
      ) : (
        <p role="status">
          {image.isPending
            ? '불러오는 중'
            : image.isError
              ? '이미지를 불러오지 못했어요.'
              : image.data === 'processing'
                ? '이미지 처리 중'
                : '등록된 이미지가 없어요.'}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <FilePickerButton
          accept="image/*"
          disabled={change.isPending || image.isPending}
          className="min-h-11 rounded border px-3"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            const valid = imageValidator(file);
            if (!valid.isValid) {
              toast(valid.message.join(' '), 'error');
              return;
            }
            change.mutate(file);
          }}
        >
          {image.data ? '이미지 교체' : '이미지 등록'}
        </FilePickerButton>
        {image.data && (
          <Button variant="outline" disabled={change.isPending} onClick={() => change.mutate(null)}>
            이미지 삭제
          </Button>
        )}
        {image.isError && (
          <Button variant="outline" onClick={() => image.refetch()}>
            다시 시도
          </Button>
        )}
      </div>
      {change.isError && <p role="alert">이미지 변경에 실패했어요. 다시 시도해 주세요.</p>}
    </section>
  );
}
