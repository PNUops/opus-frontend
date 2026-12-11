import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import Input from '@components/Input';
import { cn } from '@utils/classname';
import useDebouncedInput from '@hooks/useDebouncedInput';

interface AdminSearchInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}
export const AdminSearchInput = ({ label, placeholder = label, value, onChange, className }: AdminSearchInputProps) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useDebouncedInput(value, onChange);
  const handleClearSearch = () => {
    setSearch('');
    searchInputRef.current?.focus();
  };

  return (
    <div className={cn('group relative min-w-0', className)}>
      <Search
        size={18}
        aria-hidden="true"
        className="group-focus-within:text-mainBlue pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500 transition-colors duration-300 ease-in-out motion-reduce:transition-none"
      />
      <Input
        ref={searchInputRef}
        appearance="admin"
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="hover:border-mainBlue/40 focus:ring-mainBlue/20 w-full pr-11 pl-10 text-sm transition-[border-color,box-shadow] duration-300 ease-in-out focus:ring-2 focus:outline-none motion-reduce:transition-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {search && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={handleClearSearch}
          className={cn(
            'group/clear absolute inset-y-0 right-0',
            'flex w-11 items-center justify-center rounded-md',
            'text-neutral-500 hover:text-neutral-800',
            'transition-colors duration-300 ease-in-out motion-reduce:transition-none',
            'focus-visible:outline-mainBlue focus-visible:outline-2 focus-visible:outline-offset-1',
          )}
        >
          <span
            className={cn(
              'flex size-6 items-center justify-center rounded-full',
              'bg-neutral-100 group-hover/clear:bg-neutral-200',
              'transition-colors duration-300 ease-in-out motion-reduce:transition-none',
            )}
          >
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
};
