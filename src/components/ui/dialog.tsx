import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { RxCross2 } from 'react-icons/rx';

import { cn } from '@components/lib/utils';
import { Button } from '@components/ui/button';
import { useToastStore } from '@stores/useToastStore';

const UnsavedHint = ({ cancel = false }: { cancel?: boolean }) => (
  <>
    아직 저장하지 않았어요. 저장하지 않고 나가려면 {cancel ? '하단' : '오른쪽 위'}{' '}
    <span className="border-lightGray bg-whiteGray inline-flex items-center gap-1 rounded border px-1.5 align-middle text-xs font-medium">
      {!cancel && <RxCross2 size={14} aria-hidden />}
      {cancel ? '취소' : '닫기'}
    </span>{' '}
    버튼을 눌러 주세요.
  </>
);

const unsavedHints = { cancel: <UnsavedHint cancel />, close: <UnsavedHint /> };

interface DialogSectionsProps {
  header: React.ReactNode;
  footer?: React.ReactNode;
  closeButton: React.ReactNode;
  children: React.ReactNode;
}

function DialogSections({ header, footer, closeButton, children }: DialogSectionsProps) {
  const [scrolled, setScrolled] = React.useState(false);
  return (
    <>
      <div
        data-slot="dialog-header"
        className={cn(
          'bg-background after:from-background relative z-10 flex shrink-0 items-center gap-3 py-2 pr-2 pl-4 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:to-transparent motion-safe:after:transition-opacity sm:pr-3 sm:pl-6',
          scrolled ? 'after:opacity-100' : 'after:opacity-0',
        )}
      >
        <div className="min-w-0 flex-1 break-words">{header}</div>
        {closeButton}
      </div>
      <div
        data-slot="dialog-body"
        role="region"
        aria-label="본문"
        tabIndex={0}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
        className="focus-visible:outline-mainBlue mr-2 min-h-0 grow scroll-pt-4 overflow-y-auto overscroll-contain py-4 pr-2 pl-4 [scrollbar-color:var(--color-neutral-400)_transparent] [scrollbar-width:thin] focus-visible:-outline-offset-2 sm:py-5 sm:pr-4 sm:pl-6"
      >
        {children}
      </div>
      {footer && <div className="shrink-0 px-4 py-3 sm:px-6">{footer}</div>}
    </>
  );
}

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.DialogTrigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogContent({
  className,
  children,
  sections,
  closeDisabled = false,
  hasUnsavedChanges = false,
  discardAction = 'close',
  appearance = 'default',
  onEscapeKeyDown,
  onInteractOutside,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  closeDisabled?: boolean;
  hasUnsavedChanges?: boolean;
  discardAction?: keyof typeof unsavedHints;
  appearance?: 'default' | 'admin';
  sections?: { header: React.ReactNode; footer?: React.ReactNode };
}) {
  const closeButton = (
    <DialogPrimitive.Close asChild disabled={closeDisabled}>
      <Button
        variant="unstyled"
        disabled={closeDisabled}
        className={cn(
          'data-[state=open]:bg-accent data-[state=open]:text-muted-foreground rounded-sm opacity-70 transition-[opacity,background-color,box-shadow] hover:opacity-100 disabled:pointer-events-none',
          sections ? 'flex size-11 shrink-0 items-center justify-center' : 'absolute top-2 right-2',
          appearance === 'admin' &&
            'hover:bg-whiteGray flex size-11 items-center justify-center rounded-md text-neutral-600 opacity-100',
        )}
      >
        <RxCross2 size={20} />
        <span className="sr-only">{appearance === 'admin' ? '닫기' : 'Close'}</span>
      </Button>
    </DialogPrimitive.Close>
  );
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/30"
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event);
          if (appearance === 'admin' && closeDisabled) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          onInteractOutside?.(event);
          if (appearance === 'admin' && closeDisabled) event.preventDefault();
          if (event.defaultPrevented || !hasUnsavedChanges || event.detail.originalEvent.type !== 'pointerdown') return;
          event.preventDefault();
          if (closeDisabled) return;
          const { toasts, addToast } = useToastStore.getState();
          const unsavedHint = unsavedHints[discardAction];
          if (!toasts.some((toast) => toast.message === unsavedHint)) addToast(unsavedHint);
        }}
        className={cn(
          'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-1/2 left-1/2 z-50 grid w-fit -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 border p-7 pt-9 pr-9 shadow-lg duration-200 sm:rounded-lg',
          className,
          appearance === 'admin' &&
            'max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] items-stretch gap-6 overflow-y-auto rounded-lg p-6 text-neutral-900 [&_[data-slot=dialog-title]]:text-left [&_[data-slot=dialog-title]]:text-xl [&_[data-slot=dialog-title]]:leading-7 [&_[data-slot=dialog-title]]:font-semibold',
          appearance === 'admin' && !sections && '[&_[data-slot=dialog-title]]:pr-8',
          sections &&
            'flex max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] flex-col items-stretch gap-0 overflow-clip rounded-lg p-0',
        )}
        {...props}
      >
        {sections ? (
          <DialogSections {...sections} closeButton={closeButton}>
            {children}
          </DialogSections>
        ) : (
          <>
            {children}
            {closeButton}
          </>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title data-slot="dialog-title" asChild>
      <h3 className={cn('text-center text-lg font-semibold text-gray-800', className)} {...props} />
    </DialogPrimitive.Title>
  );
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogClose };
