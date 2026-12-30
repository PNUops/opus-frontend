import { Chip } from '@components/ui/chip';
import { cn } from '@utils/classname';
import type { BaseMemberRole, MemberRole } from '@dto/admin/memberDto';
import { ACCOUNT_ROLE_LABEL, BASE_ROLE_OPTIONS } from '../accountManage';

export const AccountRoles = ({
  roles,
  appearance = 'chip',
  selectedRoles,
}: {
  roles: readonly MemberRole[];
  appearance?: 'chip' | 'badge';
  selectedRoles?: readonly BaseMemberRole[];
}) => {
  const chips = selectedRoles
    ? [...roles, ...BASE_ROLE_OPTIONS.map(({ value }) => value).filter((role) => !roles.includes(role))]
    : roles;
  return (
    <span className="flex flex-wrap gap-1.5">
      {chips.map((role) => {
        const original = roles.includes(role);
        const selected = role === 'ROLE_관리자' || !selectedRoles || selectedRoles.includes(role);
        const hidden = !original && !selected;
        const status =
          !selectedRoles || hidden ? undefined : !original ? '추가 예정' : !selected ? '해제 예정' : '유지';
        return (
          <Chip
            key={role}
            aria-hidden={hidden || undefined}
            title={status}
            variant={selectedRoles || role === 'ROLE_관리자' ? 'primary' : appearance === 'badge' ? 'muted' : 'default'}
            size={appearance === 'badge' ? 'sm' : 'default'}
            shape={appearance === 'badge' ? 'pill' : 'default'}
            className={cn(
              selectedRoles &&
                'motion-safe:transition-[background-color,color,opacity,display] motion-safe:transition-discrete motion-safe:duration-200 motion-safe:ease-out',
              !original && 'gap-1 bg-emerald-100 text-emerald-800 motion-safe:starting:opacity-0',
              status === '해제 예정' && 'bg-rose-100 text-rose-800 line-through',
              hidden && 'hidden opacity-0',
            )}
          >
            {!original && <span aria-hidden="true">+</span>}
            {ACCOUNT_ROLE_LABEL[role] ?? role}
            {status && <span className="sr-only"> {status}</span>}
          </Chip>
        );
      })}
      {!roles.length && !selectedRoles?.length && <span className="text-xs text-neutral-500">역할 없음</span>}
    </span>
  );
};
