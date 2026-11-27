import { useEffect, useState } from 'react';

/** 마지막 값 변경 후 delay(ms)가 지나면 반영합니다. 변경·해제 시 이전 타이머를 취소합니다. */
const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
