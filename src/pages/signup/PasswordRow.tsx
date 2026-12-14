import { MdCheckCircle } from 'react-icons/md';
import PasswordInput from '@components/PasswordInput';
import { getPasswordError, PASSWORD_HINT, PASSWORD_VALID_HINT } from '@utils/password';
import AuthField from '../auth/AuthField';
import { authInputClass, authPasswordToggleClass } from '../auth/styles';

interface Props {
  value: string;
  setValue: (value: string) => void;
  error?: string;
  onBlur?: () => void;
}

const PasswordRow = ({ value, setValue, error, onBlur }: Props) => {
  const isValid = !getPasswordError(value);
  const hint = (
    <span role="status" className="grid tracking-tight break-keep">
      <span className={`col-start-1 row-start-1 ${isValid ? 'invisible' : ''}`}>{PASSWORD_HINT}</span>
      {isValid && (
        <span className="col-start-1 row-start-1 flex items-center gap-1.5 self-start">
          {PASSWORD_VALID_HINT}
          <MdCheckCircle
            role="img"
            aria-label="비밀번호 규칙 충족"
            className="text-mainGreen motion-safe:animate-in motion-safe:fade-in size-4 shrink-0"
          />
        </span>
      )}
    </span>
  );

  return (
    <AuthField id="signup-password" error={error} hint={hint}>
      <PasswordInput
        id="signup-password"
        name="password"
        autoComplete="new-password"
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'signup-password-error' : 'signup-password-hint'}
        className={`${authInputClass} pr-12`}
        toggleClassName={authPasswordToggleClass}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
        placeholder="비밀번호"
      />
    </AuthField>
  );
};
export default PasswordRow;
