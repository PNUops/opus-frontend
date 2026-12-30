import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Clock3, Copy, Info, Link2Off } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Label } from '@components/ui/label';
import { AdminFormError } from '@components/admin/AdminFormError';
import { Dialog, DialogContent, DialogTitle } from '@components/ui/dialog';
import { AdminActionButton } from '@components/admin';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import Input from '@components/Input';
import { contestsOption } from '@queries/contest';
import { invitationKey } from '@queries/invitation';
import { issueInvitation, reissueInvitation, cancelInvitation } from '@apis/invitation';
import type { InvitationRow, IssuedInvitation, InvitationRequest } from '@dto/invitationDto';
import { getApiErrorMessage, getApiErrorStatus } from '@utils/error';
import { useToast } from '@hooks/useToast';
import { INVITATION_REISSUE_INTERVAL_MS, invitationPath } from '@utils/invitation';
import { InvitationAssignment } from './InvitationDetails';
import { InvitationRecipientCard } from './InvitationRecipientCard';
import { displayTime } from './invitationDisplay';
export type InvitationAction = { kind: 'issue' } | { kind: 'reissue' | 'cancel' | 'assignment'; row: InvitationRow };
const titles = {
  issue: '외부멘토 초대 발급',
  reissue: '초대 링크 재발급',
  cancel: '초대 취소',
  assignment: '외부멘토 배정 상세',
};

