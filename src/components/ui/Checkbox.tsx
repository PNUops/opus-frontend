import { FaCheck } from 'react-icons/fa';
import { useId, type ReactNode } from 'react';
import { cn } from '@utils/classname';

interface CheckboxProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
  touchTarget?: boolean;
  children?: ReactNode;
  labelClassName?: string;
}

const Checkbox = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  touchTarget = false,
  children,
  labelClassName,
}: CheckboxProps) => {
  const id = useId();
  return (
    <div className="relative w-fit">
      <input
        id={id}
        aria-label={ariaLabel}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <label
        htmlFor={id}
        className={cn(
          'peer-focus-visible:outline-mainBlue flex items-center justify-center rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 hover:cursor-pointer',
          children
            ? 'min-h-11 items-start justify-start gap-2 py-2 text-sm leading-6'
            : touchTarget
              ? 'h-11 w-11 lg:h-5.5 lg:w-5.5'
              : 'h-5.5 w-5.5',
          'peer-disabled:cursor-not-allowed peer-disabled:text-neutral-500 peer-disabled:opacity-60',
          labelClassName,
        )}
      >
        <span
          className={cn(
            'border-mainBlue flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-sm border p-1',
            checked && 'bg-mainBlue',
          )}
        >
          {checked && <FaCheck fill="white" size={14} />}
        </span>
        {children && <span>{children}</span>}
      </label>
    </div>
  );
};

export default Checkbox;
