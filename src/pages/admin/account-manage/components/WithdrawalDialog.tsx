import { useState } from 'react';
import { deleteMember } from '@apis/admin/member';
import type { WithdrawalReason } from '@dto/admin/memberDto';
import { AdminActionButton } from '@components/admin/AdminActionButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import TextArea from '@components/TextArea';
import { useUserStore } from '@stores/useUserStore';
import { AccountDialog, type AccountDialogProps } from './AccountDialog';
import { useAccountAction } from '../hooks/useAccountAction';
import { getAccountRestriction, isValidWithdrawal, WITHDRAWAL_REASON_LABEL } from '../accountManage';
import { AccountMemberSummary } from './AccountMemberSummary';
import { AccountNotice } from './AccountNotice';

const options: { value: WithdrawalReason; label: string }[] = [
  ...Object.entries(WITHDRAWAL_REASON_LABEL).map(([value, label]) => ({ value: value as WithdrawalReason, label })),
];
export const WithdrawalDialog = ({ member, onClose, refreshMember }: AccountDialogProps) => {
  const userId = useUserStore((state) => state.user?.id);
  const [reason, setReason] = useState<WithdrawalReason | ''>('');
  const [detail, setDetail] = useState('');
  const [stale, setStale] = useState(false);
  const restriction = getAccountRestriction(member, userId);
  const action = useAccountAction(onClose, async () => {
    setStale(true);
    await refreshMember();
  });
  const valid = isValidWithdrawal(reason, detail) && !restriction && !stale;
  return (
    <AccountDialog
      member={member}
      title="회원 탈퇴"
      description="회원의 이용을 중지합니다. 기존 프로젝트·평가·지도 기록은 유지됩니다."
      summary={<AccountMemberSummary member={member} showStudentId />}
      pending={action.pending}
      error={action.error}
      onClose={onClose}
      footer={
        <AdminActionButton
          variant="destructive"
          disabled={!valid || action.pending || action.unavailable}
          onClick={() =>
            void action.run(async () => {
              if (!valid || !reason) return false;
              await deleteMember(member.memberId, { reason, detail: detail.trim() || undefined });
              return true;
            })
          }
        >
          {action.pending ? '처리 중…' : '탈퇴 처리'}
        </AdminActionButton>
      }
    >
      {(restriction || stale) && (
        <div className="space-y-3 text-sm leading-6">
          {restriction && (
            <p role="alert" className="text-mainRed">
              {restriction}
            </p>
          )}
          {stale && (
            <p role="alert" className="text-mainRed">
              최신 목록을 조회했습니다. 창을 닫고 회원 상태를 다시 확인해 주세요.
            </p>
          )}
        </div>
      )}
      <fieldset disabled={action.pending || action.unavailable || stale} className="min-w-0 space-y-4">
        <legend className="sr-only">탈퇴 사유</legend>
        <div className="space-y-2">
          <label htmlFor="withdrawal-reason" className="text-sm font-medium">
            탈퇴 사유 (필수)
          </label>
          <Select
            value={reason}
            disabled={action.pending || action.unavailable || stale}
            onValueChange={(next) => {
              setReason(next as WithdrawalReason);
            }}
          >
            <SelectTrigger id="withdrawal-reason">
              <SelectValue placeholder="탈퇴 사유 선택" />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value} className="min-h-11">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label htmlFor="withdrawal-detail" className="text-sm font-medium">
            상세 메모 {reason === 'ETC' ? '(필수)' : '(선택)'}
          </label>
          <TextArea
            appearance="admin"
            className="focus:border-mainBlue/40 focus:outline-none"
            id="withdrawal-detail"
            rows={3}
            maxLength={500}
            required={reason === 'ETC'}
            placeholder="운영 기록에만 보관됩니다."
            value={detail}
            onChange={(event) => {
              setDetail(event.target.value);
            }}
            aria-describedby="withdrawal-detail-limit"
          />
          <p id="withdrawal-detail-limit" className="text-right text-xs text-neutral-500">
            {detail.length}/500자
          </p>
        </div>
      </fieldset>
      <AccountNotice>
        <p className="text-mainBlue font-medium">탈퇴 후 로그인과 신규 서비스 접근이 제한됩니다.</p>
        <p className="text-xs">
          진행 중 배정의 영향은 이 화면에서 조회할 수 없습니다. 필요한 배정 확인은 해당 대회에서 진행해 주세요.
        </p>
      </AccountNotice>
    </AccountDialog>
  );
};
