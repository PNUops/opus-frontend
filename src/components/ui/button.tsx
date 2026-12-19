import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@components/lib/utils';
import { ButtonLoadingContent, type ButtonLoadingProps } from './ButtonLoading';

const buttonFocusClass =
  'transition-[background-color,border-color,box-shadow,color] duration-300 ease-in-out focus-visible:ring-[color:var(--button-accent,currentColor)]/40 focus-visible:ring-1 focus-visible:outline-none motion-reduce:transition-none';

export const buttonOutlineClass =
  'border-button-outline focus-visible:border-transparent hover:not-focus-visible:border-[color:var(--button-accent,currentColor)]/40';

const buttonVariants = cva(
  [
    buttonFocusClass,
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    'text-(length:--button-font-size)/5 [--button-font-size:var(--text-base)] sm:[--button-font-size:var(--text-sm)]',
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90 [--button-accent:var(--primary)]',
        destructive:
          'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 [--button-accent:var(--destructive)]',
        outline: [
          buttonOutlineClass,
          'border bg-background shadow-sm hover:bg-accent hover:text-accent-foreground dark:[--color-button-outline:var(--color-neutral-700)]',
        ],
        secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  Omit<VariantProps<typeof buttonVariants>, 'variant'> & {
    variant?: VariantProps<typeof buttonVariants>['variant'] | 'unstyled';
  } & (({ asChild?: false } & ButtonLoadingProps) | { asChild: true; loading?: never; loadingVariant?: never });

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, children, loading, loadingVariant, ...props }, ref) => {
    const classes = cn(variant === 'unstyled' ? buttonFocusClass : buttonVariants({ variant, size }), className);
    if (asChild) {
      return (
        <Slot className={classes} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }

    return (
      <button
        {...props}
        type={props.type ?? 'button'}
        className={classes}
        ref={ref}
        disabled={props.disabled || loading}
        aria-busy={loading || props['aria-busy']}
      >
        <ButtonLoadingContent
          loading={loading}
          loadingVariant={loadingVariant ?? (size === 'icon' ? 'spinner' : 'pulse')}
        >
          {children}
        </ButtonLoadingContent>
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
