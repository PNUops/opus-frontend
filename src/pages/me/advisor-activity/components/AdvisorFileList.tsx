import { Download, FileText, X } from 'lucide-react';

import type { AdvisorSubmissionFile } from '../types';
import { formatFileSize } from '../utils/format';
import { Button } from '@components/ui/button';

interface AdvisorFileListProps {
  files: AdvisorSubmissionFile[];
  onDownload: (file: AdvisorSubmissionFile) => void;
  onRemove?: (file: AdvisorSubmissionFile) => void;
}

export const AdvisorFileList = ({ files, onDownload, onRemove }: AdvisorFileListProps) => {
  if (files.length === 0) {
    return <span className="text-midGray text-xs">제출 파일 없음</span>;
  }

  return (
    <div className="flex min-w-0 flex-wrap gap-2">
      {files.map((file) => (
        <div
          key={`${file.source ?? 'file'}-${file.submissionId ?? 'none'}-${file.fileId}-${file.fileName}`}
          className="border-lightGray bg-whiteGray hover:border-mainBlue/60 flex max-w-full min-w-0 items-center rounded-md border transition-colors hover:bg-blue-50"
        >
          <Button
            variant="unstyled"
            disabled={file.source === 'feedback'}
            onClick={() => onDownload(file)}
            title={file.fileName}
            aria-label={
              file.source === 'feedback'
                ? file.fileName
                : `${file.fileName} 다운로드 (${formatFileSize(file.fileSize)})`
            }
            className="flex min-h-11 min-w-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left"
          >
            <FileText size={16} aria-hidden className="text-midGray shrink-0" />
            <span className="min-w-0 flex-1 truncate text-xs leading-5 text-neutral-800">{file.fileName}</span>
            <span className="shrink-0 text-xs leading-5 whitespace-nowrap text-neutral-400 tabular-nums">
              {formatFileSize(file.fileSize)}
            </span>
            {file.source !== 'feedback' && <Download size={14} aria-hidden className="text-midGray shrink-0" />}
          </Button>
          {onRemove && (
            <Button
              variant="unstyled"
              onClick={() => onRemove(file)}
              aria-label={`${file.fileName} 첨부 제거`}
              className="hover:text-mainRed flex size-11 shrink-0 items-center justify-center rounded-r-md text-neutral-600"
            >
              <X size={14} />
            </Button>
          )}
        </div>
      ))}
    </div>
  );
};
