import { Chip } from '@components/ui/chip';
import type { MemberRole } from '@dto/admin/memberDto';
import { ACCOUNT_ROLE_LABEL } from '../accountManage';

export const AccountRoles = ({
  roles,
  appearance = 'chip',
}: {
  roles: readonly MemberRole[];
  appearance?: 'chip' | 'badge';
}) => (
  <span className="flex flex-wrap gap-1.5">
    {roles.length
      ? roles.map((role) => (
          <Chip
            key={role}
            variant={role === 'ROLE_관리자' ? 'primary' : appearance === 'badge' ? 'muted' : 'default'}
            size={appearance === 'badge' ? 'sm' : 'default'}
            shape={appearance === 'badge' ? 'pill' : 'default'}
          >
            {ACCOUNT_ROLE_LABEL[role] ?? role}
          </Chip>
        ))
      : '—'}
  </span>
);
