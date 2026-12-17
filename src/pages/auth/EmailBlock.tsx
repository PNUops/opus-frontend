import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Input from '@components/Input';
import { Button } from '@components/ui/button';
import type { EmailVerificationCodeRequestDTO, EmailVerificationRequestDTO } from '@dto/signUpDto';
import { useToast } from '@hooks/useToast';
import { INVALID_PNU_EMAIL_MESSAGE, isPNUEmail } from '@utils/email';
import { getApiErrorMessage } from '@utils/error';
import { formatToMMSS } from '@utils/time';
import AuthField from './AuthField';
import { authFormClass, authInputClass, authPrimaryButtonClass, authSecondaryButtonClass } from './styles';

const CODE_LIFETIME_SECONDS = 300;
const RESEND_INTERVAL_SECONDS = 30;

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

const CodeTimer = ({ sentAt }: { sentAt: number }) => {
  const [remaining, setRemaining] = useState(CODE_LIFETIME_SECONDS);

  useEffect(() => {
    const update = () => {
      const seconds = CODE_LIFETIME_SECONDS - Math.floor((Date.now() - sentAt) / 1000);
      setRemaining(Math.max(0, seconds));
      if (seconds <= 0) window.clearInterval(timer);
    };
    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, [sentAt]);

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
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [authCode, setAuthCode] = useState('');
  const send = useMutation({ mutationFn: sendEmailCode, gcTime: 0 });
  const verify = useMutation({ mutationFn: verifyEmailCode, gcTime: 0 });
  const busy = send.isPending || verify.isPending;

  // 다른 단계를 수정하는 동안 인증 정보는 보존하고 폼 제출 버튼은 현재 단계에만 둡니다.
  if (!active) return null;

  const handleSend = () => {
    if (busy || isVerified) return;
    if (!isPNUEmail(email)) return toast(INVALID_PNU_EMAIL_MESSAGE, 'info');
    if (
      send.variables?.email === email &&
      Date.now() - send.submittedAt < RESEND_INTERVAL_SECONDS * 1000 &&
      send.isSuccess
    ) {
      return toast(`인증 메일은 ${RESEND_INTERVAL_SECONDS}초에 한 번만 보낼 수 있어요`, 'info');
    }
    send.mutate(
      { email },
      {
        onSuccess: () => {
          setSentAt(Date.now());
          setAuthCode('');
          toast(`${email}로 인증 메일을 전송했어요`, 'success');
        },
        onError: (err) => toast(getApiErrorMessage(err, '인증 메일 전송에 실패했어요. 다시 시도해주세요.'), 'error'),
      },
    );
  };

  const handleNext = () => {
    if (busy) return;
    if (isVerified) return onVerified();
    if (!sentAt) return toast('인증코드를 먼저 전송해주세요.', 'info');
    if (!authCode.trim()) return toast('인증코드를 입력해 주세요.', 'info');
    verify.mutate(
      { email, authCode },
      {
        onSuccess: () => {
          setSentAt(null);
          setAuthCode('');
          send.reset();
          verify.reset();
          toast('이메일 인증이 완료되었어요', 'success');
          onVerified();
        },
        onError: (err) => toast(getApiErrorMessage(err, '이메일 인증에 실패했어요. 다시 시도해주세요.'), 'error'),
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
              setSentAt(null);
              setAuthCode('');
              onChange(event.target.value);
            }}
            onBlur={onBlur}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleSend}
            loading={send.isPending}
            disabled={isVerified || busy}
            className={`${authSecondaryButtonClass} shrink-0 sm:min-w-32`}
          >
            {isVerified ? '인증 완료' : sentAt ? '재전송' : '인증코드 전송'}
          </Button>
        </div>
      </AuthField>
      {/* 입력창 높이(60px)와 간격(20px)만큼 아래 버튼을 부드럽게 밀어냅니다. */}
      {sentAt && (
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
          <CodeTimer sentAt={sentAt} />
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
