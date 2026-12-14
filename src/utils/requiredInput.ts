export const getRequiredInputError = (value: string) => (value.trim() ? undefined : '필수 입력 항목입니다.');
