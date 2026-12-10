import type { Dispatch, SetStateAction } from 'react';
import { AdminSearchInput } from '@components/admin/AdminSearchInput';
import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import { ACCOUNT_ROLE_OPTIONS, ACCOUNT_STATUS_OPTIONS, type AccountFilters } from '../accountManage';

interface AccountFilterBarProps {
  filters: AccountFilters;
  onChange: Dispatch<SetStateAction<AccountFilters>>;
}

export const AccountFilterBar = ({ filters, onChange }: AccountFilterBarProps) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <AdminSearchInput
        label="회원 이름·학번·이메일 검색"
        placeholder="이름, 학번 또는 이메일 검색"
        className="basis-full sm:flex-1 sm:basis-auto md:max-w-[390px]"
        value={filters.search}
        onChange={(search) => onChange((current) => ({ ...current, search }))}
      />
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
