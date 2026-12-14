import Input from '@components/Input';
import AuthField from '../auth/AuthField';
import { authInputClass } from '../auth/styles';

interface Props {
  value: string;
  setValue: (value: string) => void;
  error?: string;
  onBlur?: () => void;
}

const NameRow = ({ value, setValue, error, onBlur }: Props) => {
  return (
    <AuthField id="signup-name" error={error}>
      <Input
        id="signup-name"
        name="name"
        autoComplete="name"
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'signup-name-error' : undefined}
        className={authInputClass}
        placeholder="이름"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
      />
    </AuthField>
  );
};
export default NameRow;
