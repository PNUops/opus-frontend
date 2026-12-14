import Input from '@components/Input';
import AuthField from './AuthField';
import { authInputClass } from './styles';

interface Props {
  id: string;
  placeholder: string;
  value: string;
  setValue: (value: string) => void;
  error?: string;
  onBlur?: () => void;
}

const StudentNumberRow = ({ id, placeholder, value, setValue, error, onBlur }: Props) => {
  return (
    <AuthField id={id} error={error}>
      <Input
        id={id}
        name="studentId"
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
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
