import { useState } from 'react';
import { changeAdminPermission } from '@apis/admin/member';
import { AdminActionButton } from '@components/admin/AdminActionButton';
import Input from '@components/Input';
import { useUserStore } from '@stores/useUserStore';
import { AccountDialog, type AccountDialogProps } from './AccountDialog';
import { useAccountAction } from '../hooks/useAccountAction';
import { canRevokeAdmin, getAccountRestriction, getBaseRoles } from '../accountManage';
import { AccountMemberSummary } from './AccountMemberSummary';
import { AccountRoles } from './AccountRoles';
import { AccountNotice } from './AccountNotice';

export const AdminPermissionDialog = ({ member, onClose, refreshMember }: AccountDialogProps) => {
  const userId = useUserStore((state) => state.user?.id);
  const [confirmation, setConfirmation] = useState('');
  const [stale, setStale] = useState(false);
  const granting = !member.roles.includes('ROLE_관리자');
  const confirmText = granting ? '권한 부여' : '권한 해제';
  const confirmed = confirmation.trim() === confirmText;
  const restriction =
    getAccountRestriction(member, userId) ??
    (!granting && !canRevokeAdmin(member) ? '기본 역할을 먼저 부여해야 관리자 권한을 해제할 수 있습니다.' : null);
  const action = useAccountAction(onClose, async () => {
    setConfirmation('');
    setStale(true);
    await refreshMember();
  });
  const label = granting ? '관리자 권한 부여' : '관리자 권한 해제';
  return (
    <AccountDialog
      member={member}
      title={label}
      summary={
        <AccountMemberSummary member={member}>
          <div className="space-y-2">
            <p className="text-xs text-neutral-500">현재 역할</p>
            <AccountRoles roles={getBaseRoles(member)} appearance="badge" />
          </div>
          <div className="space-y-2">
            <p className="text-mainBlue text-xs">{granting ? '추가 권한' : '해제할 권한'}</p>
            <AccountRoles roles={['ROLE_관리자']} appearance="badge" />
          </div>
        </AccountMemberSummary>
      }
      pending={action.pending}
      error={action.error}
      onClose={onClose}
      footer={
        <AdminActionButton
          variant={granting ? 'default' : 'destructive'}
          disabled={!confirmed || !!restriction || stale || action.pending || action.unavailable}
          onClick={() =>
            void action.run(async () => {
              if (!confirmed || restriction || stale) return false;
              await changeAdminPermission(member.memberId, granting);
              return true;
            })
          }
        >
          {action.pending ? '처리 중…' : confirmText}
        </AdminActionButton>
      }
    >
      <div className="space-y-3 text-sm leading-6">
        <p className="font-medium">
          {granting
            ? '이 회원에게 서비스 전체 회원·대회·콘텐츠를 관리할 권한을 부여합니다.'
            : '이 회원의 서비스 관리자 권한을 해제합니다.'}{' '}
          기본 역할은 유지됩니다.
        </p>
        <p>관리자 권한으로 다음 작업을 할 수 있습니다.</p>
        <ul className="list-disc pl-5">
          <li>회원 계정 및 역할 관리</li>
          <li>대회 및 프로젝트 관리</li>
          <li>제출물 및 평가 운영 관리</li>
          <li>공지사항 및 배너 관리</li>
        </ul>
        <AccountNotice muted>
          서버 권한은 변경 직후 적용될 수 있습니다. 기존 로그인 토큰의 역할 표시는 다시 로그인하기 전까지 남을 수
          있습니다.
        </AccountNotice>
        {restriction && (
          <p role="alert" className="text-mainRed">
            {restriction}
          </p>
        )}
        {stale && (
          <p role="alert" className="text-mainRed">
            최신 목록을 조회했습니다. 창을 닫고 대상의 권한을 다시 확인해 주세요.
          </p>
        )}
        <div className="space-y-2">
          <label htmlFor="admin-permission-confirmation" className="font-medium">
            확인 문구
          </label>
          <p id="admin-permission-confirmation-help" className="text-neutral-600">
            대상 회원과 내용을 확인한 후 <strong className="text-neutral-900">{confirmText}</strong>를 입력해 주세요.
          </p>
          <Input
            id="admin-permission-confirmation"
            appearance="admin"
            placeholder={confirmText}
            aria-describedby="admin-permission-confirmation-help"
            value={confirmation}
            autoComplete="off"
            spellCheck={false}
            disabled={action.pending || stale || action.unavailable || !!restriction}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </div>
      </div>
    </AccountDialog>
  );
};
