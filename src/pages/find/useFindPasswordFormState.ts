import { useState } from 'react';
import { getPasswordFormErrors, initialPasswordFormState } from '../auth/passwordForm';

export const useFindPasswordFormState = () => {
  const [formState, setFormState] = useState(initialPasswordFormState);
  const [editingEmail, setEditingEmail] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const changeEmail = (email: string) => {
    setFormState({ ...initialPasswordFormState, email });
    setHasSubmitted(false);
  };

  const confirmEmail = () => {
    setFormState((prev) => ({ ...prev, isEmailVerified: true }));
    setEditingEmail(false);
  };

  const updateField = (key: 'password' | 'passwordConfirm', value: string) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const errors = getPasswordFormErrors(formState);

  const validate = () => {
    setHasSubmitted(true);
    return Object.keys(errors).length === 0;
  };

  return {
    formState,
    isEmailStep: !formState.isEmailVerified || editingEmail,
    editEmail: () => setEditingEmail(true),
    changeEmail,
    confirmEmail,
    updateField,
    formError: hasSubmitted ? errors : {},
    validate,
  };
};
