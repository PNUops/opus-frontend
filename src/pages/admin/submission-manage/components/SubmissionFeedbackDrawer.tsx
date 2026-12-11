import { FileText, PanelRightClose } from 'lucide-react';

import { SheetClose, SheetTitle } from '@components/ui/sheet';
import { getFeedbackRoleLabel } from '@constants/submission';
import type {
  SubmissionDetailResponseDto,
  SubmissionFeedbackResponseDto,
  SubmissionFileResponseDto,
} from '@dto/submissionDto';

import { formatDateTime, formatFileSize } from '../utils/format';
import { SubmissionTeamSummary } from './SubmissionTeamSummary';
import { Button } from '@components/ui/button';

interface SubmissionFeedbackDrawerProps {
  detail: SubmissionDetailResponseDto;
  feedbacks: SubmissionFeedbackResponseDto[];
  onDownloadFile: (feedbackId: number, file: SubmissionFileResponseDto) => void;
}

export const SubmissionFeedbackDrawer = ({ detail, feedbacks, onDownloadFile }: SubmissionFeedbackDrawerProps) => {
  return (
    <div className="flex h-full flex-col">
      {/* 헤더 */}
      <div className="border-lightGray flex min-w-0 flex-wrap items-center gap-2 border-b px-5 py-4">
        <SheetClose asChild>
          <Button
            variant="unstyled"
            type="button"
            aria-label="닫기"
            className="hover:bg-whiteGray flex size-11 shrink-0 items-center justify-center rounded-md text-neutral-600"
          >
            <PanelRightClose size={20} />
          </Button>
        </SheetClose>
        <SheetTitle className="text-base font-semibold">피드백 보기</SheetTitle>
      </div>

      {/* 본문 (스크롤) */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <SubmissionTeamSummary detail={detail} />

        <div className="flex flex-col gap-3">
          {feedbacks.length === 0 ? (
            <div className="border-lightGray rounded-lg border py-10 text-center text-sm text-neutral-600">
              아직 피드백이 없어요.
            </div>
          ) : (
            feedbacks.map((feedback) => (
              <FeedbackItem key={feedback.feedbackId} feedback={feedback} onDownloadFile={onDownloadFile} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface FeedbackItemProps {
  feedback: SubmissionFeedbackResponseDto;
  onDownloadFile: (feedbackId: number, file: SubmissionFileResponseDto) => void;
}

const FeedbackItem = ({ feedback, onDownloadFile }: FeedbackItemProps) => {
  return (
    <div className="border-lightGray rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="bg-lightGray h-8 w-8 shrink-0 rounded-full" />
          <span className="text-darkGray text-sm font-semibold break-words">{feedback.memberName}</span>
          <span className="bg-whiteGray rounded-md px-2 py-0.5 text-xs text-neutral-600">
            {getFeedbackRoleLabel(feedback.memberRoleType)}
          </span>
        </div>
        <span className="shrink-0 text-xs text-neutral-600">{formatDateTime(feedback.createdAt)}</span>
      </div>

      <p className="text-darkGray mt-3 text-sm leading-relaxed break-words whitespace-pre-wrap">
        {feedback.description}
      </p>

      {feedback.files.length > 0 && (
        <div className="mt-3 flex flex-col gap-1">
          {feedback.files.map((file) => (
            <Button
              variant="unstyled"
              key={file.fileId}
              type="button"
              onClick={() => onDownloadFile(feedback.feedbackId, file)}
              className="bg-whiteGray hover:bg-lightGray flex items-center gap-3 rounded-md px-3 py-2 text-left"
            >
              <FileText size={16} className="shrink-0 text-neutral-600" />
              <span className="text-darkGray min-w-0 flex-1 text-sm break-words">{file.fileName}</span>
              <span className="shrink-0 text-xs text-neutral-600">{formatFileSize(file.fileSize)}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
