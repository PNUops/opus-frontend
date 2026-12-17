import type { ComponentProps } from 'react';
import { cn } from '@utils/classname';

const Skeleton = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    aria-hidden="true"
    className={cn('bg-lightGray animate-pulse rounded-md motion-reduce:animate-none', className)}
    {...props}
  />
);

export { Skeleton };
