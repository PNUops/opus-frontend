import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Input from '@components/Input';
import { Button } from '@components/ui/button';
import type { EmailVerificationCodeRequestDTO, EmailVerificationRequestDTO } from '@dto/signUpDto';
import { useToast } from '@hooks/useToast';
import { INVALID_PNU_EMAIL_MESSAGE, isPNUEmail } from '@utils/email';
import { getApiErrorMessage, getApiErrorStatus } from '@utils/error';
import { formatToMMSS } from '@utils/time';
import AuthField from './AuthField';
import { authFormClass, authInputClass, authPrimaryButtonClass, authSecondaryButtonClass } from './styles';

const CODE_LIFETIME_SECONDS = 600;
const RESEND_INTERVAL_SECONDS = 30;
const EXPIRED_CODE_MESSAGE = '이메일 인증 코드 만료 시간이 초과되었습니다.';

export interface EmailVerificationActions {
  sendEmailCode: (request: EmailVerificationRequestDTO) => Promise<unknown>;
  verifyEmailCode: (request: EmailVerificationCodeRequestDTO) => Promise<unknown>;
}

interface Props extends EmailVerificationActions {
  id: string;
  email: string;
  isVerified: boolean;
  onChange: (email: string) => void;
  onVerified: () => void;
  error?: string;
  onBlur?: () => void;
  active?: boolean;
}

const CodeTimer = ({ acceptedAt }: { acceptedAt: number }) => {
  const [remaining, setRemaining] = useState(CODE_LIFETIME_SECONDS);

  useEffect(() => {
    const update = () => {
      const seconds = CODE_LIFETIME_SECONDS - Math.floor((Date.now() - acceptedAt) / 1000);
      setRemaining(Math.max(0, seconds));
      if (seconds <= 0) window.clearInterval(timer);
    };
    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, [acceptedAt]);

  return remaining > 0 ? (
    <span className="text-destructive absolute top-1/2 right-3 -translate-y-1/2 text-sm">
      {formatToMMSS(remaining)}
    </span>
  ) : null;
};

const EmailBlock = ({
  id,
  email,
  isVerified,
  onChange,
  onVerified,
  error,
  onBlur,
  sendEmailCode,
  verifyEmailCode,
  active = true,
}: Props) => {
  const toast = useToast();
  const [acceptedAt, setAcceptedAt] = useState<number | null>(null);
  const [authCode, setAuthCode] = useState('');
  const lastAccepted = useRef<{ email: string; at: number } | null>(null);
  const send = useMutation({ mutationFn: sendEmailCode, gcTime: 0 });
  const verify = useMutation({ mutationFn: verifyEmailCode, gcTime: 0 });
  const busy = send.isPending || verify.isPending;

  // 다른 단계를 수정하는 동안 인증 정보는 보존하고 폼 제출 버튼은 현재 단계에만 둡니다.
  if (!active) return null;

  const handleSend = () => {
    if (busy || isVerified) return;
    if (!isPNUEmail(email)) return toast(INVALID_PNU_EMAIL_MESSAGE, 'info');
    const lastRequest = lastAccepted.current;
    if (lastRequest?.email === email && Date.now() - lastRequest.at < RESEND_INTERVAL_SECONDS * 1000) {
      return toast(`인증 메일은 ${RESEND_INTERVAL_SECONDS}초에 한 번만 보낼 수 있어요`, 'info');
    }
    send.mutate(
      { email },
      {
        onSuccess: (_, request) => {
          const at = Date.now();
          lastAccepted.current = { email: request.email, at };
          setAcceptedAt(at);
          // 새 메일이 실제로 발송되기 전에는 이전 코드가 유효할 수 있습니다.
          toast(
            `${request.email}로 인증 메일 발송을 요청했어요. 도착까지 시간이 걸릴 수 있어요. 메일이 오지 않으면 스팸함을 확인한 뒤 재전송해 주세요.`,
            'success',
          );
        },
        onError: (err) => {
          const status = getApiErrorStatus(err);
          if (status === 503) {
            return toast('인증 메일 요청이 많습니다. 잠시 후 다시 시도해주세요.', 'error');
          }
          const fallback =
            status === 429
              ? '하루 인증 메일 요청 횟수를 초과했어요. 24시간 후 다시 시도해 주세요.'
              : '인증 메일 발송 요청에 실패했어요. 다시 시도해 주세요.';
          toast(getApiErrorMessage(err, fallback), 'error');
        },
      },
    );
  };

  const handleNext = () => {
    if (busy) return;
    if (isVerified) return onVerified();
    if (acceptedAt === null) return toast('인증 메일 발송을 먼저 요청해 주세요.', 'info');
    if (!authCode.trim()) return toast('인증코드를 입력해 주세요.', 'info');
    verify.mutate(
      { email, authCode },
      {
        onSuccess: () => {
          setAcceptedAt(null);
          setAuthCode('');
          lastAccepted.current = null;
          send.reset();
          verify.reset();
          toast('이메일 인증이 완료되었어요', 'success');
          onVerified();
        },
        onError: (err) => {
          const message = getApiErrorMessage(err, '이메일 인증에 실패했어요. 다시 시도해주세요.');
          if (getApiErrorStatus(err) === 400 && message === EXPIRED_CODE_MESSAGE) {
            return toast(`${message} 메일이 오지 않으면 스팸함을 확인하거나 재전송해 주세요.`, 'error');
          }
          toast(message, 'error');
        },
      },
    );
  };

  return (
    <div className={authFormClass} aria-busy={busy}>
      <AuthField id={id} error={error}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={id}
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            aria-label="이메일"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            readOnly={busy}
            className={`${authInputClass} min-w-0`}
            placeholder="이메일"
            value={email}
            onChange={(event) => {
              setAcceptedAt(null);
              setAuthCode('');
              onChange(event.target.value);
            }}
            onBlur={onBlur}
          />
          <Button
            variant="outline"
            onClick={handleSend}
            aria-busy={send.isPending}
            disabled={isVerified || busy}
            className={`${authSecondaryButtonClass} shrink-0 sm:min-w-32`}
          >
            {isVerified ? '인증 완료' : send.isPending ? '요청 중…' : acceptedAt !== null ? '재전송' : '인증코드 전송'}
          </Button>
        </div>
      </AuthField>
      {/* 입력창 높이(60px)와 간격(20px)만큼 아래 버튼을 부드럽게 밀어냅니다. */}
      {acceptedAt !== null && (
        <div className="relative motion-safe:transition-[margin,opacity,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:starting:-mb-20 motion-safe:starting:translate-y-1 motion-safe:starting:opacity-0">
          <Input
            id={`${id}-code`}
            name="emailverify"
            autoComplete="one-time-code"
            autoFocus
            readOnly={busy}
            className={`${authInputClass} pr-16`}
            aria-label="인증코드"
            placeholder="인증코드"
            value={authCode}
            onChange={(event) => setAuthCode(event.target.value)}
          />
          <CodeTimer acceptedAt={acceptedAt} />
        </div>
      )}
      <Button
        type="submit"
        onClick={(event) => {
          event.preventDefault();
          handleNext();
        }}
        disabled={busy}
        loading={verify.isPending}
        loadingVariant="flashing"
        className={authPrimaryButtonClass}
      >
        다음
      </Button>
    </div>
  );
};

export default EmailBlock;
