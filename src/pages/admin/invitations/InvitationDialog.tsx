import { useEffect, useRef, useState, type FormEvent } from 'react';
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
import { displayTime } from './invitationDisplay';
export type InvitationAction = { kind: 'issue' } | { kind: 'reissue' | 'cancel' | 'assignment'; row: InvitationRow };
const titles = {
  issue: '외부멘토 초대 발급',
  reissue: '초대 링크 재발급',
  cancel: '초대 취소',
  assignment: '배정 상세',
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
          <Input appearance="admin" name="name" required pattern=".*\S.*" maxLength={255} />
        </label>
        <label>
          이메일
          <Input appearance="admin" type="email" name="email" required maxLength={255} />
        </label>
        {!contests.data?.length && <p>초대를 발급할 대회가 없습니다.</p>}
        <p>링크는 48시간 동안 유효합니다. 발급 후 복사해 멘토에게 직접 전달해 주세요.</p>
        <AdminActionButton disabled={busy || !contestId}>{busy ? '발급 중…' : '링크 발급'}</AdminActionButton>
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
    <>
      <p>창을 닫으면 이 링크를 다시 볼 수 없습니다. 외부멘토에게 직접 전달해 주세요.</p>
      <p>만료 시각 {displayTime(result.expiresAt)}</p>
      <Input
        appearance="admin"
        ref={input}
        autoFocus
        aria-label="초대 링크"
        value={link}
        readOnly
        onFocus={(e) => e.target.select()}
      />
      <AdminActionButton onClick={copy}>링크 복사</AdminActionButton>
      <p role="status">{message}</p>
    </>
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
        className="w-[460px]"
        closeDisabled={busy}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          restoreFocus();
        }}
      >
        <DialogTitle>{result ? '초대 링크 발급 완료' : titles[action.kind]}</DialogTitle>
        {result ? (
          <IssuedLink result={result} />
        ) : (
          <>
            {action.kind !== 'issue' && action.kind !== 'assignment' && (
              <p className="break-all">
                {action.row.name} · {action.row.email}
                <br />
                {action.row.contestName}
              </p>
            )}
            {action.kind === 'issue' && <IssueForm submit={run} busy={busy} />}
            {action.kind === 'assignment' && <InvitationAssignment id={action.row.invitationId} />}
            {(action.kind === 'reissue' || action.kind === 'cancel') && (
              <>
                <p>
                  {action.kind === 'reissue'
                    ? '새 링크를 발급하면 이전 링크는 즉시 무효화됩니다.'
                    : '취소하면 이 링크로 초대를 수락할 수 없습니다.'}
                </p>
                <AdminActionButton
                  variant={action.kind === 'cancel' ? 'destructive' : 'default'}
                  disabled={busy || (action.kind === 'reissue' && remaining > 0)}
                  onClick={() => void run()}
                >
                  {busy
                    ? '처리 중…'
                    : action.kind === 'reissue' && remaining > 0
                      ? remaining + '초 후 재발급'
                      : titles[action.kind]}
                </AdminActionButton>
              </>
            )}
            <AdminFormError message={error} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InvitationDialog;
