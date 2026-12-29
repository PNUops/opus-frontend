import { useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@components/lib/utils';
import { Button } from './button';
import { SheetClose, SheetContent, SheetTitle } from './sheet';

interface BottomSheetContentProps extends Omit<ComponentPropsWithoutRef<typeof SheetContent>, 'side' | 'title'> {
  title: string;
  closeLabel?: string;
  closeDisabled?: boolean;
  toolbar?: ReactNode;
  footer?: ReactNode;
}

export const BottomSheetContent = ({
  title,
  closeLabel = '닫기',
  closeDisabled = false,
  toolbar,
  footer,
  children,
  className,
  onOpenAutoFocus,
  ...props
}: BottomSheetContentProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  return (
    <SheetContent
      {...props}
      side="bottom"
      className={cn(
        'max-h-[calc(100dvh-16px)] gap-0 overflow-hidden bg-white pb-[env(safe-area-inset-bottom)] motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none',
        className,
      )}
      onOpenAutoFocus={(event) => {
        onOpenAutoFocus?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        titleRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-3">
        <SheetTitle ref={titleRef} tabIndex={-1} className="min-w-0 break-words outline-none">
          {title}
        </SheetTitle>
        <SheetClose asChild>
          <Button
            variant="unstyled"
            aria-label={closeLabel}
            disabled={closeDisabled}
            className="hover:bg-whiteGray flex size-11 shrink-0 items-center justify-center rounded-md text-neutral-600"
          >
            <X size={20} aria-hidden />
          </Button>
        </SheetClose>
      </div>
      {toolbar && <div className="shrink-0 px-5 pb-2">{toolbar}</div>}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
      {footer && <div className="flex shrink-0 gap-3 px-5 py-4">{footer}</div>}
    </SheetContent>
  );
};
