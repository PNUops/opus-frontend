import Checkbox from '@components/ui/Checkbox';
import type { BaseMemberRole, RoleChangeBlockersDto } from '@dto/admin/memberDto';
import { AccountRoles } from './AccountRoles';
import { ArrowRight } from 'lucide-react';

export const AssignmentReleaseConfirmation = ({
  blockers,
  roles,
  consent,
  disabled,
  onConsentChange,
  currentRoles,
  memberName,
}: {
  blockers: RoleChangeBlockersDto;
  roles: BaseMemberRole[];
  consent: boolean;
  disabled: boolean;
  onConsentChange: (checked: boolean) => void;
  currentRoles: BaseMemberRole[];
  memberName: string;
}) => (
  <section aria-label="역할 변경 차단 배정" className="space-y-4 text-sm leading-6">
    <p className="text-neutral-600">{memberName} 님의 역할 변경</p>
    <div className="flex flex-wrap items-center justify-center gap-4 py-3">
      <div aria-label="기존 역할">
        <AccountRoles roles={currentRoles} appearance="badge" />
      </div>
      <ArrowRight size={24} role="img" aria-label="변경 후" className="shrink-0 text-neutral-600" />
      <div aria-label="변경할 역할">
        <AccountRoles roles={roles} appearance="badge" />
      </div>
    </div>
    <ul className="border-lightGray divide-lightGray divide-y rounded-md border px-4">
      {blockers.teams.map((team) => (
        <li key={`team-${team.contestId}-${team.teamId}`} className="py-3">
          <strong className="font-medium">{team.contestName}</strong>
          <p>
            {team.teamName} · {team.isLeader ? '팀장' : '팀원'}
            {team.projectName ? ` · ${team.projectName}` : ''}
          </p>
        </li>
      ))}
      {blockers.staffAssignments.map((staff) => (
        <li key={`staff-${staff.contestMemberId}`} className="py-3">
          <strong className="font-medium">{staff.contestName}</strong>
          <p>
            담당 팀:{' '}
            {staff.teams.length
              ? staff.teams
                  .map((team) => `${team.teamName}${team.projectName ? ` (${team.projectName})` : ''}`)
                  .join(', ')
              : '담당 팀 없음'}
          </p>
        </li>
      ))}
    </ul>
    {blockers.teams.some((team) => team.isLeader) && (
      <p className="text-mainRed font-medium">팀장 배정을 해제하면 팀장이 없는 팀이 됩니다.</p>
    )}
    <p className="text-neutral-600">지난 대회의 배정·활동 기록은 해제 대상이 아닙니다.</p>
    <Checkbox checked={consent} disabled={disabled} onChange={onConsentChange}>
      위 배정의 해제와 영향을 확인했으며, 해제 후 역할 변경에 동의합니다.
    </Checkbox>
  </section>
);
