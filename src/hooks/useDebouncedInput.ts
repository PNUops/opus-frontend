import { useEffect, useState } from 'react';
import useDebounce from './useDebounce';

/** 입력은 즉시 표시하고, 마지막 변경만 지연해서 부모에 전달합니다. */
const useDebouncedInput = <T>(value: T, onChange: (value: T) => void, delay = 300) => {
  const [input, setInput] = useState({ source: value, draft: value });

  // 외부 초기화는 즉시 반영합니다. effect에서 동기화하면 이전 입력이 다시 전달될 수 있습니다.
  if (!Object.is(input.source, value)) {
    setInput({ source: value, draft: value });
  }

  const debouncedValue = useDebounce(input.draft, delay);

  useEffect(() => {
    if (Object.is(debouncedValue, input.draft) && !Object.is(debouncedValue, value)) {
      onChange(debouncedValue);
    }
  }, [debouncedValue, input.draft, value, onChange]);

  const updateInput = (draft: T) => setInput((current) => ({ ...current, draft }));

  return [input.draft, updateInput] as const;
};

export default useDebouncedInput;
