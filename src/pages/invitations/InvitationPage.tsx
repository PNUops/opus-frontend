import { useEffect, useId, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import useAuth from '@hooks/useAuth';
import { acceptInvitation, getInvitationLink } from '@apis/invitation';
import { invalidateMemberQueries } from '@queries/admin/member';
import { invitationKey } from '@queries/invitation';
import { Button } from '@components/ui/button';
import { getApiErrorMessage, getApiErrorStatus } from '@utils/error';
import { intervalMs, invitationPath, isInvitationToken } from '@utils/invitation';

const notices = {
  EXPIRED: '초대 링크가 만료되었습니다. 대회 운영자에게 새 초대 링크를 요청해 주세요.',
  CANCELED: '취소된 초대입니다. 필요한 경우 대회 운영자에게 문의해 주세요.',
  REPLACED: '새로 발급된 초대 링크를 이용해 주세요.',
  ACCEPTED: '이미 수락된 초대입니다. 수락한 계정으로 참여 정보를 확인할 수 있습니다.',
};
const InvitationPage = () => {
  const { token = '' } = useParams();
  return (
    <section className="mx-auto my-12 grid w-full max-w-md gap-5 px-4">
      <h1 className="text-2xl font-bold">외부멘토 초대</h1>
      <Invitation key={token} token={token} />
    </section>
  );
};
const Invitation = ({ token }: { token: string }) => {
  const { isSignedIn, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const instance = useId();
  const valid = isInvitationToken(token);
  const query = useQuery({
    queryKey: ['invitation-link', instance, isSignedIn],
    queryFn: ({ signal }) => getInvitationLink(token, signal),
    enabled: valid,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: 'always',
    refetchInterval: 60000,
  });
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [switchAccount, setSwitchAccount] = useState(false);
  const data = query.data;
  const [now, setNow] = useState(Date.now);
  const deadline =
    data?.status === 'PENDING' && data.expiresAt && data.serverTime
      ? query.dataUpdatedAt + intervalMs(data.expiresAt, data.serverTime)
      : null;
  const { refetch } = query;
  useEffect(() => {
    if (deadline === null || !Number.isFinite(deadline)) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const msLeft = deadline - Date.now();
    const refresh = msLeft > 0 ? setTimeout(() => void refetch(), msLeft) : undefined;
    return () => {
      clearInterval(timer);
      clearTimeout(refresh);
    };
  }, [deadline, refetch]);
  const login = () => {
    if (isSignedIn) signOut();
    navigate('/signin', { state: { invitation: invitationPath(token) } });
  };
  const accept = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await acceptInvitation(token);
      signIn(result.token);
      setDone(true);
      void invalidateMemberQueries(client);
      void client.invalidateQueries({ queryKey: invitationKey });
    } catch (e) {
      const status = getApiErrorStatus(e);
      setSwitchAccount(status === 403 || status === 401 || status === 409);
      setError(
        status === 403
          ? '초대받은 이메일의 계정으로 다시 로그인해 주세요.'
          : getApiErrorMessage(e, '수락 결과를 확인하지 못했습니다. 초대 상태를 확인해 주세요.'),
      );
      await refetch();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  if (done)
    return (
      <>
        <p role="status">초대를 수락했습니다. 담당 팀은 대회 운영자가 별도로 배정합니다.</p>
        <Link className="text-mainBlue underline" to="/me/advisor-activity">
          지도 활동 보기
        </Link>
      </>
    );
  if (!valid || getApiErrorStatus(query.error) === 404) return <p>존재하지 않는 초대 링크입니다.</p>;
  if (query.isError)
    return (
      <>
        <p role="alert">초대 정보를 불러오지 못했습니다.</p>
        <Button loading={query.isFetching} onClick={() => void refetch()}>
          다시 조회
        </Button>
      </>
    );
  if (!data) return <p role="status">초대 정보를 확인하고 있습니다.</p>;
  if (data.status === 'PENDING' && deadline !== null && deadline <= now)
    return (
      <>
        <p role="status">유효기간이 지나 초대 상태를 다시 확인해야 합니다.</p>
        <Button loading={query.isFetching} onClick={() => void refetch()}>
          다시 조회
        </Button>
      </>
    );
  if (data.status !== 'PENDING' && data.status !== 'ACCEPTED')
    return <p>{notices[data.status] ?? '사용할 수 없는 초대입니다.'}</p>;

  return (
    <>
      {data.status === 'ACCEPTED' ? (
        <p>{notices.ACCEPTED}</p>
      ) : (
        <>
          <p>
            <strong>{data.contestName}</strong> 대회의 외부멘토로 초대되었습니다.
          </p>
          <p className="break-all">{data.email}</p>
          {deadline !== null && <p>남은 시간 {Math.ceil((deadline - now) / 60000).toLocaleString()}분</p>}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {isSignedIn && !switchAccount ? (
        <Button loading={busy} disabled={query.isFetching} onClick={accept}>
          {data.status === 'ACCEPTED' ? '내 수락 정보 확인' : '초대 수락'}
        </Button>
      ) : (
        <Button disabled={busy} onClick={login}>
          {switchAccount ? '초대받은 계정으로 다시 로그인' : '로그인하고 초대 확인'}
        </Button>
      )}
    </>
  );
};
export default InvitationPage;
