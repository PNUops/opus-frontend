import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '@utils/classname';

type Props = ComponentProps<'input'> & { compact?: boolean };

function resolveColor(color: string) {
  if (color === 'mainGreen' || color === 'mainBlue') return `var(--color-${color})`;
  return color.startsWith('--') ? `var(${color})` : color;
}

const Input = ({ className, color = 'mainBlue', compact = false, style, ...props }: Props) => {
  return (
    <input
      style={{ ...style, '--input-accent': resolveColor(color) } as CSSProperties}
      className={cn(
        'border-lightGray w-full border hover:border-(color:--input-accent)/40 focus:border-(color:--input-accent)/60 focus:ring-1 focus:ring-(color:--input-accent)/20 focus:outline-none',
        'transition-[border-color,box-shadow] duration-300 ease-in-out motion-reduce:transition-none',
        'text-base placeholder:font-light placeholder:text-neutral-500 sm:text-sm',
        compact
          ? 'disabled:bg-whiteGray aria-invalid:border-destructive min-h-11 min-w-0 rounded-md bg-white px-3 py-2 leading-6 text-neutral-900 shadow-none disabled:cursor-not-allowed disabled:text-neutral-500 disabled:opacity-100'
          : 'rounded-lg p-3',
        className,
      )}
      {...props}
    />
  );
};

export default Input;
