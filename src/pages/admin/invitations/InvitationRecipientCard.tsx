import { Trophy } from 'lucide-react';
import Avatar from '@components/Avatar';
import { AdminCard } from '@components/admin';
import type { InvitationRow, InvitationStatus } from '@dto/invitationDto';
import { InvitationStatusChip } from './InvitationStatusChip';

type Recipient = Pick<InvitationRow, 'name' | 'email' | 'contestName'>;

export const InvitationRecipientCard = ({ recipient, status }: { recipient: Recipient; status: InvitationStatus }) => (
  <AdminCard role="group" aria-label="초대 대상 정보" className="overflow-hidden">
    <div className="flex items-start gap-3 p-4">
      <span aria-hidden="true" className="shrink-0">
        <Avatar name={recipient.name} size={40} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <strong className="text-base font-semibold [overflow-wrap:anywhere]">{recipient.name}</strong>
          <InvitationStatusChip status={status} />
        </div>
        <p className="mt-1 text-sm break-all text-neutral-600">{recipient.email}</p>
      </div>
    </div>
    <dl className="bg-whiteGray flex items-baseline gap-3 px-4 py-3 text-sm">
      <dt className="flex shrink-0 items-center gap-1.5 text-neutral-600">
        <Trophy size={15} aria-hidden />
        대상 대회
      </dt>
      <dd className="min-w-0 font-medium [overflow-wrap:anywhere] break-keep">{recipient.contestName}</dd>
    </dl>
  </AdminCard>
);
