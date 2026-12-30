import { useState } from 'react';
import { changeMemberRoles, getRoleChangeBlockers } from '@apis/admin/member';
import type { BaseMemberRole, RoleChangeBlockersDto } from '@dto/admin/memberDto';
import { AdminActionButton } from '@components/admin/AdminActionButton';
import Checkbox from '@components/ui/checkbox';
import { useUserStore } from '@stores/useUserStore';
import { AccountDialog, type AccountDialogProps } from './AccountDialog';
import { AccountRoles } from './AccountRoles';
import { AssignmentReleaseDialog } from './AssignmentReleaseDialog';
import { AccountMemberSummary } from './AccountMemberSummary';
import { AccountNotice } from './AccountNotice';
import { useAccountAction } from '../hooks/useAccountAction';
import {
  BASE_ROLE_OPTIONS,
  blockerSignature,
  getAccountRestriction,
  getBaseRoles,
  hasBlockers,
  sameRoles,
} from '../accountManage';

export const RoleChangeDialog = ({ member: initialMember, onClose, refreshMember }: AccountDialogProps) => {
  const userId = useUserStore((state) => state.user?.id);
  const [member, setMember] = useState(initialMember);
  const [roles, setRoles] = useState<BaseMemberRole[]>(getBaseRoles(initialMember));
  const [blockers, setBlockers] = useState<RoleChangeBlockersDto | null>(null);
  const [consent, setConsent] = useState(false);
  const [step, setStep] = useState<'roles' | 'release'>('roles');
  const [missing, setMissing] = useState(false);
  const action = useAccountAction(onClose, async () => {
    setConsent(false);
    setBlockers(null);
    setStep('roles');
    const fresh = await refreshMember();
    if (!fresh) {
      setMissing(true);
      return;
    }
    setMember(fresh);
    if (roles.length && fresh.status === 'ACTIVE') {
      const latest = await getRoleChangeBlockers(fresh.memberId, roles);
      setBlockers(latest);
      if (hasBlockers(latest)) setStep('release');
    }
  });
  const restriction = getAccountRestriction(member, userId);
  const currentRoles = getBaseRoles(member);
  const hasChanges = !sameRoles(currentRoles, roles);
  const changed = roles.length > 0 && hasChanges;
  const requiresConsent = step === 'release' && blockers !== null && hasBlockers(blockers);
  const unavailable = action.unavailable || missing || !!restriction;
  const toggleRole = (role: BaseMemberRole, checked: boolean) => {
    setRoles(checked ? [...roles, role] : roles.filter((value) => value !== role));
    setBlockers(null);
    setConsent(false);
    action.setError('');
  };
  const backToRoles = () => {
    setStep('roles');
    setBlockers(null);
    setConsent(false);
    action.setError('');
  };
  const save = () =>
    action.run(async () => {
      if (!changed || unavailable || (requiresConsent && !consent)) return false;
      const latest = await getRoleChangeBlockers(member.memberId, roles);
      if (
        hasBlockers(latest) &&
        (!requiresConsent || !consent || !blockers || blockerSignature(latest) !== blockerSignature(blockers))
      ) {
        setBlockers(latest);
        setConsent(false);
        setStep('release');
        if (blockers) action.setError('배정이 변경되었습니다. 아래 최신 배정을 다시 확인해 주세요.');
        return false;
      }
      await changeMemberRoles(member.memberId, {
        currentRoles,
        roles,
        releaseAssignments: hasBlockers(latest) && consent,
      });
      return true;
    });
  if (step === 'release' && blockers) {
    return (
      <AssignmentReleaseDialog
        member={member}
        roles={roles}
        blockers={blockers}
        consent={consent}
        hasChanges={hasChanges}
        pending={action.pending}
        unavailable={unavailable || !changed}
        error={
          restriction ??
          (missing ? '최신 목록에서 회원을 확인할 수 없습니다. 창을 닫고 다시 검색해 주세요.' : action.error)
        }
        onConsentChange={setConsent}
        onConfirm={() => void save()}
        onBack={backToRoles}
        onClose={onClose}
      />
    );
  }
  return (
    <AccountDialog
      member={member}
      title="OPUS 역할 변경"
      hasUnsavedChanges={hasChanges}
      description="서비스 전역 역할을 변경합니다."
      summary={
        <AccountMemberSummary member={member}>
          <div role="status" aria-atomic="true" className="min-w-0 space-y-2">
            <p className="grid text-xs text-neutral-500 [&>span]:col-start-1 [&>span]:row-start-1 [&>span]:aria-hidden:opacity-0 motion-safe:[&>span]:transition-opacity motion-safe:[&>span]:duration-200 motion-safe:[&>span]:ease-out">
              <span aria-hidden={hasChanges}>현재 역할</span>
              <span aria-hidden={!hasChanges}>변경 예정</span>
            </p>
            <AccountRoles roles={member.roles} selectedRoles={roles} appearance="badge" />
          </div>
        </AccountMemberSummary>
      }
      pending={action.pending}
      error={action.error}
      onClose={onClose}
      footer={
        <AdminActionButton onClick={() => void save()} disabled={unavailable || !changed} loading={action.pending}>
          역할 변경
        </AdminActionButton>
      }
    >
      <fieldset disabled={action.pending || unavailable} className="min-w-0">
        <legend className="mb-3 text-sm font-medium">변경할 OPUS 역할 (복수 선택 · 필수)</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(6.25rem,1fr))] gap-2">
          {BASE_ROLE_OPTIONS.map(({ value, label }) => (
            <Checkbox key={value} checked={roles.includes(value)} onChange={(checked) => toggleRole(value, checked)}>
              {label}
            </Checkbox>
          ))}
        </div>
      </fieldset>
      <AccountNotice muted>역할은 1개 이상 선택해야 하며, 관리자 권한은 별도로 부여됩니다.</AccountNotice>
      <AccountNotice>
        제거할 역할에 진행 중 대회의 팀 소속 또는 담당 배정이 있으면 배정 해제 확인 후 변경합니다.
      </AccountNotice>
      {restriction && (
        <p role="alert" className="text-mainRed text-sm">
          {restriction}
        </p>
      )}
      {missing && (
        <p role="alert" className="text-mainRed text-sm">
          최신 목록에서 회원을 확인할 수 없습니다. 창을 닫고 다시 검색해 주세요.
        </p>
      )}
    </AccountDialog>
  );
};
