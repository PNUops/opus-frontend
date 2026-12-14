import { INVALID_PNU_EMAIL_MESSAGE, isPNUEmail } from '@utils/email';
import { getPasswordErrors } from '@utils/password';
import { getRequiredInputError } from '@utils/requiredInput';

export const initialPasswordFormState = {
  email: '',
  isEmailVerified: false,
  password: '',
  passwordConfirm: '',
};

export type PasswordFormState = typeof initialPasswordFormState;
type PasswordFormErrors = Partial<Record<'email' | 'password' | 'passwordConfirm', string>>;

export const getPasswordFormErrors = (
  { email, isEmailVerified, password, passwordConfirm }: PasswordFormState,
  requireEmailVerification = true,
): PasswordFormErrors => {
  const errors: PasswordFormErrors = getPasswordErrors(password, passwordConfirm);
  const requiredEmailError = getRequiredInputError(email);
  if (requiredEmailError) errors.email = requiredEmailError;
  else if (!isPNUEmail(email)) errors.email = INVALID_PNU_EMAIL_MESSAGE;
  else if (requireEmailVerification && !isEmailVerified) errors.email = '이메일 인증이 필요합니다.';
  return errors;
};
