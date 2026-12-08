import { cn } from '@components/lib/utils';
import { FILE_FORMAT_EXTENSION, FILE_FORMAT_OPTIONS } from '@constants/submission';
import type { SubmissionFileFormat } from '@dto/submissionDto';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { ChevronDown } from 'lucide-react';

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
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="파일 형식 선택"
            className="border-input focus-visible:outline-mainBlue flex min-h-11 w-full items-center justify-between gap-2 rounded-md border bg-white px-3 text-left text-sm focus-visible:outline-2"
          >
            <span className="flex flex-wrap gap-1">
              {value.length ? (
                value.map((format) => (
                  <span key={format} className="rounded bg-gray-50 px-2 py-1">
                    {format} {FILE_FORMAT_EXTENSION[format]}
                  </span>
                ))
              ) : (
                <span className="text-neutral-500">파일 형식을 선택해 주세요</span>
              )}
            </span>
            <ChevronDown size={16} className="shrink-0 text-neutral-600" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="pointer-events-auto z-[60] w-[var(--radix-popover-trigger-width)] p-2">
          <div className="grid max-h-60 grid-cols-2 gap-1 overflow-y-auto">
            {FILE_FORMAT_OPTIONS.map((format) => (
              <button
                key={format}
                type="button"
                aria-pressed={value.includes(format)}
                onClick={() => toggle(format)}
                className={cn(
                  'focus-visible:outline-mainBlue min-h-11 rounded px-3 text-left text-sm focus-visible:outline-2',
                  value.includes(format) ? 'text-mainBlue bg-blue-50' : 'hover:bg-gray-50',
                )}
              >
                {format} {FILE_FORMAT_EXTENSION[format]}
              </button>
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
          <button
            key={format}
            type="button"
            onClick={() => toggle(format)}
            aria-pressed={active}
            className={cn(
              'focus-visible:outline-mainBlue min-h-11 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
              active
                ? 'border-mainBlue text-mainBlue bg-blue-50'
                : 'border-input bg-white text-neutral-600 hover:bg-gray-50',
            )}
          >
            {FILE_FORMAT_EXTENSION[format]}
          </button>
        );
      })}
    </div>
  );
};
