import { FaCheck, FaMinus } from 'react-icons/fa';
import type { ReactNode } from 'react';
import { cn } from '@utils/classname';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  indeterminate?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
  children?: ReactNode;
  className?: string;
}

const Checkbox = ({
  checked,
  onChange,
  indeterminate = false,
  disabled = false,
  'aria-label': ariaLabel,
  children,
  className,
}: CheckboxProps) => {
  const marked = checked || indeterminate;
  const Indicator = indeterminate ? FaMinus : FaCheck;
  return (
    <label
      className={cn(
        'group/checkbox has-focus-visible:outline-mainBlue flex w-fit max-w-full cursor-pointer items-center justify-center rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-disabled:cursor-not-allowed has-disabled:opacity-60',
        children != null ? 'min-h-11 justify-start gap-2 py-2 text-sm leading-6' : 'size-11 lg:size-5.5',
        className,
      )}
    >
      <span className="relative flex size-5.5 shrink-0 items-center justify-center">
        <input
          aria-label={ariaLabel}
          type="checkbox"
          ref={(input) => {
            if (input) input.indeterminate = indeterminate;
          }}
          checked={checked && !indeterminate}
          onChange={(event) => {
            // A native click clears the mixed state before the controlled value is updated.
            event.currentTarget.indeterminate = indeterminate;
            onChange(event.currentTarget.checked);
          }}
          disabled={disabled}
          className={cn(
            'size-full cursor-[inherit] appearance-none rounded-sm border outline-none disabled:border-neutral-400 motion-safe:transition-[background-color,border-color,filter] motion-safe:duration-150 forced-colors:appearance-auto',
            marked
              ? 'border-mainBlue bg-mainBlue group-hover/checkbox:enabled:brightness-90 disabled:bg-neutral-500'
              : 'bg-mainBlue/10 group-hover/checkbox:enabled:border-mainBlue group-hover/checkbox:enabled:bg-mainBlue/20 border-mainBlue/20 disabled:bg-neutral-100',
          )}
        />
        {marked && (
          <Indicator
            aria-hidden="true"
            className="pointer-events-none absolute text-white forced-colors:hidden"
            size={14}
          />
        )}
      </span>
      {children != null && <span>{children}</span>}
    </label>
  );
};

export default Checkbox;
