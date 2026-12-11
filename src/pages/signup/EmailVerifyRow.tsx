import Input from '@components/Input';
import { useMutation } from '@tanstack/react-query';
import { useLayoutEffect, useRef, useState } from 'react';
import { EmailVerificationCodeRequestDTO } from '@dto/signUpDto';
import { formatToMMSS } from '@utils/time';
import { useToast } from '@hooks/useToast';
import { Button } from '@components/ui/button';
import AuthField from '../auth/AuthField';
import { authInputClass, authPrimaryButtonClass, authSecondaryButtonClass } from '../auth/styles';
import { getApiErrorMessage } from '@utils/error';
interface Props {
  email: string;
  isEmailVerified: boolean;
  verifyOnSubmit?: boolean;
  setIsEmailVerified: (value: boolean) => void;
  isMailSent: boolean;
  cooldown: number;
  stopCooldown: () => void;
  mutationFn: (request: EmailVerificationCodeRequestDTO) => Promise<any>;
}

const EmailVerifyRow = ({
  email,
  isEmailVerified,
  verifyOnSubmit = false,
  setIsEmailVerified,
  isMailSent,
  cooldown,
  stopCooldown,
  mutationFn,
}: Props) => {
  const [authCode, setAuthCode] = useState('');
  const toast = useToast();
  const requestInFlight = useRef(false);
  const latestEmail = useRef(email);

  useLayoutEffect(() => {
    latestEmail.current = email;
    setAuthCode('');
  }, [email]);

  const mutation = useMutation({
    mutationFn: mutationFn,
    onSuccess: (_data, variables) => {
      if (variables.email !== latestEmail.current) return;
      toast(`이메일 인증이 완료되었어요`, 'success');
      setIsEmailVerified(true);
      stopCooldown();
    },
    onError: (error, variables) => {
      if (variables.email !== latestEmail.current) return;
      toast(getApiErrorMessage(error, '이메일 인증에 실패했어요. 다시 시도해주세요.'), 'error');
    },
    onSettled: () => {
      requestInFlight.current = false;
    },
  });

  const handleSendCode = () => {
    if (requestInFlight.current || isEmailVerified) return;
    if (!isMailSent) {
      toast('인증코드를 먼저 전송해주세요.', 'info');
      return;
    }
    if (!authCode.trim()) {
      toast('인증코드를 입력해 주세요.', 'info');
      return;
    }
    requestInFlight.current = true;
    mutation.mutate({ email, authCode });
  };
  const actionLabel = verifyOnSubmit ? '다음' : isEmailVerified ? '인증 완료' : '확인';

  if (!isMailSent && !verifyOnSubmit) return null;

  return (
    <AuthField id="signup-email-code">
      <div className={verifyOnSubmit ? 'flex flex-col gap-5' : 'flex gap-2'}>
        {isMailSent && (
          <div className="relative min-w-0 flex-1">
            <Input
              id="signup-email-code"
              name="emailverify"
              autoComplete="one-time-code"
              disabled={isEmailVerified}
              className={`${authInputClass} disabled:bg-whiteGray disabled:text-midGray pr-16`}
              placeholder="인증코드"
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
            />
            {cooldown > 0 && (
              <span className="text-destructive absolute top-1/2 right-3 -translate-y-1/2 text-sm">
                {formatToMMSS(cooldown)}
              </span>
            )}
          </div>
        )}
        <Button
          type={verifyOnSubmit ? 'submit' : 'button'}
          variant={verifyOnSubmit ? 'default' : 'outline'}
          onClick={(event) => {
            if (verifyOnSubmit && isEmailVerified) return;
            event.preventDefault();
            handleSendCode();
          }}
          loading={mutation.isPending}
          loadingVariant="flashing"
          disabled={!verifyOnSubmit && isEmailVerified}
          className={verifyOnSubmit ? authPrimaryButtonClass : `${authSecondaryButtonClass} shrink-0 sm:min-w-32`}
        >
          {actionLabel}
        </Button>
      </div>
    </AuthField>
  );
};
export default EmailVerifyRow;
