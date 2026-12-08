import axios from 'axios';
import { getApiErrorMessage } from '@utils/error';

export const getMemberErrorStatus = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

export const getMemberErrorMessage = (error: unknown) => {
  const status = getMemberErrorStatus(error);
  const messages: Record<number, string> = {
    400: '입력값을 확인해 주세요.',
    401: '인증이 만료되었습니다. 다시 로그인해 주세요.',
    403: '이 작업을 수행할 관리자 권한이 없습니다.',
    404: '대상 회원을 찾을 수 없습니다.',
    409: '회원 정보 또는 배정이 변경되었습니다. 최신 정보를 확인하고 다시 시도해 주세요.',
  };
  const fallback = messages[status ?? 0] ?? '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  return status === 401 ? fallback : getApiErrorMessage(error, fallback);
};
