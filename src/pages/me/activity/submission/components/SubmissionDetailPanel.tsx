import { useUserStore } from '@stores/useUserStore';
import { Skeleton } from '@components/ui/skeleton';
import { ReactNode, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, Eye, FileCheck } from 'lucide-react';

import { Dialog } from '@components/ui/dialog';
import { useToast } from '@hooks/useToast';
import {
  deleteConfirmMemo,
  getFeedbackFileDownload,
  getSubmissionFileDownload,
  patchConfirmMemo,
  postConfirmMemo,
} from '@apis/submission';
import {
  confirmMemoOption,
  submissionDetailOption,
  submissionFeedbacksOption,
  submissionItemSettingOption,
} from '@queries/submission';
import { downloadFromResponse } from '@utils/download';
import { getApiErrorMessage } from '@utils/error';
import type { MySubmissionListItemDto } from '@dto/meDto';
import type { SubmissionFileResponseDto } from '@dto/submissionDto';
import { VISIBILITY_LABEL } from '@constants/submission';

import { SubmissionUploadModal } from '../../components/SubmissionUploadModal';
import { formatDateTimeWithDay } from '../utils/format';
import { FeedbackList } from './FeedbackList';
import { ConfirmMemo } from './ConfirmMemo';
import { FileChips } from './FileChips';
import { StatusBadge } from './StatusBadge';
import { Button } from '@components/ui/button';

interface SubmissionDetailPanelProps {
  contestId: number;
  teamId: number;
  item: MySubmissionListItemDto;
}

