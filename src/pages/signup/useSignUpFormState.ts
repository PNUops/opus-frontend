import { useState } from 'react';
import { getRequiredInputError } from '@utils/requiredInput';
import { getPasswordFormErrors, initialPasswordFormState, type PasswordFormState } from '../auth/passwordForm';

export interface SignUpFormState extends PasswordFormState {
  name: string;
  studentNumber: string;
}
const SIGN_UP_FIELDS = ['name', 'studentNumber', 'email', 'password', 'passwordConfirm'] as const;
type SignUpField = (typeof SIGN_UP_FIELDS)[number];
type SignUpFormError = Partial<Record<SignUpField, string>>;

const initialFormState: SignUpFormState = {
  name: '',
  studentNumber: '',
  ...initialPasswordFormState,
};

const getErrors = (formState: SignUpFormState, requireEmailVerification = true): SignUpFormError => {
  const errors: SignUpFormError = getPasswordFormErrors(formState, requireEmailVerification);
  for (const field of ['name', 'studentNumber'] as const) {
    const requiredError = getRequiredInputError(formState[field]);
    if (requiredError) errors[field] = requiredError;
  }
  return errors;
};

export const useSignUpFormState = () => {
  const [formState, setFormState] = useState(initialFormState);
  const [editedFields, setEditedFields] = useState<Partial<Record<SignUpField, boolean>>>({});
  const [touchedFields, setTouchedFields] = useState<Partial<Record<SignUpField, boolean>>>({});
  const [submittedFields, setSubmittedFields] = useState<Partial<Record<SignUpField, boolean>>>({});

  const errors = getErrors(formState, Boolean(submittedFields.email));
  const formError: SignUpFormError = {};
  for (const field of SIGN_UP_FIELDS) {
    if (errors[field] && (submittedFields[field] || touchedFields[field])) formError[field] = errors[field];
  }

  const updateField = <K extends keyof SignUpFormState>(key: K, value: SignUpFormState[K]) => {
    if (key !== 'isEmailVerified' && value !== formState[key]) {
      setEditedFields((prev) => ({ ...prev, [key]: true }));
    }
    setFormState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const validateField = (field: SignUpField) => {
    if (!editedFields[field] && !formState[field].trim()) return;
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const validate = (fields: readonly SignUpField[] = SIGN_UP_FIELDS) => {
    setSubmittedFields((prev) => ({ ...prev, ...Object.fromEntries(fields.map((field) => [field, true])) }));
    const errors = getErrors(formState);
    return fields.every((field) => !errors[field]);
  };

  return {
    formState,
    updateField,
    formError,
    validateField,
    validate,
  };
};
