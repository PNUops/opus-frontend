import type { ComponentProps } from 'react';
import { cn } from '@utils/classname';

const TextArea = ({
  className,
  appearance = 'default',
  ...props
}: ComponentProps<'textarea'> & {
  appearance?: 'default' | 'admin';
}) => (
  <textarea
    className={cn(
      appearance === 'admin'
        ? 'border-lightGray hover:border-mainBlue/40 focus:border-mainBlue focus:outline-mainBlue disabled:bg-whiteGray aria-invalid:border-destructive min-h-11 w-full min-w-0 rounded-md border bg-white px-3 py-2 text-base leading-6 text-neutral-900 shadow-none transition-[border-color,box-shadow] duration-300 ease-in-out placeholder:text-neutral-500 focus:ring-0 focus:outline-2 focus:outline-offset-1 disabled:cursor-not-allowed disabled:text-neutral-500 disabled:opacity-100 motion-reduce:transition-none sm:text-sm'
        : 'border-lightGray focus:outline-mainGreen w-full rounded-lg border p-3 text-lg focus:outline-2',
      appearance === 'admin' && 'resize-y',
      className,
    )}
    {...props}
  />
);
export default TextArea;
