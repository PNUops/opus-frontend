import { FileText } from 'lucide-react';

import type { SubmissionFileResponseDto } from '@dto/submissionDto';

import { formatFileSize } from '../utils/format';
import { Button } from '@components/ui/button';

interface FileChipsProps {
  files: SubmissionFileResponseDto[];
  /** 첨부파일 클릭 시 다운로드 */
  onDownload?: (file: SubmissionFileResponseDto) => void;
}

export const FileChips = ({ files, onDownload }: FileChipsProps) => {
  if (files.length === 0) {
    return <span className="text-midGray text-sm">첨부된 파일이 없어요.</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {files.map((file) => (
        <Button
          variant="unstyled"
          key={file.fileId}
          disabled={!onDownload}
          title={onDownload ? file.fileName : '현재 역할에서는 파일 정보만 확인할 수 있어요.'}
          onClick={() => onDownload?.(file)}
          className="bg-whiteGray hover:bg-lightGray flex max-w-xs items-center gap-2 rounded-md px-3 py-2"
        >
          <FileText size={16} className="text-midGray shrink-0" />
          <span className="text-darkGray truncate text-sm">{file.fileName}</span>
          <span className="text-midGray shrink-0 text-xs">{formatFileSize(file.fileSize)}</span>
        </Button>
      ))}
    </div>
  );
};
