import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@components/ui/button';
import type { EmailVerificationCodeRequestDTO, EmailVerificationRequestDTO } from '@dto/signUpDto';
import { authInputClass, authPrimaryButtonClass } from '../auth/styles';
import EmailBlock from './EmailBlock';
import NameRow from './NameRow';
import PasswordConfirmRow from './PasswordConfirmRow';
import PasswordRow from './PasswordRow';
import StudentNumberRow from './StudentNumberRow';
import { useSignUpFormState, type SignUpFormState } from './useSignUpFormState';

const STEP_FIELDS = {
  name: ['name'],
  studentNumber: ['studentNumber'],
  email: ['email'],
  password: ['password', 'passwordConfirm'],
} as const;

type Step = keyof typeof STEP_FIELDS;
type Field = (typeof STEP_FIELDS)[Step][number];
type EditableField = 'name' | 'studentNumber' | 'email';
interface Position {
  step: Step;
  editingField: EditableField | null;
}

const STEPS: readonly Step[] = ['name', 'studentNumber', 'email', 'password'];
const inputIds = {
  name: 'signup-name',
  studentNumber: 'signup-student-id',
  email: 'signup-email',
  password: 'signup-password',
};
const stepClass =
  'flex min-w-0 flex-col gap-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200';
const CompletedFieldButton = ({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) => (
  <Button
    type="button"
    variant="unstyled"
    aria-label={`${label} ${value} 수정`}
    onClick={onEdit}
    className={`${authInputClass} bg-mainBlue/5 hover:bg-mainBlue/10 flex h-12 w-full min-w-0 cursor-pointer items-center justify-between gap-3 px-[calc(--spacing(4)+1px)] text-left [--button-accent:var(--color-mainBlue)]`}
  >
    <span className="truncate">{value}</span>
    <Check aria-hidden className="text-mainBlue size-5 shrink-0" />
  </Button>
);

interface Props {
  onComplete: (values: SignUpFormState) => void;
  sendEmailCode: (request: EmailVerificationRequestDTO) => Promise<unknown>;
  verifyEmailCode: (request: EmailVerificationCodeRequestDTO) => Promise<unknown>;
  isSubmitting?: boolean;
}

const SignUpSteps = ({ onComplete, sendEmailCode, verifyEmailCode, isSubmitting = false }: Props) => {
  const { formState, updateField, formError, validateField, validate } = useSignUpFormState();
  const [position, setPosition] = useState<Position>({ step: STEPS[0], editingField: null });
  const formRef = useRef<HTMLFormElement>(null);
  const { step, editingField } = position;
  const index = STEPS.indexOf(step);
  const nextStep = STEPS[index + 1];
  const visibleFields: readonly Field[] = editingField ? [editingField] : STEP_FIELDS[step];
  const activeField = editingField ?? STEP_FIELDS[step][0];
  const completedFields = STEPS.slice(0, index).flatMap<Field>((id) => STEP_FIELDS[id]);
  const showSummary = (field: EditableField) => completedFields.includes(field) && editingField !== field;
  const verifyOnSubmit = visibleFields.includes('email');
  const submitLabel = !nextStep && !editingField ? '회원가입' : '다음';

  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>(`#${inputIds[activeField]}`)?.focus();
  }, [activeField]);

  const startEditing = (field: EditableField) => {
    if (editingField && !validate([editingField])) return;
    setPosition({ step, editingField: field });
  };

  const advance = () => {
    setPosition((current) => {
      if (current !== position) return current;
      return { step: editingField ? step : (nextStep ?? step), editingField: null };
    });
  };

  const updateEmailVerification = (isVerified: boolean) => {
    updateField('isEmailVerified', isVerified);
    if (isVerified && verifyOnSubmit) advance();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (editingField || nextStep) {
      if (validate(visibleFields)) advance();
    } else if (validate()) {
      onComplete(formState);
    }
  };

  return (
    <form
      ref={formRef}
      aria-busy={isSubmitting}
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-5"
    >
      <fieldset
        disabled={isSubmitting}
        hidden={!visibleFields.includes('name') && !showSummary('name')}
        className="flex min-w-0 flex-col gap-5"
      >
        <legend className="sr-only">이름</legend>
        {showSummary('name') ? (
          <CompletedFieldButton label="이름" value={formState.name} onEdit={() => startEditing('name')} />
        ) : (
          <NameRow
            value={formState.name}
            setValue={(value) => updateField('name', value)}
            error={formError.name}
            onBlur={() => validateField('name')}
          />
        )}
      </fieldset>
      <fieldset
        disabled={isSubmitting}
        hidden={!visibleFields.includes('studentNumber') && !showSummary('studentNumber')}
        className={stepClass}
      >
        <legend className="sr-only">학번</legend>
        {showSummary('studentNumber') ? (
          <CompletedFieldButton
            label="학번"
            value={formState.studentNumber}
            onEdit={() => startEditing('studentNumber')}
          />
        ) : (
          <StudentNumberRow
            value={formState.studentNumber}
            setValue={(value) => updateField('studentNumber', value)}
            error={formError.studentNumber}
            onBlur={() => validateField('studentNumber')}
          />
        )}
      </fieldset>
      <fieldset
        disabled={isSubmitting}
        hidden={!visibleFields.includes('email') && !showSummary('email')}
        className={stepClass}
      >
        <legend className="sr-only">이메일 인증</legend>
        <div hidden={showSummary('email')} className="flex flex-col gap-5">
          <EmailBlock
            email={formState.email}
            setEmail={(value) => updateField('email', value)}
            isEmailVerified={formState.isEmailVerified}
            allowVerifiedEmailEdit={editingField === 'email'}
            verifyOnSubmit={verifyOnSubmit}
            setIsEmailVerified={updateEmailVerification}
            error={formError.email}
            onBlur={() => validateField('email')}
            emailVerificationMutationFn={sendEmailCode}
            emailVerificationCodeMutationFn={verifyEmailCode}
          />
        </div>
        {showSummary('email') && (
          <CompletedFieldButton label="이메일" value={formState.email} onEdit={() => startEditing('email')} />
        )}
      </fieldset>
      <fieldset disabled={isSubmitting} hidden={!visibleFields.includes('password')} className={stepClass}>
        <legend className="sr-only">비밀번호</legend>
        <PasswordRow
          value={formState.password}
          setValue={(value) => updateField('password', value)}
          error={formError.password}
          onBlur={() => validateField('password')}
        />
        <PasswordConfirmRow
          value={formState.passwordConfirm}
          setValue={(value) => updateField('passwordConfirm', value)}
          error={formError.passwordConfirm}
          onBlur={() => validateField('passwordConfirm')}
        />
      </fieldset>
      {!verifyOnSubmit && (
        <div className="mt-1 grid">
          <Button type="submit" loading={isSubmitting} className={authPrimaryButtonClass}>
            {submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
};

export default SignUpSteps;
