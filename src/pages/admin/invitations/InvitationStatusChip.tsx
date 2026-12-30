import { Chip, type ChipProps } from '@components/ui/chip';
import type { InvitationStatus } from '@dto/invitationDto';
import { statusLabels } from './invitationDisplay';

const styles: Record<InvitationStatus, Pick<ChipProps, 'variant' | 'className'>> = {
  PENDING: { variant: 'primary' },
  ACCEPTED: { className: 'bg-green-50 text-green-700' },
  EXPIRED: { className: 'bg-orange-50 text-orange-700' },
  CANCELED: { variant: 'muted' },
};

export const InvitationStatusChip = ({ status }: { status: InvitationStatus }) => (
  <Chip size="sm" shape="pill" {...styles[status]}>
    {statusLabels[status]}
  </Chip>
);
