import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  patchEmailVerificationCodePasswordReset,
  patchPasswordReset,
  postEmailVerificationPasswordReset,
} from '@apis/signIn';
import { Button } from '@components/ui/button';
import { useToast } from '@hooks/useToast';
import { getApiErrorMessage } from '@utils/error';
import CompletedFieldButton from '../auth/CompletedFieldButton';
import EmailBlock from '../auth/EmailBlock';
import PasswordFields from '../auth/PasswordFields';
import { authPrimaryButtonClass, authStepClass, authStepMotion } from '../auth/styles';
import { useFindPasswordFormState } from './useFindPasswordFormState';

const PasswordTab = () => {
  const { formState, isEmailStep, editEmail, changeEmail, confirmEmail, updateField, formError, validate } =
    useFindPasswordFormState();
  const toast = useToast();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: patchPasswordReset,
    gcTime: 0,
    onError: (error) => {
      toast(getApiErrorMessage(error, '비밀번호 변경에 실패했어요. 다시 시도해주세요.'), 'error');
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEmailStep || mutation.isPending || !validate()) return;
    mutation.mutate(
      { email: formState.email, newPassword: formState.password },
      {
        onSuccess: () => {
          toast('비밀번호 변경이 완료되었어요.', 'success');
          navigate('/signin');
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={mutation.isPending} className={authStepMotion}>
      {isEmailStep ? (
        <EmailBlock
          id="reset-email"
          email={formState.email}
          isVerified={formState.isEmailVerified}
          onChange={changeEmail}
          onVerified={confirmEmail}
          sendEmailCode={postEmailVerificationPasswordReset}
          verifyEmailCode={patchEmailVerificationCodePasswordReset}
        />
      ) : (
        <fieldset disabled={mutation.isPending} className={authStepClass}>
          <legend className="sr-only">새 비밀번호 설정</legend>
          <CompletedFieldButton label="이메일" value={formState.email} onEdit={editEmail} />
          <PasswordFields
            id="reset-password"
            autoFocus
            formState={formState}
            formError={formError}
            updateField={updateField}
          />
          <Button type="submit" loading={mutation.isPending} className={authPrimaryButtonClass}>
            비밀번호 변경
          </Button>
        </fieldset>
      )}
    </form>
  );
};
export default PasswordTab;