export const SubmissionDetailPanel = ({ contestId, teamId, item }: SubmissionDetailPanelProps) => {
  const isAdmin = useUserStore((state) => state.user?.roles.includes('ROLE_관리자'));
  const toast = useToast();
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);

  // 제출 항목 설정값 조회 — 시작/마감일시, 지각 제출, 공개 범위, 파일 제약
  const { data: setting } = useQuery(submissionItemSettingOption(contestId, item.submissionItemId));

  // 제출물 상세 조회 — 제출 ID가 있을 때만 (미제출이면 최초 제출 플로우)
  const { data: detail, isSuccess: isDetailReady } = useQuery(
    submissionDetailOption(contestId, item.submissionId ?? 0),
  );
  const files = detail?.files ?? [];

  // 피드백 목록 조회
  const feedback = useQuery(submissionFeedbacksOption(contestId, teamId, item.submissionItemId));

  const {
    data: memo = null,
    isLoading: isMemoLoading,
    isError: memoFailed,
  } = useQuery(confirmMemoOption(contestId, teamId, item.submissionItemId));

  const invalidateMemo = () =>
    queryClient.invalidateQueries(confirmMemoOption(contestId, teamId, item.submissionItemId));

  const saveMemoMutation = useMutation({
    mutationFn: (content: string) =>
      memo
        ? patchConfirmMemo(contestId, teamId, item.submissionItemId, content)
        : postConfirmMemo(contestId, teamId, item.submissionItemId, content),
    onSuccess: async () => {
      await invalidateMemo();
      toast(memo ? '메모를 수정했어요.' : '메모를 저장했어요.', 'success');
    },
    onError: (error) => toast(getApiErrorMessage(error, '메모 저장에 실패했어요.'), 'error'),
  });

  const deleteMemoMutation = useMutation({
    mutationFn: () => deleteConfirmMemo(contestId, teamId, item.submissionItemId),
    onSuccess: async () => {
      await invalidateMemo();
      toast('메모를 삭제했어요.', 'success');
    },
    onError: (error) => toast(getApiErrorMessage(error, '메모 삭제에 실패했어요.'), 'error'),
  });

  // 제출 파일 단건 다운로드
  const handleDownloadFile = async (file: SubmissionFileResponseDto) => {
    if (item.submissionId === null) return;
    try {
      const response = await getSubmissionFileDownload(contestId, item.submissionId, file.fileId);
      downloadFromResponse(response, file.fileName);
    } catch (error) {
      toast(getApiErrorMessage(error, '파일 다운로드에 실패했어요.'), 'error');
    }
  };

  // 피드백 첨부파일 단건 다운로드
  const handleDownloadFeedbackFile = async (feedbackId: number, file: SubmissionFileResponseDto) => {
    try {
      const response = await getFeedbackFileDownload(contestId, teamId, item.submissionItemId, feedbackId, file.fileId);
      downloadFromResponse(response, file.fileName);
    } catch (error) {
      toast(getApiErrorMessage(error, '파일 다운로드에 실패했어요.'), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6 py-4 xl:p-5">
      {/* 제출물 정보 */}
      <section className="bg-whiteGray flex flex-col gap-4 rounded-xl p-4 xl:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1 break-words">
            <h4 className="text-darkGray text-base font-bold">{item.submissionItemName}</h4>
            <p className="text-sm leading-6 text-neutral-600">{item.description}</p>
          </div>
          <Button
            variant="unstyled"
            disabled={!setting || (item.submissionId !== null && !isDetailReady)}
            onClick={() => setUploadOpen(true)}
            className="border-mainGreen text-mainGreen min-h-11 shrink-0 rounded-md border px-3 py-1.5 text-sm font-medium [--button-accent:var(--color-mainGreen)] hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {item.submissionId === null ? '제출하기' : '다시 제출하기'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-3 xl:grid-cols-2">
          <InfoItem
            icon={<CalendarDays size={16} />}
            label="시작일시"
            value={formatDateTimeWithDay(setting?.startAt ?? null)}
          />
          <InfoItem
            icon={<CalendarDays size={16} />}
            label="마감일시"
            value={formatDateTimeWithDay(setting?.endAt ?? null)}
          />
          <InfoItem
            icon={<FileCheck size={16} />}
            label="지각 제출"
            value={setting ? (setting.allowLateSubmission ? '허용함' : '허용 안 함') : '-'}
          />
          <InfoItem
            icon={<Eye size={16} />}
            label="공개 범위"
            value={setting ? VISIBILITY_LABEL[setting.visibility] : '-'}
          />
          <InfoItem
            icon={<Clock size={16} />}
            label="최초 제출일시"
            value={formatDateTimeWithDay(detail?.firstSubmittedAt ?? null)}
          />
          <InfoItem
            icon={<Clock size={16} />}
            label="최종 수정일시"
            value={formatDateTimeWithDay(detail?.lastModifiedAt ?? null)}
          />
          <InfoItem
            icon={<Clock size={16} />}
            label="제출 상태"
            value={<StatusBadge status={detail?.status ?? item.status} />}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-midGray text-sm">제출 파일</span>
          <FileChips files={files} onDownload={isAdmin ? handleDownloadFile : undefined} />
        </div>
      </section>

      {/* 피드백 */}
      <section className="flex flex-col gap-3">
        <h4 className="text-darkGray text-base font-bold">피드백</h4>
        {feedback.isError ? (
          <p role="alert">피드백을 불러오지 못했어요.</p>
        ) : feedback.isPending ? (
          <Skeleton className="h-16 w-full rounded-lg" />
        ) : (
          <FeedbackList
            contestId={contestId}
            teamId={teamId}
            itemId={item.submissionItemId}
            feedbacks={feedback.data}
            onDownloadFile={handleDownloadFeedbackFile}
          />
        )}
      </section>

      {/* 확인 메모 */}
      <section className="flex flex-col gap-2">
        <h4 className="text-darkGray text-base font-bold">확인 메모 (선택)</h4>
        <p className="text-midGray text-sm">피드백을 확인하고 메모로 정리해 프로젝트 개선에 활용해보세요.</p>
        {memoFailed ? (
          <p role="alert">확인 메모를 불러오지 못했어요.</p>
        ) : isMemoLoading ? (
          <Skeleton className="h-16 w-full rounded-lg" />
        ) : (
          <ConfirmMemo
            key={`${teamId}-${item.submissionItemId}`}
            memo={memo}
            busy={saveMemoMutation.isPending || deleteMemoMutation.isPending}
            onSave={(content, saved) => saveMemoMutation.mutate(content, { onSuccess: saved })}
            onDelete={() => deleteMemoMutation.mutate()}
          />
        )}
      </section>

      {/* 제출물 업로드 모달 */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        {uploadOpen && setting && (
          <SubmissionUploadModal
            contestId={contestId}
            submissionItemId={item.submissionItemId}
            teamId={teamId}
            submissionId={item.submissionId}
            submissionItemName={item.submissionItemName}
            description={item.description}
            setting={setting}
            existingFiles={files}
            onClose={() => setUploadOpen(false)}
          />
        )}
      </Dialog>
    </div>
  );
};

const InfoItem = ({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) => {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-midGray shrink-0">{icon}</span>
      <span className="w-24 shrink-0 whitespace-nowrap text-neutral-600">{label}</span>
      <span className="min-w-0 break-words text-neutral-900">{value}</span>
    </div>
  );
};
