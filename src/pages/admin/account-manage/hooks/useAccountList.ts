import { useState, type SetStateAction } from 'react';
import { getAccountListPage, type Account, type AccountFilters } from '../accountManage';

export const useAccountList = (accounts: readonly Account[]) => {
  const [filters, setFilters] = useState<AccountFilters>({ search: '', statuses: [], roles: [] });
  const [page, setPage] = useState(1);

  const updateFilters = (nextFilters: SetStateAction<AccountFilters>) => {
    setFilters(nextFilters);
    setPage(1);
  };

  return {
    ...getAccountListPage(accounts, filters, page),
    filters,
    updateFilters,
    setPage,
  };
};
