import { useMutation } from '@tanstack/react-query';
import { patchEmailVerificationCode, postEmailVerification, postSignUp } from '@apis/signUp';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@hooks/useToast';
import { getApiErrorMessage } from '@utils/error';
import SignUpSteps from './SignUpSteps';
import type { SignUpFormState } from './useSignUpFormState';
import { useRef } from 'react';

const SignUpForm = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const requestInFlight = useRef(false);

  const mutation = useMutation({
    mutationFn: postSignUp,
    onSuccess: () => {
      toast('회원가입이 완료되었어요.', 'success');
      navigate('/signin'); // TODO: 회원가입 완료 시 자동 로그인
    },
    onError: (error) => {
      toast(getApiErrorMessage(error, '회원가입에 실패했어요. 다시 시도해주세요.'), 'error');
    },
    onSettled: () => {
      requestInFlight.current = false;
    },
  });

  const handleComplete = (values: SignUpFormState) => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    mutation.mutate({
      name: values.name,
      studentId: values.studentNumber,
      email: values.email,
      password: values.password,
      memberType: 'STUDENT',
    });
  };

  return (
    <SignUpSteps
      onComplete={handleComplete}
      sendEmailCode={postEmailVerification}
      verifyEmailCode={patchEmailVerificationCode}
      isSubmitting={mutation.isPending}
    />
  );
};

export default SignUpForm;
