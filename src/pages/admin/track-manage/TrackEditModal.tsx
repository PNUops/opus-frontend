import { useId, type ReactNode } from 'react';
import { Pencil, Trash2, ImagePlus } from 'lucide-react';
import Spinner from '@components/Spinner';
import { PixelConversion } from '@components/ui/PixelConversion';
import { FaSadTear } from 'react-icons/fa';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateContestTrack } from '@apis/track';
import { FilePickerButton } from '@components/ui/FilePickerButton';
import { Button } from '@components/ui/button';
import { AdminActionButton } from '@components/admin';
import { useFileDrop } from '@hooks/useFileDrop';
import { useImageObjectUrl } from '@hooks/useImageBlob';
import { useToast } from '@hooks/useToast';
import type { useTrackThumbnail } from './useTrackThumbnail';
import type { ContestTrackDto } from '@dto/contestsDto';
import { cn } from '@utils/classname';
import { imageMimeTypes, imageValidator } from '@utils/image';
import { TrackModal } from './TrackModal';

interface TrackEditModalProps {
  contestId: number;
  track: ContestTrackDto;
  thumbnail: ReturnType<typeof useTrackThumbnail>;
  notice: ReactNode;
  focusThumbnail: boolean;
  onClose: () => void;
  onReturnFocus: () => void;
}

const imageActionClass =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-white hover:bg-black/35 focus-visible:bg-black/35 disabled:cursor-wait [--button-accent:white]';

const TrackEditModal = ({
  contestId,
  track: { trackId, trackName },
  thumbnail: { image, current, processing, saving, schedule },
  notice,
  focusThumbnail,
  onClose,
  onReturnFocus,
}: TrackEditModalProps) => {
  const client = useQueryClient();
  const toast = useToast();
  const guideId = useId();
  const preview = useImageObjectUrl(current);

  const rename = useMutation({
    mutationFn: (name: string) => updateContestTrack(contestId, trackId, { trackName: name }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['tracks', contestId] });
      toast('분과 이름을 저장했어요.', 'success');
    },
  });
  const disabled = !image.isSuccess || processing || rename.isPending || saving;
  const selectFile = (file?: File) => {
    if (!file || disabled) return;
    const validation = imageValidator(file);
    if (validation.isValid) schedule(file);
    else toast(validation.message.join(' '), 'error');
  };
  const { isDragging, ...dropHandlers } = useFileDrop(selectFile, disabled);

  return (
    <TrackModal
      type="edit"
      prevName={trackName}
      isPending={rename.isPending}
      error={rename.error}
      resetError={rename.reset}
      onSubmit={rename.mutate}
      imagePending={saving}
      imageNotice={notice}
      focusThumbnail={focusThumbnail}
      onClose={onClose}
      onReturnFocus={onReturnFocus}
    >
      <div
        className="grid grid-cols-[minmax(0,1fr)_clamp(6rem,32%,9rem)] items-center gap-3 sm:gap-4"
        {...dropHandlers}
      >
        <div className="grid min-w-0 gap-1">
          <h3 className="text-sm font-semibold">분과 대표 이미지</h3>
          <ul id={guideId} className="list-disc pl-3 text-xs leading-4 text-neutral-600 marker:text-neutral-400">
            <li>
              권장 비율 3:2 <span className="text-[11px] text-neutral-500">(예: 1500×1000px)</span>
            </li>
            <li>최대 5MB</li>
            <li className="[&_code]:bg-whiteGray text-[10px] [&_code]:rounded [&_code]:px-0.5 [&_code]:py-0.5">
              <code>jpg</code>, <code>jpeg</code>, <code>png</code>, <code>gif</code>, <code>bmp</code>,{' '}
              <code>webp</code>
              허용
            </li>
          </ul>
          {image.isPending || image.isError ? (
            <>
              <p role="status" className="text-xs">
                {image.isError ? '이미지를 불러오지 못했어요.' : '이미지를 불러오는 중이에요.'}
              </p>
              {image.isError && (
                <AdminActionButton
                  size="sm"
                  variant="outline"
                  className="justify-self-start"
                  onClick={() => image.refetch()}
                >
                  다시 시도
                </AdminActionButton>
              )}
            </>
          ) : null}
        </div>
        {image.isSuccess && !processing ? (
          <div
            role="group"
            aria-label="대표 이미지 업로더"
            className={cn(
              'group/upload border-lightGray relative grid aspect-[3/2] overflow-hidden rounded-md border transition-colors',
              !preview && 'bg-whiteGray border-dashed',
              !preview && !disabled && 'focus-within:bg-blue-50 hover:bg-blue-50',
              isDragging && !disabled && 'border-mainBlue bg-blue-50',
            )}
          >
            {preview && (
              <img src={preview} alt="현재 분과 기본 이미지" className="absolute inset-0 size-full object-contain" />
            )}
            <div
              className={cn(
                'relative flex items-center justify-center',
                preview &&
                  'pointer-events-none gap-1 bg-black/50 opacity-0 group-focus-within/upload:pointer-events-auto group-focus-within/upload:opacity-100 group-hover/upload:pointer-events-auto group-hover/upload:opacity-100 motion-safe:transition-opacity motion-safe:duration-200 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100',
              )}
            >
              <FilePickerButton
                aria-label={preview ? '대표 이미지 교체' : '대표 이미지 등록'}
                aria-describedby={guideId}
                accept={imageMimeTypes.join(',')}
                disabled={disabled}
                className={
                  preview
                    ? imageActionClass
                    : 'flex size-full cursor-pointer flex-col items-center justify-center gap-1 text-xs [--button-accent:var(--color-mainBlue)] focus-visible:ring-inset'
                }
                onChange={(event) => {
                  selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = '';
                }}
              >
                {preview ? (
                  <Pencil size={18} aria-hidden />
                ) : (
                  <ImagePlus
                    aria-hidden
                    size={22}
                    className={cn(
                      'text-midGray transition-colors',
                      !disabled && 'group-hover/upload:text-mainBlue group-focus-within/upload:text-mainBlue',
                      isDragging && !disabled && 'text-mainBlue',
                    )}
                  />
                )}
              </FilePickerButton>
              {preview && current && (
                <Button
                  variant="unstyled"
                  aria-label="기본 이미지 삭제"
                  title="기본 이미지 삭제"
                  className={imageActionClass}
                  disabled={disabled}
                  onClick={() => schedule(null)}
                >
                  <Trash2 size={18} aria-hidden />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-whiteGray grid aspect-[3/2] place-items-center rounded-md">
            {image.isError ? <FaSadTear aria-hidden /> : processing ? <PixelConversion /> : <Spinner size={22} />}
          </div>
        )}
      </div>
    </TrackModal>
  );
};

export default TrackEditModal;
