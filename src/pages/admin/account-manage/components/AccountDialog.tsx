import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@components/ui/dialog';
import { useEffect, useRef } from 'react';
import { AdminActionButton } from '@components/admin/AdminActionButton';
import { AdminFormError } from '@components/admin/AdminFormError';
import type { MemberDto } from '@dto/admin/memberDto';
import { AccountMemberSummary } from './AccountMemberSummary';

export interface AccountDialogProps {
  member: MemberDto;
  onClose: () => void;
  refreshMember: () => Promise<MemberDto | undefined>;
}
export const AccountDialog = ({
  member,
  title,
  pending = false,
  error,
  onClose,
  children,
  footer,
  cancelLabel,
  onCancel,
  description,
  summary,
}: {
  member: MemberDto;
  title: string;
  pending?: boolean;
  error?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  cancelLabel?: string;
  onCancel?: () => void;
  description?: string;
  summary?: ReactNode;
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, [title]);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent
        appearance="admin"
        closeDisabled={pending}
        className="w-[490px]"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const trigger = document.getElementById(`account-action-${member.memberId}`)?.querySelector('button');
          (trigger ?? document.getElementById('account-page-focus'))?.focus();
        }}
      >
        <div className="space-y-2">
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
            {title}
          </DialogTitle>
          {description && <p className="text-sm leading-6 text-neutral-500">{description}</p>}
        </div>
        {summary === undefined ? <AccountMemberSummary member={member} /> : summary}
        {children}
        <AdminFormError message={error} />
        <div className="mt-2 flex flex-wrap justify-end gap-2 [&>button]:min-w-24">
          <AdminActionButton variant="outline" disabled={pending} onClick={onCancel ?? onClose}>
            {cancelLabel ?? (footer ? '취소' : '닫기')}
          </AdminActionButton>
          {footer}
        </div>
      </DialogContent>
    </Dialog>
  );
};
