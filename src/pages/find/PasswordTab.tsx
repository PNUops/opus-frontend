import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';

import RoundedButton from '@components/RoundedButton';
import EmailBlock from '@pages/signup/EmailBlock';
import { useFindPasswordFormState } from './useFindPasswordFormState';
import {
  patchEmailVerificationCodePasswordReset,
  patchPasswordReset,
  postEmailVerificationPasswordReset,
} from '@apis/signIn';
import PasswordRow from '@pages/signup/PasswordRow';
import PasswordConfirmRow from '@pages/signup/PasswordConfirmRow';
import { useToast } from '@hooks/useToast';
import { getApiErrorMessage } from '@utils/error';

const PasswordTab = () => {
  const { formState, updateField, formError, validate } = useFindPasswordFormState();
  const toast = useToast();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: patchPasswordReset,
    onSuccess: () => {
      toast(`비밀번호 변경이 완료되었어요.`, 'success');
      navigate('/signin');
    },
    onError: (error) => {
      toast(getApiErrorMessage(error, '비밀번호 변경에 실패했어요. 다시 시도해주세요.'), 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validate()) {
      mutation.mutate({
        email: formState.email,
        newPassword: formState.password,
      });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="mx-auto flex w-full max-w-md flex-col gap-5">
      <EmailBlock
        email={formState.email}
        setEmail={(val) => updateField('email', val)}
        isEmailVerified={formState.isEmailVerified}
        setIsEmailVerified={(val) => updateField('isEmailVerified', val)}
        error={formError.email}
        emailVerificationMutationFn={postEmailVerificationPasswordReset}
        emailVerificationCodeMutationFn={patchEmailVerificationCodePasswordReset}
      />
      <PasswordRow
        value={formState.password}
        setValue={(val) => updateField('password', val)}
        error={formError.password}
      />
      <PasswordConfirmRow
        value={formState.passwordConfirm}
        setValue={(val) => updateField('passwordConfirm', val)}
        error={formError.passwordConfirm}
      />
      <RoundedButton type="submit" className="mt-3 min-w-32 self-center">
        비밀번호 변경
      </RoundedButton>
    </form>
  );
};
export default PasswordTab;
