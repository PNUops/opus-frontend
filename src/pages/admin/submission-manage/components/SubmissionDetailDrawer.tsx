import { FileText, PanelRightClose } from 'lucide-react';

import { SheetClose, SheetTitle } from '@components/ui/sheet';
import type { SubmissionDetailResponseDto, SubmissionFileResponseDto } from '@dto/submissionDto';

import { formatFileSize } from '../utils/format';
import { SubmissionTeamSummary } from './SubmissionTeamSummary';
import { Button } from '@components/ui/button';

interface SubmissionDetailDrawerProps {
  detail: SubmissionDetailResponseDto;
  onViewFeedbacks: () => void;
  onDownloadFile: (file: SubmissionFileResponseDto) => void;
}

export const SubmissionDetailDrawer = ({ detail, onViewFeedbacks, onDownloadFile }: SubmissionDetailDrawerProps) => {
  return (
    <div className="flex h-full flex-col">
      {/* 헤더 */}
      <div className="border-lightGray flex items-center gap-2 border-b px-5 py-4">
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
        <SheetTitle className="text-base font-semibold">제출 상세보기</SheetTitle>
      </div>

      {/* 본문 */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <SubmissionTeamSummary detail={detail} />

        {/* 제출 파일 */}
        <section className="border-lightGray rounded-lg border p-4">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            제출 파일
            <span className="text-mainBlue">{detail.files.length}</span>
          </h4>
          <div className="flex flex-col">
            {detail.files.map((file) => (
              <Button
                variant="unstyled"
                key={file.fileId}
                type="button"
                onClick={() => onDownloadFile(file)}
                className="hover:bg-whiteGray flex items-center gap-3 rounded-md py-2 text-left"
              >
                <FileText size={18} className="shrink-0 text-neutral-600" />
                <span className="text-darkGray min-w-0 flex-1 text-sm break-words">{file.fileName}</span>
                <span className="shrink-0 text-xs text-neutral-600">{formatFileSize(file.fileSize)}</span>
              </Button>
            ))}
          </div>
        </section>

        {/* 피드백 */}
        <section className="border-lightGray flex items-center justify-between gap-4 rounded-lg border p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            피드백
            <span className="text-mainBlue">{detail.feedbackCount}</span>
          </h4>
          <Button
            variant="unstyled"
            type="button"
            onClick={onViewFeedbacks}
            className="border-mainBlue text-mainBlue rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-blue-50"
          >
            피드백 보기
          </Button>
        </section>
      </div>
    </div>
  );
};
