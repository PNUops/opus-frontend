import Input from '@components/Input';
import PasswordInput from '@components/PasswordInput';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postSignIn } from '@apis/signIn';
import useAuth from '@hooks/useAuth';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INVALID_PNU_EMAIL_MESSAGE, isPNUEmail } from '@utils/email';
import { useToast } from '@hooks/useToast';

import Divider from './SocialSignIn/Divider';
import GoogleSignInButton from './SocialSignIn/GoogleSignInButton';
import { getApiErrorMessage } from '@utils/error';
import { Button } from '@components/ui/button';
import AuthField from '../auth/AuthField';
import { authFormClass, authInputClass, authPasswordToggleClass, authPrimaryButtonClass } from '../auth/styles';

const SignInForm = ({ invitation }: { invitation: string | null }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const toast = useToast();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const requestInFlight = useRef(false);

  const signInMutation = useMutation({
    mutationFn: postSignIn,
    onSuccess: (data) => {
      signIn(data.token);
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      navigate(invitation ?? '/', { replace: !!invitation });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, '로그인에 실패했어요.');
      const invalidCredentials = message === '회원을 찾을 수 없습니다.' || message === '비밀번호가 틀렸습니다.';
      toast(invalidCredentials ? '가입하지 않은 아이디이거나, 잘못된 비밀번호입니다.' : message, 'error');
    },
    onSettled: () => {
      requestInFlight.current = false;
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requestInFlight.current) return;
    if (!email.trim()) {
      toast('이메일을 입력해 주세요.', 'info');
      return;
    }
    if (!isPNUEmail(email)) {
      toast(INVALID_PNU_EMAIL_MESSAGE, 'info');
      return;
    }

    if (!password.trim()) {
      toast(`비밀번호가 비어 있습니다.`, 'info');
      return;
    }

    requestInFlight.current = true;
    signInMutation.mutate({ email, password });
  };

  return (
    <div className={authFormClass}>
      <form className={authFormClass} onSubmit={handleSubmit} aria-busy={signInMutation.isPending}>
        <AuthField id="signin-email">
          <Input
            id="signin-email"
            aria-label="이메일"
            name="email"
            autoComplete="username"
            inputMode="email"
            className={authInputClass}
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </AuthField>
        <AuthField id="signin-password">
          <PasswordInput
            id="signin-password"
            aria-label="비밀번호"
            name="password"
            autoComplete="current-password"
            className={authInputClass}
            toggleClassName={authPasswordToggleClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </AuthField>
        <Button type="submit" className={`${authPrimaryButtonClass} w-full`} loading={signInMutation.isPending}>
          로그인
        </Button>
      </form>
      <Divider />
      <div className="flex w-full">
        <GoogleSignInButton invitation={invitation} />
      </div>
    </div>
  );
};

export default SignInForm;
