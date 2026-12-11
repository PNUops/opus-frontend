import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateMemberQueries } from '@queries/admin/member';
import { useToast } from '@hooks/useToast';
import { getMemberErrorMessage } from '../memberError';
import { getApiErrorStatus } from '@utils/error';

export const useAccountAction = (onComplete: () => void, onConflict: () => Promise<void>) => {
  const client = useQueryClient();
  const toast = useToast();
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState(false);
  const run = async (operation: () => Promise<boolean>) => {
    if (lock.current || unavailable) return;
    lock.current = true;
    setPending(true);
    setError('');
    try {
      if (await operation()) {
        await invalidateMemberQueries(client);
        toast('회원 정보에 변경 사항을 반영했습니다.', 'success');
        onComplete();
      }
    } catch (cause) {
      const status = getApiErrorStatus(cause);
      setError(getMemberErrorMessage(cause));
      if (status === 409) {
        try {
          await onConflict();
        } catch {
          setUnavailable(true);
          setError('최신 정보를 확인하지 못했습니다. 창을 닫고 목록을 다시 조회해 주세요.');
        }
      } else if (status === 401 || status === 403 || status === 404) {
        setUnavailable(true);
        if (status === 404) await invalidateMemberQueries(client);
      }
    } finally {
      lock.current = false;
      setPending(false);
    }
  };
  return { run, pending, error, setError, unavailable };
};
