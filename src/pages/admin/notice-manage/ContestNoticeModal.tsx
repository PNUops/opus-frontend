import { AdminFormError } from '@components/admin/AdminFormError';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DialogContent, DialogTitle } from '@components/ui/dialog';
import Input from '@components/Input';
import TextArea from '@components/TextArea';
import { createContestNotice, deleteContestNotice, updateContestNotice } from '@apis/notice';
import { useToast } from '@hooks/useToast';
import { NoticeRequestDto } from '@dto/noticeDto';
import { AdminActionButton, AdminDeleteConfirmModal } from '@components/admin';
import { contestNoticeDetailOption } from '@queries/notices';
import { MAX_NOTICE_DESCRIPTION_LENGTH } from '@constants/notice';
import { cn } from '@utils/classname';

interface ContestNoticeModalProps {
  type: 'create' | 'edit';
  contestId: number;
  noticeId?: number;
  isOpen?: boolean;
  closeModal: () => void;
  contestName?: string;
  onRequestClose?: () => void;
  onDirtyChange?: () => void;
  onPendingChange?: (pending: boolean) => void;
}

export const ContestNoticeModal = ({
  type,
  contestId,
  noticeId,
  isOpen,
  closeModal,
  contestName,
  onRequestClose,
  onDirtyChange,
  onPendingChange,
}: ContestNoticeModalProps) => {
  const toast = useToast();
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const queryClient = useQueryClient();

  const { data: notice } = useQuery(contestNoticeDetailOption(contestId, noticeId ?? 0));

  const upsertMutation = useMutation({
    mutationFn: (payload: NoticeRequestDto) => {
      if (type === 'edit' && noticeId) {
        return updateContestNotice(contestId, noticeId, payload);
      }
      return createContestNotice(contestId, payload);
    },
    onMutate: () => onPendingChange?.(true),
    onSettled: () => onPendingChange?.(false),
  });

  useEffect(() => {
    if (type === 'edit' && isOpen && notice) {
      setTitle(notice.title || '');
      setDescription(notice.description || '');
    }
  }, [type, isOpen, notice]);

  const handleClose = () => {
    if (onRequestClose) {
      onRequestClose();
      return;
    }
    setTitle(notice?.title || '');
    setDescription(notice?.description || '');
    closeModal();
  };

  // maxLength는 새 입력만 막으므로, 불러온 기존 본문이 제한을 넘으면 저장 버튼을 비활성화한다.
  const isDescriptionTooLong = description.length > MAX_NOTICE_DESCRIPTION_LENGTH;

  const handleSave = () => {
    if (upsertMutation.isPending) return;
    upsertMutation.mutate(
      { title, description },
      {
        onSuccess: () => {
          setTitle('');
          setDescription('');
          queryClient.invalidateQueries({ queryKey: ['contestNotices', contestId] });
          if (type === 'edit' && noticeId) {
            queryClient.invalidateQueries({ queryKey: ['contestNoticeDetail', contestId, noticeId] });
          }
          toast(`공지사항이 ${type === 'create' ? '작성' : '수정'} 되었어요.`, 'success');
          closeModal();
        },
        onError: () => {
          toast(`공지사항 ${type === 'create' ? '작성' : '수정'}에 실패했어요.`, 'error');
        },
      },
    );
  };

  return (
    <DialogContent appearance="admin" className="w-[560px]" closeDisabled={upsertMutation.isPending}>
      <DialogTitle className="text-2xl font-bold">{`공지사항 ${type === 'create' ? '추가' : '수정'}`}</DialogTitle>
      {contestName && (
        <div className="rounded-md bg-blue-50 px-4 py-3 text-neutral-800">
          <p className="text-xs text-neutral-600">대상 대회</p>
          <p className="mt-1 text-sm font-semibold">{contestName}</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2">
        <label htmlFor="title" className="text-sm font-medium">
          제목
        </label>
        <Input
          appearance="admin"
          disabled={upsertMutation.isPending}
          id="title"
          placeholder="제목을 입력해주세요"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            onDirtyChange?.();
          }}
        />
        <label htmlFor="description" className="text-sm font-medium">
          본문
        </label>
        <TextArea
          appearance="admin"
          disabled={upsertMutation.isPending}
          id="description"
          placeholder="본문을 입력해주세요"
          className="min-h-48"
          maxLength={MAX_NOTICE_DESCRIPTION_LENGTH}
          aria-describedby="description-count"
          aria-invalid={isDescriptionTooLong}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            onDirtyChange?.();
          }}
        />
        <p
          id="description-count"
          className={cn('text-right text-sm text-neutral-600', isDescriptionTooLong && 'text-destructive')}
        >
          {description.length.toLocaleString()} / {MAX_NOTICE_DESCRIPTION_LENGTH.toLocaleString()}자
        </p>
      </div>
      <AdminFormError
        message={
          isDescriptionTooLong
            ? `본문은 ${MAX_NOTICE_DESCRIPTION_LENGTH.toLocaleString()}자 이하로 입력해주세요.`
            : upsertMutation.isError
              ? '저장에 실패했어요. 입력 내용을 확인하고 다시 시도해주세요.'
              : undefined
        }
      />
      <div className="flex flex-wrap justify-end gap-3">
        <AdminActionButton variant={'outline'} size={'lg'} onClick={handleClose} disabled={upsertMutation.isPending}>
          취소
        </AdminActionButton>
        <AdminActionButton
          size={'lg'}
          onClick={handleSave}
          disabled={upsertMutation.isPending || isDescriptionTooLong}
          aria-busy={upsertMutation.isPending}
        >
          {upsertMutation.isPending ? '저장 중…' : type === 'create' ? '추가' : '저장'}
        </AdminActionButton>
      </div>
    </DialogContent>
  );
};

interface ContestNoticeDeleteConfirmModalProps {
  contestId: number;
  noticeId: number;
  closeModal: () => void;
}

export const ContestNoticeDeleteConfirmModal = ({
  contestId,
  noticeId,
  closeModal,
}: ContestNoticeDeleteConfirmModalProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const noticeDelete = useMutation({
    mutationKey: ['contestNoticeDelete'],
    mutationFn: (noticeId: number) => deleteContestNotice(contestId, noticeId),
  });

  const onDelete = () => {
    if (noticeDelete.isPending) return;
    noticeDelete.mutate(noticeId, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['contestNotices', contestId] });
        toast('공지사항이 삭제되었어요.', 'success');
        closeModal();
      },
      onError: () => {
        toast('공지사항 삭제에 실패했어요.', 'error');
      },
    });
  };

  return (
    <AdminDeleteConfirmModal
      title={'공지사항을 삭제하시겠습니까?'}
      onDelete={onDelete}
      isPending={noticeDelete.isPending}
      isError={noticeDelete.isError}
    />
  );
};
