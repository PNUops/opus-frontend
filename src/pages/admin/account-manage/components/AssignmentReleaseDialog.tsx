import { AdminActionButton } from '@components/admin/AdminActionButton';
import type { BaseMemberRole, MemberDto, RoleChangeBlockersDto } from '@dto/admin/memberDto';
import { AccountDialog } from './AccountDialog';
import { AssignmentReleaseConfirmation } from './AssignmentReleaseConfirmation';
import { getBaseRoles } from '../accountManage';

export const AssignmentReleaseDialog = ({
  member,
  roles,
  blockers,
  consent,
  hasChanges,
  pending,
  unavailable,
  error,
  onConsentChange,
  onConfirm,
  onBack,
  onClose,
}: {
  member: MemberDto;
  roles: BaseMemberRole[];
  blockers: RoleChangeBlockersDto;
  consent: boolean;
  hasChanges: boolean;
  pending: boolean;
  unavailable: boolean;
  error: string;
  onConsentChange: (checked: boolean) => void;
  onConfirm: () => void;
  onBack: () => void;
  onClose: () => void;
}) => (
  <AccountDialog
    member={member}
    title="배정 해제 확인"
    hasUnsavedChanges={hasChanges}
    description="변경할 역할로 유지할 수 없는 진행 중 대회의 배정입니다."
    summary={null}
    pending={pending}
    error={error}
    onClose={onClose}
    cancelLabel="이전"
    onCancel={onBack}
    footer={
      <AdminActionButton
        aria-label="배정 해제 후 역할 변경"
        disabled={unavailable || !consent}
        loading={pending}
        onClick={onConfirm}
      >
        해제 후 변경
      </AdminActionButton>
    }
  >
    <AssignmentReleaseConfirmation
      memberName={member.name}
      currentRoles={getBaseRoles(member)}
      roles={roles}
      blockers={blockers}
      consent={consent}
      disabled={pending || unavailable}
      onConsentChange={onConsentChange}
    />
  </AccountDialog>
);
