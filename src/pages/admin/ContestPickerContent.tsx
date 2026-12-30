import { useId, type ComponentProps, type ReactNode } from 'react';
import { useMediaQuery } from '@react-hookz/web';
import { BottomSheetContent } from '@components/ui/bottom-sheet';
import { DialogClose, DialogContent, DialogTitle } from '@components/ui/dialog';
import { AdminActionButton } from '@components/admin';

export function ContestPickerContent({
  title,
  description,
  search,
  children,
  pending,
  onCloseAutoFocus,
}: {
  title: string;
  description: string;
  search?: ReactNode;
  children: ReactNode;
  pending?: boolean;
  onCloseAutoFocus?: ComponentProps<typeof DialogContent>['onCloseAutoFocus'];
}) {
  const mobile = useMediaQuery('(max-width: 639px)');
  const descriptionId = useId();
  const toolbar = (
    <div className="space-y-3">
      <p id={descriptionId} className="text-sm leading-6 text-neutral-600">
        {description}
      </p>
      {search}
    </div>
  );
  const footer = (
    <div className="flex w-full justify-end">
      <DialogClose asChild>
        <AdminActionButton variant="outline" disabled={pending}>
          취소
        </AdminActionButton>
      </DialogClose>
    </div>
  );
  return mobile ? (
    <BottomSheetContent
      title={title}
      toolbar={toolbar}
      footer={footer}
      closeDisabled={pending}
      aria-describedby={descriptionId}
      onCloseAutoFocus={onCloseAutoFocus}
      className={search ? 'h-[min(32rem,calc(100dvh-16px))]' : undefined}
    >
      {children}
    </BottomSheetContent>
  ) : (
    <DialogContent
      appearance="admin"
      className="flex w-[480px] flex-col"
      closeDisabled={pending}
      aria-describedby={descriptionId}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <DialogTitle>{title}</DialogTitle>
      {toolbar}
      <div className={`max-h-72 min-h-0 overflow-y-auto overscroll-contain ${search ? 'h-72' : ''}`}>{children}</div>
      {footer}
    </DialogContent>
  );
}
