import { useEffect, useRef, useState } from 'react';
import { CircleCheck, FileExclamationPoint } from 'lucide-react';
import { AdminCard, AdminPopoverDeleteButton, AdminPopoverEditButton, AdminPopoverMenu } from '@components/admin';
import { Button } from '@components/ui/button';
import { Dialog } from '@components/ui/dialog';
import type { ContestTrackDto } from '@dto/contestsDto';
import { cn } from '@utils/classname';
import { useTrackThumbnail } from './useTrackThumbnail';
import TrackEditModal from './TrackEditModal';

const ThumbnailUndoNotice = ({ deadline, onUndo }: { deadline: number; onUndo: () => void }) => {
  const remaining = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const ms = deadline - Date.now();
      setSeconds(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0) timer = setTimeout(tick, ms % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [deadline]);

  return (
    <div className="border-lightGray flex items-center gap-2 rounded-lg border bg-white pr-1 pl-3 text-sm shadow-sm">
      <p role="status">변경되었어요</p>
      <Button variant="ghost" className="h-11 px-2" onClick={onUndo}>
        되돌리기
        <span aria-hidden="true" className="text-mainGreen tabular-nums">
          {seconds}
        </span>
      </Button>
      <span role="timer" className="sr-only">
        {seconds}초 남음
      </span>
    </div>
  );
};

interface TrackCardProps {
  contestId: number;
  track: ContestTrackDto;
  onDelete: () => void;
}

const TrackCard = ({ contestId, track, onDelete }: TrackCardProps) => {
  const { trackId, trackName } = track;
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState<'name' | 'thumbnail' | null>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const thumbnail = useTrackThumbnail(contestId, trackId);
  const { image, current, deadline, cancel, processing } = thumbnail;
  const notice = deadline && <ThumbnailUndoNotice key={deadline} deadline={deadline} onUndo={cancel} />;
  const status = image.isError
    ? '이미지 조회 실패'
    : processing
      ? 'WebP 변환 중'
      : image.isPending
        ? '이미지 조회 중'
        : null;
  const ThumbnailIcon = current ? CircleCheck : FileExclamationPoint;
  const openEditor = (field: 'name' | 'thumbnail') => {
    setMenuOpen(false);
    setEditing(field);
  };

  return (
    <AdminCard className="gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 font-semibold [overflow-wrap:anywhere]">{trackName}</h2>
        <AdminPopoverMenu triggerRef={menuRef} label={`${trackName} 작업`} open={menuOpen} onOpenChange={setMenuOpen}>
          <AdminPopoverEditButton label="분과 수정" onEdit={() => openEditor('name')} />
          <AdminPopoverDeleteButton label="분과 삭제" onDelete={onDelete} />
        </AdminPopoverMenu>
      </div>
      <Button
        variant="unstyled"
        ref={hintRef}
        aria-haspopup="dialog"
        onClick={() => openEditor('thumbnail')}
        className="group text-muted-foreground inline-flex min-h-8 items-center gap-1.5 self-start text-left text-xs [--button-accent:var(--color-mainBlue)] hover:text-neutral-800 focus-visible:text-neutral-800"
      >
        {status ? (
          <span>
            {status}
            {image.isError && ' · 수정 열기'}
          </span>
        ) : (
          <>
            <ThumbnailIcon
              aria-hidden
              className={cn(
                'size-[1em] shrink-0',
                current
                  ? 'text-mainGreen'
                  : 'text-yellow-600 group-hover:animate-none group-focus-visible:animate-none motion-safe:animate-pulse',
              )}
            />
            {current ? '분과 공통 썸네일이 등록되었어요' : '아직 분과 공통 썸네일이 등록되지 않았어요'}
            <span className="group-hover:text-mainBlue group-focus-visible:text-mainBlue shrink-0 underline underline-offset-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity [@media(hover:none)]:opacity-100">
              {current ? '수정하기' : '등록하기'}
            </span>
          </>
        )}
      </Button>
      {!editing && notice}
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        {editing && (
          <TrackEditModal
            contestId={contestId}
            track={track}
            thumbnail={thumbnail}
            notice={notice}
            focusThumbnail={editing === 'thumbnail'}
            onClose={() => setEditing(null)}
            onReturnFocus={() => ((editing === 'thumbnail' && hintRef.current) || menuRef.current)?.focus()}
          />
        )}
      </Dialog>
    </AdminCard>
  );
};

export default TrackCard;
