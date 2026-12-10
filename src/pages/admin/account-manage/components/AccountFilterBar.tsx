import { useRef, type Dispatch, type SetStateAction } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@components/lib/utils';
import Input from '@components/Input';
import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import useDebouncedInput from '@hooks/useDebouncedInput';
import { ACCOUNT_ROLE_OPTIONS, ACCOUNT_STATUS_OPTIONS, type AccountFilters } from '../accountManage';

interface AccountFilterBarProps {
  filters: AccountFilters;
  onChange: Dispatch<SetStateAction<AccountFilters>>;
}

export const AccountFilterBar = ({ filters, onChange }: AccountFilterBarProps) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useDebouncedInput(filters.search, (nextSearch) =>
    onChange((current) => ({ ...current, search: nextSearch })),
  );

  const handleClearSearch = () => {
    setSearch('');
    searchInputRef.current?.focus();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="group relative min-w-0 basis-full sm:flex-1 sm:basis-auto md:max-w-[390px]">
        <Search
          size={18}
          aria-hidden="true"
          className="group-focus-within:text-mainBlue pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500 transition-colors duration-300 ease-in-out motion-reduce:transition-none"
        />
        <Input
          ref={searchInputRef}
          appearance="admin"
          type="search"
          aria-label="회원 이름·학번·이메일 검색"
          placeholder="이름, 학번 또는 이메일 검색"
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
      <AdminFilterSelect
        label={ACCOUNT_STATUS_OPTIONS.find((option) => option.value === filters.status)!.label}
        value={filters.status}
        options={ACCOUNT_STATUS_OPTIONS}
        onChange={(status) => onChange((current) => ({ ...current, status }))}
        className="flex-1 sm:flex-none"
      />
      <AdminFilterSelect
        label={ACCOUNT_ROLE_OPTIONS.find((option) => option.value === filters.role)!.label}
        value={filters.role}
        options={ACCOUNT_ROLE_OPTIONS}
        onChange={(role) => onChange((current) => ({ ...current, role }))}
        className="flex-1 sm:flex-none"
      />
    </div>
  );
};
