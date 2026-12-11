import Input from '@components/Input';
import { useMutation } from '@tanstack/react-query';
import { useLayoutEffect, useRef, useState } from 'react';
import { EmailVerificationRequestDTO } from '@dto/signUpDto';
import { INVALID_PNU_EMAIL_MESSAGE, isPNUEmail } from '@utils/email';
import { useToast } from '@hooks/useToast';
import { Button } from '@components/ui/button';
import AuthField from '../auth/AuthField';
import { authInputClass, authSecondaryButtonClass } from '../auth/styles';
import { getApiErrorMessage } from '@utils/error';

interface Props {
  email: string;
  setEmail: (value: string) => void;
  isEmailVerified: boolean;
  allowVerifiedEmailEdit?: boolean;
  setIsMailSent: (value: boolean) => void;
  startCooldown: () => void;
  error?: string;
  onBlur?: () => void;
  mutationFn: (request: EmailVerificationRequestDTO) => Promise<any>;
}

const EmailRow = ({
  email,
  setEmail,
  isEmailVerified,
  allowVerifiedEmailEdit = false,
  setIsMailSent,
  startCooldown,
  error,
  onBlur,
  mutationFn,
}: Props) => {
  const [lastSend, setLastSend] = useState<{ email: string; retryAt: number } | null>(null);
  const COOLDOWN_SEC = 30;
  const toast = useToast();
  const requestInFlight = useRef(false);
  const latestEmail = useRef(email);

  useLayoutEffect(() => {
    latestEmail.current = email;
    if (isEmailVerified) setLastSend(null);
  }, [email, isEmailVerified]);

  const mutation = useMutation({
    mutationFn: mutationFn,
    onSuccess: (_data, variables) => {
      if (variables.email !== latestEmail.current) return;
      toast(`${variables.email}로 인증 메일을 전송했어요`, 'success');
      setIsMailSent(true);
      startCooldown();
    },
    onError: (error, variables) => {
      setLastSend(null);
      if (variables.email !== latestEmail.current) return;
      toast(getApiErrorMessage(error, '인증 메일 전송에 실패했어요. 다시 시도해주세요.'), 'error');
    },
    onSettled: () => {
      requestInFlight.current = false;
    },
  });

  const handleSendCode = () => {
    if (requestInFlight.current || isEmailVerified) return;
    if (!isPNUEmail(email)) {
      toast(INVALID_PNU_EMAIL_MESSAGE, 'info');
      return;
    }
    if (lastSend && Date.now() < lastSend.retryAt) {
      toast(`인증 메일은 ${COOLDOWN_SEC}초에 한 번만 보낼 수 있어요`, 'info');
      return;
    }
    setLastSend({ email, retryAt: Date.now() + COOLDOWN_SEC * 1000 });
    requestInFlight.current = true;
    mutation.mutate({ email });
  };

  return (
    <AuthField id="signup-email" error={error}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="signup-email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'signup-email-error' : undefined}
          disabled={isEmailVerified && !allowVerifiedEmailEdit}
          className={`${authInputClass} disabled:bg-whiteGray disabled:text-midGray min-w-0`}
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={onBlur}
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleSendCode}
          loading={mutation.isPending}
          disabled={isEmailVerified}
          className={`${authSecondaryButtonClass} shrink-0 sm:min-w-32`}
        >
          {isEmailVerified ? '인증 완료' : lastSend?.email === email ? '재전송' : '인증코드 전송'}
        </Button>
      </div>
    </AuthField>
  );
};
export default EmailRow;