const IssueForm = ({ submit, busy }: { submit: (data: InvitationRequest) => void; busy: boolean }) => {
  const contests = useQuery(contestsOption());
  const [contestId, setContestId] = useState('');
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    submit({
      name: String(fields.get('name')).trim(),
      email: String(fields.get('email')).trim(),
      contestId: Number(contestId),
    });
  };
  return (
    <AdminQueryState query={contests} label="대회 목록">
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="invitation-contest">대회</Label>
          <Select name="contest" value={contestId} onValueChange={setContestId} required>
            <SelectTrigger id="invitation-contest">
              <SelectValue placeholder="대회 선택" />
            </SelectTrigger>
            <SelectContent>
              {contests.data?.map((contest) => (
                <SelectItem key={contest.contestId} value={String(contest.contestId)}>
                  {contest.contestName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label>
          이름
          <Input compact name="name" required pattern=".*\S.*" maxLength={255} />
        </label>
        <label>
          이메일
          <Input compact type="email" name="email" required maxLength={255} />
        </label>
        {!contests.data?.length && <p>초대를 발급할 대회가 없습니다.</p>}
        <p>링크는 48시간 동안 유효합니다. 발급 후 복사해 멘토에게 직접 전달해 주세요.</p>
        <AdminActionButton type="submit" disabled={!contestId} loading={busy}>
          링크 발급
        </AdminActionButton>
      </form>
    </AdminQueryState>
  );
};
const IssuedLink = ({ result }: { result: IssuedInvitation }) => {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const link = window.location.origin + invitationPath(result.token);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('링크를 복사했습니다.');
    } catch {
      input.current?.focus();
      input.current?.select();
      setMessage('선택된 링크를 직접 복사해 주세요.');
    }
  }
  return (
    <div className="grid min-w-0 gap-4">
      <div className="bg-mainBlue/5 flex items-start gap-3 rounded-lg p-4">
        <span className="bg-mainBlue/10 text-mainBlue grid size-8 shrink-0 place-items-center rounded-full">
          <Check size={18} aria-hidden />
        </span>
        <div className="space-y-1 text-sm leading-6">
          <p className="font-semibold">링크를 복사해 멘토에게 전달해 주세요.</p>
          <p className="text-neutral-600">창을 닫으면 이 링크를 다시 볼 수 없습니다.</p>
        </div>
      </div>
      <div className="min-w-0 space-y-2">
        <Label htmlFor="issued-invitation-link">초대 링크</Label>
        <div className="flex min-w-0 flex-wrap gap-2">
          <Input
            compact
            className="flex-[1_1_10rem]"
            id="issued-invitation-link"
            ref={input}
            autoFocus
            value={link}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <AdminActionButton onClick={copy}>
            <Copy aria-hidden />
            링크 복사
          </AdminActionButton>
        </div>
        <p className="flex items-center gap-1.5 text-xs leading-5 text-neutral-600">
          <Clock3 size={14} aria-hidden />
          만료 시각 <time dateTime={result.expiresAt}>{displayTime(result.expiresAt)}</time>
        </p>
        <p role="status" className="text-mainBlue text-sm empty:hidden">
          {message}
        </p>
      </div>
    </div>
  );
};
const InvitationDialog = ({
  action,
  onClose,
  restoreFocus,
  cooldownUntil,
}: {
  action: InvitationAction;
  onClose: () => void;
  restoreFocus: () => void;
  cooldownUntil: number;
}) => {
  const client = useQueryClient();
  const toast = useToast();
  const [result, setResult] = useState<IssuedInvitation | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const [until, setUntil] = useState(cooldownUntil);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (until <= Date.now()) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= until) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [until]);
  const remaining = Math.max(0, Math.ceil((until - now) / 1000));
  const isCancel = action.kind === 'cancel';
  const confirmAction = action.kind === 'reissue' || action.kind === 'cancel';
  async function run(request?: InvitationRequest) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (action.kind === 'issue' && request) setResult(await issueInvitation(request));
      else if (action.kind === 'reissue') setResult(await reissueInvitation(action.row.invitationId));
      else if (action.kind === 'cancel') {
        await cancelInvitation(action.row.invitationId);
        toast('초대를 취소했습니다.', 'success');
        onClose();
      }
    } catch (e) {
      const status = getApiErrorStatus(e);
      if (status === 429) {
        setNow(Date.now());
        setUntil(Date.now() + INVITATION_REISSUE_INTERVAL_MS);
      }
      const message = getApiErrorMessage(
        e,
        '처리 결과를 확인하지 못했습니다. 목록에서 초대 상태를 확인한 후 다시 시도해 주세요.',
      );
      if (!status || status >= 500) {
        toast(
          '처리 결과를 확인하지 못했습니다. 목록에서 초대 상태를 확인하고 링크가 필요하면 재발급해 주세요.',
          'error',
        );
        onClose();
      } else if (action.kind !== 'issue' && (status === 409 || status === 404)) {
        toast(message, 'error');
        onClose();
      } else setError(message);
    } finally {
      void client.invalidateQueries({ queryKey: invitationKey });
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !lock.current) onClose();
      }}
    >
      <DialogContent
        appearance="admin"
        className="w-[490px]"
        closeDisabled={busy}
        sections={{
          header: <DialogTitle>{result ? '초대 링크 발급 완료' : titles[action.kind]}</DialogTitle>,
          footer: !result && confirmAction && (
            <div className="flex justify-end gap-2">
              <AdminActionButton variant="outline" disabled={busy} onClick={onClose}>
                돌아가기
              </AdminActionButton>
              <AdminActionButton
                variant={isCancel ? 'destructive' : 'default'}
                disabled={!isCancel && remaining > 0}
                loading={busy}
                onClick={() => void run()}
              >
                {!isCancel && remaining > 0 ? remaining + '초 후 재발급' : titles[action.kind]}
              </AdminActionButton>
            </div>
          ),
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          restoreFocus();
        }}
      >
        {result ? (
          <IssuedLink result={result} />
        ) : (
          <>
            {action.kind === 'issue' && <IssueForm submit={run} busy={busy} />}
            {action.kind === 'assignment' && <InvitationAssignment id={action.row.invitationId} />}
            {confirmAction && (
              <div className="grid min-w-0 gap-4">
                <InvitationRecipientCard recipient={action.row} status={action.row.status} />
                <div
                  className={`flex items-start gap-2.5 rounded-lg p-4 text-sm leading-6 ${isCancel ? 'bg-destructive/5' : 'bg-mainBlue/5'}`}
                >
                  {isCancel ? (
                    <Link2Off size={18} className="text-destructive mt-0.5 shrink-0" aria-hidden />
                  ) : (
                    <Info size={18} className="text-mainBlue mt-0.5 shrink-0" aria-hidden />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold">
                      {isCancel ? '초대 링크가 비활성화됩니다.' : '새 초대 링크를 발급합니다.'}
                    </p>
                    <p className="text-neutral-600">
                      {isCancel
                        ? '취소하면 멘토가 이 링크로 초대를 수락할 수 없습니다.'
                        : action.row.status === 'EXPIRED'
                          ? '만료된 링크 대신 새 링크를 멘토에게 전달해 주세요.'
                          : '이전 링크는 즉시 만료됩니다. 새 링크를 멘토에게 전달해 주세요.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            <AdminFormError message={error} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InvitationDialog;
