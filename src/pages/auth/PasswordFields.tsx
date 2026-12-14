import { MdCheckCircle } from 'react-icons/md';
import PasswordInput from '@components/PasswordInput';
import { getPasswordError, PASSWORD_HINT, PASSWORD_VALID_HINT } from '@utils/password';
import AuthField from './AuthField';
import { authInputClass, authPasswordToggleClass } from './styles';

type Field = 'password' | 'passwordConfirm';

interface Props {
  id: string;
  formState: Record<Field, string>;
  formError: Partial<Record<Field, string>>;
  updateField: (field: Field, value: string) => void;
  validateField?: (field: Field) => void;
  autoFocus?: boolean;
}

const PasswordHint = ({ value }: { value: string }) => {
  const isValid = !getPasswordError(value);
  return (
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
};

const PasswordFields = ({ id, formState, formError, updateField, validateField, autoFocus }: Props) => (
  <>
    {(['password', 'passwordConfirm'] as const).map((field) => {
      const isPassword = field === 'password';
      const inputId = isPassword ? id : `${id}-confirm`;
      const label = isPassword ? '비밀번호' : '비밀번호 확인';
      const error = formError[field];
      const hint = isPassword ? <PasswordHint value={formState.password} /> : undefined;
      return (
        <AuthField key={field} id={inputId} error={error} hint={hint}>
          <PasswordInput
            id={inputId}
            name={field}
            autoFocus={autoFocus && isPassword}
            autoComplete="new-password"
            required
            aria-label={label}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            className={`${authInputClass} pr-12`}
            toggleClassName={authPasswordToggleClass}
            value={formState[field]}
            onChange={(event) => updateField(field, event.target.value)}
            onBlur={() => validateField?.(field)}
            placeholder={label}
          />
        </AuthField>
      );
    })}
  </>
);

export default PasswordFields;
