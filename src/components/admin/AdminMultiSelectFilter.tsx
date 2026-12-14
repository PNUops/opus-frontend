import { ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import useDebouncedInput from '@hooks/useDebouncedInput';
import { Button } from '@components/ui/button';
import { cn } from '@utils/classname';

interface AdminMultiSelectFilterProps<T extends string> {
  label: string;
  values: readonly T[];
  options: readonly { label: string; value: T }[];
  onChange: (values: T[]) => void;
}

export const AdminMultiSelectFilter = <T extends string>({
  label,
  values,
  options,
  onChange,
}: AdminMultiSelectFilterProps<T>) => {
  const [selectedValues, setSelectedValues] = useDebouncedInput<readonly T[]>(values, (nextValues) =>
    onChange([...nextValues]),
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="unstyled"
          type="button"
          className={cn(
            'group border-lightGray hover:border-mainBlue/40 flex min-h-11 items-center gap-3 rounded-md border bg-white px-3 py-2.5 text-sm text-neutral-900',
            'data-[state=open]:border-mainBlue [--button-accent:var(--color-mainBlue)] data-[state=open]:bg-blue-50/40',
            'data-[state=open]:not-focus-visible:ring-mainBlue/20 data-[state=open]:not-focus-visible:ring-2',
          )}
        >
          <span>{label}</span>
          <span className="text-mainBlue group-data-[state=open]:bg-mainBlue min-w-6 rounded-2xl bg-blue-50 p-1 text-center text-xs font-medium tabular-nums transition-colors duration-300 ease-in-out group-data-[state=open]:text-white motion-reduce:transition-none">
            {selectedValues.length === 0 ? '전체' : `${selectedValues.length}`}
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className="transition-transform duration-300 ease-in-out group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={16}
        className="w-60 max-w-[calc(100vw-2rem)] p-3 duration-300 ease-in-out motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none"
      >
        <fieldset>
          <legend className="sr-only">{label}</legend>
          <div className="mb-2 flex items-center gap-1 px-2 text-sm">
            <Button
              variant="unstyled"
              type="button"
              aria-label={`${label} 전체 선택`}
              disabled={options.every((option) => selectedValues.includes(option.value))}
              onClick={() => setSelectedValues(options.map((option) => option.value))}
              className="text-mainBlue min-h-11 rounded-sm px-1 hover:underline disabled:text-neutral-400 disabled:no-underline"
            >
              전체
            </Button>
            <span aria-hidden="true" className="text-neutral-400">
              ·
            </span>
            <Button
              variant="unstyled"
              type="button"
              aria-label={`${label} 선택 초기화`}
              disabled={selectedValues.length === 0}
              onClick={() => setSelectedValues([])}
              className="text-mainBlue min-h-11 rounded-sm px-1 hover:underline disabled:text-neutral-400 disabled:no-underline"
            >
              초기화
            </Button>
          </div>
          <div className="flex flex-col gap-1">
            {options.map((option) => (
              <label
                key={option.value}
                className="hover:bg-whiteGray has-checked:text-mainBlue flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 text-sm transition-colors duration-300 ease-in-out has-checked:bg-blue-50 motion-reduce:transition-none"
              >
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={(event) =>
                    setSelectedValues(
                      event.target.checked
                        ? [...selectedValues, option.value]
                        : selectedValues.filter((value) => value !== option.value),
                    )
                  }
                  className="accent-mainBlue focus-visible:outline-mainBlue size-5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      </PopoverContent>
    </Popover>
  );
};
