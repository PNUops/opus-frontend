import PasswordInput from '@components/PasswordInput';
import { PASSWORD_HINT } from '@utils/password';
import AuthField from '../auth/AuthField';
import { authInputClass, authPasswordToggleClass } from '../auth/styles';

interface Props {
  value: string;
  setValue: (value: string) => void;
  error?: string;
  onBlur?: () => void;
}

const PasswordRow = ({ value, setValue, error, onBlur }: Props) => {
  return (
    <AuthField id="signup-password" error={error} hint={PASSWORD_HINT}>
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
