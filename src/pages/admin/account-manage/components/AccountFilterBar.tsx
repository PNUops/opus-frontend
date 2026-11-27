import { useRef, type Dispatch, type SetStateAction } from 'react';
import { Search, X } from 'lucide-react';
import Input from '@components/Input';
import { AdminMultiSelectFilter } from '@components/admin/AdminMultiSelectFilter';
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
          aria-label="회원 이름 또는 이메일 검색"
          // CHECK: 쿼리 파라미터 확인
          placeholder="이름 또는 이메일로 검색"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="hover:border-mainBlue/40 focus:ring-mainBlue/20 w-full pr-11 pl-10 text-sm transition-[border-color,box-shadow] duration-300 ease-in-out focus:ring-2 focus:outline-none motion-reduce:transition-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {search && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => {
              setSearch('');
              searchInputRef.current?.focus();
            }}
            className="group/clear focus-visible:outline-mainBlue absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-neutral-500 transition-colors duration-300 ease-in-out hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-1 motion-reduce:transition-none"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-neutral-100 transition-colors duration-300 ease-in-out group-hover/clear:bg-neutral-200 motion-reduce:transition-none">
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <AdminMultiSelectFilter
        label="계정 상태"
        values={filters.statuses}
        options={ACCOUNT_STATUS_OPTIONS}
        onChange={(statuses) => onChange((current) => ({ ...current, statuses }))}
      />
      <AdminMultiSelectFilter
        label="서비스 역할"
        values={filters.roles}
        options={ACCOUNT_ROLE_OPTIONS}
        onChange={(roles) => onChange((current) => ({ ...current, roles }))}
      />
    </div>
  );
};
