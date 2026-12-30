import { useId, useRef, useState, type ReactNode } from 'react';
import Input from '@components/Input';
import { AdminFormError } from '@components/admin/AdminFormError';
import { DialogContent, DialogTitle } from '@components/ui/dialog';
import { AdminActionButton, AdminDeleteConfirmModal } from '@components/admin';
import { getApiErrorMessage, getApiErrorStatus } from '@utils/error';

interface TrackModalProps {
  type: 'create' | 'edit';
  prevName?: string;
  onSubmit: (trackName: string) => void;
  onClose: () => void;
  isPending: boolean;
  error: Error | null;
  resetError: () => void;
  children?: ReactNode;
  focusThumbnail?: boolean;
  imagePending?: boolean;
  imageNotice?: ReactNode;
  onReturnFocus?: () => void;
}

export const TrackModal = ({
  type,
  prevName,
  onSubmit,
  onClose,
  isPending,
  error,
  resetError,
  children,
  focusThumbnail,
  imagePending,
  imageNotice,
  onReturnFocus,
}: TrackModalProps) => {
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const thumbnailRef = useRef<HTMLDivElement>(null);
  const [trackName, setTrackName] = useState<string>(prevName ?? '');
  const trimmedName = trackName.trim();
  const status = getApiErrorStatus(error);
  const nameRejected = status === 400 || status === 409 || status === 422;
  const nameError = nameRejected ? getApiErrorMessage(error, '분과 이름을 확인해 주세요.') : undefined;
  const saveError =
    error && !nameRejected
      ? getApiErrorMessage(error, '분과를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
      : undefined;

  const handleSubmit = () => {
    if (isPending || imagePending || !trimmedName || trimmedName === prevName) return;
    onSubmit(trimmedName);
  };

  return (
    <DialogContent
      appearance="admin"
      className={type === 'edit' ? 'h-[328px] w-[440px] [&_[data-slot=dialog-body]]:py-1' : 'h-64 w-[440px]'}
      closeDisabled={isPending || imagePending}
      hasUnsavedChanges={type === 'edit' && trimmedName !== prevName}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        if (focusThumbnail) thumbnailRef.current?.focus();
        else inputRef.current?.focus();
      }}
      onCloseAutoFocus={(event) => {
        if (onReturnFocus) {
          event.preventDefault();
          onReturnFocus();
        }
      }}
      sections={{
        header: <DialogTitle>{type === 'create' ? '분과 추가' : '분과 수정'}</DialogTitle>,
        footer: (
          <div className="flex flex-wrap items-center justify-end gap-3">
            {imageNotice}
            <AdminActionButton variant="outline" size="lg" onClick={onClose} disabled={isPending || imagePending}>
              닫기
            </AdminActionButton>
            {type === 'create' && (
              <AdminActionButton
                size="lg"
                onClick={handleSubmit}
                disabled={!trimmedName || trimmedName === prevName || imagePending}
                loading={isPending}
              >
                추가하기
              </AdminActionButton>
            )}
          </div>
        ),
      }}
    >
      <div className="grid gap-1">
        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            compact
            aria-label="분과 이름"
            type="text"
            disabled={isPending}
            value={trackName}
            onChange={(e) => {
              setTrackName(e.target.value);
              if (error) resetError();
            }}
            aria-invalid={!!nameError}
            aria-describedby={nameError ? errorId : undefined}
            placeholder="분과를 입력하세요."
            className="min-h-11"
          />
          {type === 'edit' && (
            <AdminActionButton
              onClick={handleSubmit}
              disabled={!trimmedName || trimmedName === prevName || imagePending}
              loading={isPending}
            >
              이름 저장
            </AdminActionButton>
          )}
        </div>
        <div className="min-h-5">
          <AdminFormError id={errorId} message={nameError || saveError} />
        </div>
      </div>
      {children && (
        <div ref={thumbnailRef} tabIndex={-1} role="group" aria-label="분과 대표 이미지">
          {children}
        </div>
      )}
    </DialogContent>
  );
};

interface TrackDeleteConfirmModalProps {
  trackName: string;
  onSubmit: () => void;
  isPending: boolean;
  isError: boolean;
}

export const TrackDeleteConfirmModal = ({ trackName, onSubmit, isPending, isError }: TrackDeleteConfirmModalProps) => {
  return (
    <AdminDeleteConfirmModal
      title="분과를 삭제하시겠습니까?"
      description={trackName}
      onDelete={onSubmit}
      isPending={isPending}
      isError={isError}
    />
  );
};
