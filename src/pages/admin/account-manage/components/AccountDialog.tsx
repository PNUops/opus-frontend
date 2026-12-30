import { useMediaQuery } from '@react-hookz/web';
import { BottomSheetContent } from '@components/ui/bottom-sheet';
import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@components/ui/dialog';
import { useEffect, useRef, useState } from 'react';
import { AdminActionButton } from '@components/admin/AdminActionButton';
import { AdminFormError } from '@components/admin/AdminFormError';
import type { MemberDto } from '@dto/admin/memberDto';
import { AccountMemberSummary } from './AccountMemberSummary';

export interface AccountDialogProps {
  member: MemberDto;
  onClose: () => void;
  refreshMember: () => Promise<MemberDto | undefined>;
}

// Radix may reattach the ref to the same node. Measure only once per mounted dialog.
const keepOpeningHeight = (dialog: HTMLDivElement | null) => {
  if (!dialog || dialog.style.height) return;
  dialog.style.height = getComputedStyle(dialog).height;
};

export const AccountDialog = ({
  member,
  title,
  pending = false,
  hasUnsavedChanges,
  error,
  onClose,
  children,
  footer,
  cancelLabel,
  onCancel,
  description,
  summary,
  mobileHistorySheet = false,
}: {
  member: MemberDto;
  title: string;
  pending?: boolean;
  hasUnsavedChanges?: boolean;
  error?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  cancelLabel?: string;
  onCancel?: () => void;
  description?: string;
  summary?: ReactNode;
  mobileHistorySheet?: boolean;
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, [title]);
  const mobile = useMediaQuery('(max-width: 639px)');
  const [closing, setClosing] = useState(false);
  const restoreFocus = (event: Event) => {
    event.preventDefault();
    if (closing) onClose();
    const trigger = document.getElementById(`account-action-${member.memberId}`)?.querySelector('button');
    (trigger ?? document.getElementById('account-page-focus'))?.focus();
  };
  const body = (
    <div className="flex min-w-0 flex-col gap-6">
      {description && <p className="text-sm leading-6 text-neutral-500">{description}</p>}
      {summary === undefined ? <AccountMemberSummary member={member} /> : summary}
      {children}
    </div>
  );
  return (
    <Dialog
      open={!closing}
      onOpenChange={(open) => {
        if (open || pending) return;
        if (mobileHistorySheet && mobile) setClosing(true);
        else onClose();
      }}
    >
      {mobileHistorySheet && mobile ? (
        <BottomSheetContent title={title} aria-describedby={undefined} onCloseAutoFocus={restoreFocus}>
          {body}
        </BottomSheetContent>
      ) : (
        <DialogContent
          ref={keepOpeningHeight}
          appearance="admin"
          closeDisabled={pending}
          hasUnsavedChanges={hasUnsavedChanges}
          discardAction={footer && !onCancel && !cancelLabel ? 'cancel' : 'close'}
          className="w-[490px]"
          sections={{
            header: (
              <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
                {title}
              </DialogTitle>
            ),
            footer: (
              <div>
                <AdminFormError message={error} />
                <div className="flex flex-wrap justify-end gap-2 [&>button]:min-w-24">
                  <AdminActionButton variant="outline" disabled={pending} onClick={onCancel ?? onClose}>
                    {cancelLabel ?? (footer ? '취소' : '닫기')}
                  </AdminActionButton>
                  {footer}
                </div>
              </div>
            ),
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            titleRef.current?.focus();
          }}
          onCloseAutoFocus={restoreFocus}
        >
          {body}
        </DialogContent>
      )}
    </Dialog>
  );
};
