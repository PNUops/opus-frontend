import { useState } from 'react';
import { getPasswordFormErrors, initialPasswordFormState, type PasswordFormState } from '../auth/passwordForm';

export const useFindPasswordFormState = () => {
  const [formState, setFormState] = useState(initialPasswordFormState);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const updateField = <K extends keyof PasswordFormState>(key: K, value: PasswordFormState[K]) => {
    setFormState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const errors = getPasswordFormErrors(formState);

  const validate = () => {
    setHasSubmitted(true);
    return Object.keys(errors).length === 0;
  };

  return {
    formState,
    updateField,
    formError: hasSubmitted ? errors : {},
    validate,
  };
};
