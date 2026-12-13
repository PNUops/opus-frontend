import Input from '@components/Input';
import AuthField from '../auth/AuthField';
import { authInputClass } from '../auth/styles';

interface Props {
  placeholder: string;
  value: string;
  setValue: (value: string) => void;
  error?: string;
  onBlur?: () => void;
}

const StudentNumberRow = ({ placeholder, value, setValue, error, onBlur }: Props) => {
  return (
    <AuthField id="signup-student-id" error={error}>
      <Input
        id="signup-student-id"
        name="studentId"
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'signup-student-id-error' : undefined}
        className={authInputClass}
        aria-label={placeholder}
        placeholder={placeholder}
        inputMode="numeric"
        value={value}
        onBlur={onBlur}
        onChange={(e) => {
          const input = e.target.value;
          if (/^\d*$/.test(input)) setValue(input);
        }}
      />
    </AuthField>
  );
};
export default StudentNumberRow;
