import { SelectChevron } from '@components/ui/select';
import { cn } from '@components/lib/utils';
import { Button } from '@components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { FILE_FORMAT_EXTENSION, FILE_FORMAT_OPTIONS } from '@constants/submission';
import type { SubmissionFileFormat } from '@dto/submissionDto';
import { X } from 'lucide-react';

interface FileFormatSelectProps {
  value: SubmissionFileFormat[];
  onChange: (value: SubmissionFileFormat[]) => void;
  dropdown?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const FileFormatSelect = ({ value, onChange, dropdown = false, open, onOpenChange }: FileFormatSelectProps) => {
  const toggle = (format: SubmissionFileFormat) => {
    if (value.includes(format)) {
      onChange(value.filter((v) => v !== format));
    } else {
      onChange([...value, format]);
    }
  };

  if (dropdown) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <div className="border-input flex min-h-11 w-full items-center gap-2 rounded-md border bg-white px-3 text-sm">
          <div className="flex min-w-0 flex-wrap gap-1">
            {value.map((format) => (
              <span key={format} className="inline-flex items-center gap-1 rounded bg-gray-50 px-2 py-1">
                {format} {FILE_FORMAT_EXTENSION[format]}
                <button
                  type="button"
                  aria-label={`${format} 파일 형식 삭제`}
                  onClick={() => toggle(format)}
                  className="focus-visible:outline-mainBlue rounded p-1 hover:bg-gray-200 focus-visible:outline-2"
                >
                  <X size={14} aria-hidden />
                </button>
              </span>
            ))}
          </div>
          <PopoverTrigger asChild>
            <Button
              variant="unstyled"
              type="button"
              aria-label="파일 형식 선택"
              className="group/select flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 text-left text-sm [--button-accent:var(--color-mainBlue)]"
            >
              <span className="text-neutral-500">{value.length === 0 && '파일 형식을 선택해 주세요'}</span>
              <SelectChevron className="text-neutral-600" />
            </Button>
          </PopoverTrigger>
        </div>
        <PopoverContent align="start" className="pointer-events-auto z-[60] w-[var(--radix-popover-trigger-width)] p-2">
          <div className="grid max-h-60 grid-cols-2 gap-1 overflow-y-auto">
            {FILE_FORMAT_OPTIONS.map((format) => (
              <Button
                key={format}
                variant="unstyled"
                type="button"
                aria-pressed={value.includes(format)}
                onClick={() => toggle(format)}
                className={cn(
                  'min-h-11 rounded px-3 text-left text-sm [--button-accent:var(--color-mainBlue)]',
                  value.includes(format) ? 'text-mainBlue bg-blue-50' : 'hover:bg-gray-50',
                )}
              >
                {format} {FILE_FORMAT_EXTENSION[format]}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {FILE_FORMAT_OPTIONS.map((format) => {
        const active = value.includes(format);
        return (
          <Button
            variant="unstyled"
            key={format}
            type="button"
            onClick={() => toggle(format)}
            aria-pressed={active}
            className={cn(
              'min-h-11 rounded-md border px-3 py-2 text-sm font-medium',
              active
                ? 'border-mainBlue text-mainBlue bg-blue-50'
                : 'border-input bg-white text-neutral-600 hover:bg-gray-50',
            )}
          >
            {FILE_FORMAT_EXTENSION[format]}
          </Button>
        );
      })}
    </div>
  );
};
