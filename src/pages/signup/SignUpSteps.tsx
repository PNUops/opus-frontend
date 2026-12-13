import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { studentMascot, professorMascot, staffMascot } from '@assets/mascots';
import { Button } from '@components/ui/button';
import type { EmailVerificationCodeRequestDTO, EmailVerificationRequestDTO, SignUpRequestDto } from '@dto/signUpDto';
import { authInputClass, authPrimaryButtonClass } from '../auth/styles';
import EmailBlock from './EmailBlock';
import MemberTypeCard, { type MemberTypeCardContent } from './MemberTypeCard';
import NameRow from './NameRow';
import PasswordConfirmRow from './PasswordConfirmRow';
import PasswordRow from './PasswordRow';
import StudentNumberRow from './StudentNumberRow';
import { useSignUpFormState, type SignUpFormState } from './useSignUpFormState';

type MemberType = SignUpRequestDto['memberType'];
export type SignUpValues = SignUpFormState & { memberType: MemberType };

const MEMBER_TYPE_CONFIG = {
  STUDENT: { label: '학생', numberLabel: '학번', mascots: [studentMascot], color: 'mainGreen' },
  STAFF: { label: '교직원', numberLabel: '교번', mascots: [professorMascot, staffMascot], color: 'mainBlue' },
} satisfies Record<MemberType, MemberTypeCardContent & { numberLabel: string }>;
const memberTypes = Object.keys(MEMBER_TYPE_CONFIG) as MemberType[];

const STEPS = ['name', 'studentNumber', 'email', 'password'] as const;
type Step = (typeof STEPS)[number];
type EditableField = Exclude<Step, 'password'>;
interface Position {
  step: Step;
  editingField: EditableField | null;
}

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
  onComplete: (values: SignUpValues) => void;
  sendEmailCode: (request: EmailVerificationRequestDTO) => Promise<unknown>;
  verifyEmailCode: (request: EmailVerificationCodeRequestDTO) => Promise<unknown>;
  isSubmitting?: boolean;
}

const SignUpSteps = (props: Props) => {
  const [memberType, setMemberType] = useState<MemberType | null>(null);

  if (memberType) return <SignUpFields {...props} memberType={memberType} />;

  return (
    <fieldset disabled={props.isSubmitting} className="mx-auto w-fit min-w-0">
      <legend className="mb-8 text-left text-2xl font-light">가입 유형을 선택해 주세요</legend>
      <div className="grid auto-cols-[18.75rem] gap-5 @min-[38.75rem]:grid-flow-col">
        {memberTypes.map((type, index) => (
          <MemberTypeCard
            key={type}
            label={MEMBER_TYPE_CONFIG[type].label}
            mascots={MEMBER_TYPE_CONFIG[type].mascots}
            color={MEMBER_TYPE_CONFIG[type].color}
            autoFocus={index === 0}
            onClick={() => setMemberType(type)}
          />
        ))}
      </div>
    </fieldset>
  );
};

const SignUpFields = ({
  memberType,
  onComplete,
  sendEmailCode,
  verifyEmailCode,
  isSubmitting = false,
}: Props & { memberType: MemberType }) => {
  const { numberLabel } = MEMBER_TYPE_CONFIG[memberType];
  const { formState, updateField, formError, validateField, validate } = useSignUpFormState();
  const [position, setPosition] = useState<Position>({ step: STEPS[0], editingField: null });
  const formRef = useRef<HTMLFormElement>(null);
  const { step, editingField } = position;
  const index = STEPS.indexOf(step);
  const nextStep = STEPS[index + 1];
  const activeStep = editingField ?? step;
  const completedSteps = STEPS.slice(0, index);
  const showSummary = (field: EditableField) => completedSteps.includes(field) && editingField !== field;
  const verifyOnSubmit = activeStep === 'email';
  const submitLabel = activeStep === 'password' ? '회원가입' : '다음';

  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>(`#${inputIds[activeStep]}`)?.focus();
  }, [activeStep]);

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
    if (activeStep !== 'password') {
      if (validate([activeStep])) advance();
    } else if (validate()) {
      onComplete({ ...formState, memberType });
    }
  };

  return (
    <form
      ref={formRef}
      aria-busy={isSubmitting}
      noValidate
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-sm flex-col gap-5"
    >
      <fieldset disabled={isSubmitting} className="flex min-w-0 flex-col gap-5">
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
        hidden={activeStep !== 'studentNumber' && !showSummary('studentNumber')}
        className={stepClass}
      >
        <legend className="sr-only">{numberLabel}</legend>
        {showSummary('studentNumber') ? (
          <CompletedFieldButton
            label={numberLabel}
            value={formState.studentNumber}
            onEdit={() => startEditing('studentNumber')}
          />
        ) : (
          <StudentNumberRow
            placeholder={numberLabel}
            value={formState.studentNumber}
            setValue={(value) => updateField('studentNumber', value)}
            error={formError.studentNumber}
            onBlur={() => validateField('studentNumber')}
          />
        )}
      </fieldset>
      <fieldset disabled={isSubmitting} hidden={!verifyOnSubmit && !showSummary('email')} className={stepClass}>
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
      <fieldset disabled={isSubmitting} hidden={activeStep !== 'password'} className={stepClass}>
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
