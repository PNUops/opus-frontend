import { getRequiredInputError } from './requiredInput';

const MIN_LENGTH = 8;
const MAX_LENGTH = 16;
const SPECIAL_CHARACTERS = '@$!%*#?&~';

export const PASSWORD_HINT = `영문, 숫자, 특수문자(${SPECIAL_CHARACTERS})를 모두 포함한 ${MIN_LENGTH}~${MAX_LENGTH}자여야 합니다.`;
export const PASSWORD_VALID_HINT = `영문, 숫자, 특수문자를 모두 포함한 ${MIN_LENGTH}~${MAX_LENGTH}자`;

export const getPasswordError = (password: string) => {
  const requiredError = getRequiredInputError(password);
  if (requiredError) return requiredError;
  if (password.length < MIN_LENGTH) return `비밀번호를 ${MIN_LENGTH}자 이상 입력해 주세요.`;
  if (password.length > MAX_LENGTH) return `비밀번호를 ${MAX_LENGTH}자 이하로 줄여 주세요.`;

  const characters = Array.from(password);
  if (characters.some((char) => !/[A-Za-z0-9]/.test(char) && !SPECIAL_CHARACTERS.includes(char))) {
    return `영문, 숫자, 지정된 특수문자(${SPECIAL_CHARACTERS})만 사용할 수 있습니다.`;
  }

  const missing = [];
  if (!/[A-Za-z]/.test(password)) missing.push('영문');
  if (!/[0-9]/.test(password)) missing.push('숫자');
  if (!characters.some((char) => SPECIAL_CHARACTERS.includes(char))) missing.push(`특수문자(${SPECIAL_CHARACTERS})`);
  if (missing.length) return `추가로 필요한 항목은 ${missing.join(', ')}입니다.`;
};

export const getPasswordErrors = (password: string, confirmation: string) => {
  const errors: { password?: string; passwordConfirm?: string } = {};
  const passwordError = getPasswordError(password);
  if (passwordError) errors.password = passwordError;
  const confirmationError = getRequiredInputError(confirmation);
  if (confirmationError) errors.passwordConfirm = confirmationError;
  else if (confirmation !== password) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
  return errors;
};
