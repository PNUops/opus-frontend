import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@components/lib/utils';

const chipVariants = cva('inline-flex max-w-full min-w-0 items-center py-1 font-medium break-words whitespace-normal', {
  variants: {
    variant: {
      default: 'bg-whiteGray text-neutral-800',
      primary: 'bg-mainBlue/10 text-mainBlue',
      muted: 'bg-neutral-100 text-neutral-500',
    },
    size: {
      default: 'px-2 text-sm',
      sm: 'px-3 text-xs',
    },
    shape: {
      default: 'rounded-md',
      pill: 'rounded-full',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
    shape: 'default',
  },
});

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof chipVariants> {
  asChild?: boolean;
}

const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, variant, size, shape, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'span';

    return <Comp ref={ref} className={cn(chipVariants({ variant, size, shape }), className)} {...props} />;
  },
);
Chip.displayName = 'Chip';

export { Chip, chipVariants };
