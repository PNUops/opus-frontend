import { type FormEvent, useEffect, useRef, useState } from 'react';
import { studentMascot, professorMascot, staffMascot } from '@assets/mascots';
import { Button } from '@components/ui/button';
import type { SignUpRequestDto } from '@dto/signUpDto';
import CompletedFieldButton from '../auth/CompletedFieldButton';
import EmailBlock, { type EmailVerificationActions } from '../auth/EmailBlock';
import PasswordFields from '../auth/PasswordFields';
import StudentNumberRow from '../auth/StudentNumberRow';
import { authFormClass, authPrimaryButtonClass, authStepClass } from '../auth/styles';
import MemberTypeCard, { type MemberTypeCardContent } from './MemberTypeCard';
import NameRow from './NameRow';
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

interface Props extends EmailVerificationActions {
  onComplete: (values: SignUpValues) => void;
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
  const isEmailStep = activeStep === 'email';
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || isEmailStep) return;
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
      className={`${authFormClass} mx-auto max-w-sm`}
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
        className={authStepClass}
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
            id={inputIds.studentNumber}
            placeholder={numberLabel}
            value={formState.studentNumber}
            setValue={(value) => updateField('studentNumber', value)}
            error={formError.studentNumber}
            onBlur={() => validateField('studentNumber')}
          />
        )}
      </fieldset>
      <fieldset disabled={isSubmitting} hidden={!isEmailStep && !showSummary('email')} className={authStepClass}>
        <legend className="sr-only">이메일 인증</legend>
        <EmailBlock
          id={inputIds.email}
          active={isEmailStep}
          email={formState.email}
          isVerified={formState.isEmailVerified}
          onChange={(value) => {
            updateField('email', value);
            updateField('isEmailVerified', false);
          }}
          onVerified={() => {
            updateField('isEmailVerified', true);
            advance();
          }}
          error={formError.email}
          onBlur={() => validateField('email')}
          sendEmailCode={sendEmailCode}
          verifyEmailCode={verifyEmailCode}
        />
        {showSummary('email') && (
          <CompletedFieldButton label="이메일" value={formState.email} onEdit={() => startEditing('email')} />
        )}
      </fieldset>
      <fieldset disabled={isSubmitting} hidden={activeStep !== 'password'} className={authStepClass}>
        <legend className="sr-only">비밀번호</legend>
        <PasswordFields
          id={inputIds.password}
          formState={formState}
          formError={formError}
          updateField={updateField}
          validateField={validateField}
        />
      </fieldset>
      {!isEmailStep && (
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
