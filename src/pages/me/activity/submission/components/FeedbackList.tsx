import { Button } from '@components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { markFeedbackAsRead } from '@apis/submission';
import { teamDashboardSummaryOption } from '@queries/teamDashboard';
import { useUserStore } from '@stores/useUserStore';
import { getFeedbackRoleLabel } from '@constants/submission';
import type { SubmissionFeedbackResponseDto, SubmissionFileResponseDto } from '@dto/submissionDto';

import { formatDateTime } from '../utils/format';
import { FileChips } from './FileChips';

interface FeedbackListProps {
  contestId: number;
  teamId: number;
  itemId: number;
  feedbacks: SubmissionFeedbackResponseDto[];
  onDownloadFile: (feedbackId: number, file: SubmissionFileResponseDto) => void;
}

export const FeedbackList = ({ contestId, teamId, itemId, feedbacks, onDownloadFile }: FeedbackListProps) => {
  const isStudent = useUserStore((state) => state.user?.roles.includes('ROLE_학생'));
  if (feedbacks.length === 0) {
    return (
      <div className="text-midGray border-lightGray rounded-xl border py-8 text-center text-sm">
        아직 피드백이 없어요.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {feedbacks.map((feedback) => (
        <div key={feedback.feedbackId} className="border-lightGray rounded-xl border p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="bg-lightGray h-8 w-8 shrink-0 rounded-full" />
              <span className="text-darkGray text-sm font-semibold">{feedback.memberName || '이름 정보 없음'}</span>
              <span className="bg-whiteGray text-midGray rounded-md px-2 py-0.5 text-xs">
                {getFeedbackRoleLabel(feedback.memberRoleType)}
              </span>
            </div>
            <span className="text-midGray shrink-0 text-xs">{formatDateTime(feedback.createdAt)}</span>
          </div>

          <p className="text-darkGray mt-3 text-sm leading-relaxed whitespace-pre-wrap">{feedback.description}</p>

          {isStudent && (
            <FeedbackReadButton
              contestId={contestId}
              teamId={teamId}
              itemId={itemId}
              feedbackId={feedback.feedbackId}
            />
          )}

          {feedback.files.length > 0 && (
            <div className="mt-3">
              <p className="text-midGray mb-1.5 text-xs">첨부파일</p>
              <FileChips files={feedback.files} onDownload={(file) => onDownloadFile(feedback.feedbackId, file)} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

function FeedbackReadButton({
  contestId,
  teamId,
  itemId,
  feedbackId,
}: Pick<FeedbackListProps, 'contestId' | 'teamId' | 'itemId'> & { feedbackId: number }) {
  const client = useQueryClient();
  const read = useMutation({
    mutationFn: () => markFeedbackAsRead(contestId, teamId, itemId, feedbackId),
    onSuccess: () => client.invalidateQueries(teamDashboardSummaryOption(contestId, teamId)),
  });
  return (
    <div className="mt-2">
      <Button variant="outline" disabled={read.isPending || read.isSuccess} onClick={() => read.mutate()}>
        {read.isSuccess ? '확인했어요' : '읽음으로 표시'}
      </Button>
      {read.isError && <p role="alert">읽음 상태를 저장하지 못했어요. 다시 시도해 주세요.</p>}
    </div>
  );
}
