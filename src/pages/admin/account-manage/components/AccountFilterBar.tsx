import { useState, type Dispatch, type SetStateAction } from 'react';
import { RefreshCw } from 'lucide-react';
import { AdminSearchInput } from '@components/admin/AdminSearchInput';
import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import { Button } from '@components/ui/button';
import {
  ACCOUNT_ROLE_OPTIONS,
  ACCOUNT_STATUS_OPTIONS,
  INITIAL_ACCOUNT_FILTERS,
  type AccountFilters,
} from '../accountManage';

interface AccountFilterBarProps {
  filters: AccountFilters;
  onChange: Dispatch<SetStateAction<AccountFilters>>;
}

const selectClassName = 'min-w-0 flex-1 gap-1 px-2 text-sm sm:min-w-[140px] sm:flex-none sm:gap-3 sm:px-3';

export const AccountFilterBar = ({ filters, onChange }: AccountFilterBarProps) => {
  const [searchKey, setSearchKey] = useState(0);
  const isWithdrawn = filters.status === 'WITHDRAWN';
  const hasRole = filters.role !== '';
  const resetFilters = () => {
    // Also discard any search draft that has not reached the list filters yet.
    setSearchKey((key) => key + 1);
    onChange(INITIAL_ACCOUNT_FILTERS);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <AdminSearchInput
        key={searchKey}
        label="회원 이름·학번·이메일 검색"
        placeholder="이름, 학번 또는 이메일 검색"
        className="basis-full sm:flex-1 sm:basis-auto md:max-w-[390px]"
        value={filters.search}
        onChange={(search) => onChange((current) => ({ ...current, search }))}
      />
      <AdminFilterSelect
        value={filters.status}
        options={ACCOUNT_STATUS_OPTIONS.map((option) => ({
          ...option,
          disabled: option.value === 'WITHDRAWN' && hasRole,
        }))}
        onChange={(status) => onChange((current) => ({ ...current, status }))}
        className={selectClassName}
      />
      <AdminFilterSelect
        value={filters.role}
        disabled={isWithdrawn}
        options={ACCOUNT_ROLE_OPTIONS}
        onChange={(role) => onChange((current) => ({ ...current, role }))}
        className={selectClassName}
      />
      <Button
        variant="unstyled"
        onClick={resetFilters}
        aria-label="필터 초기화"
        title="필터 초기화"
        className="border-lightGray hover:bg-whiteGray flex size-11 shrink-0 items-center justify-center rounded-md border text-neutral-600"
      >
        <RefreshCw size={16} aria-hidden />
      </Button>
    </div>
  );
};
