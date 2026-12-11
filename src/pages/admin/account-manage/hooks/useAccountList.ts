import { useState, type SetStateAction } from 'react';
import { getMemberListParams, INITIAL_ACCOUNT_FILTERS, type AccountFilters } from '../accountManage';

export const useAccountList = () => {
  const [filters, setFilters] = useState<AccountFilters>(INITIAL_ACCOUNT_FILTERS);
  const [page, setPage] = useState(1);
  const params = getMemberListParams(filters, page);
  const updateFilters = (next: SetStateAction<AccountFilters>) => {
    setFilters(next);
    setPage(1);
  };
  return { filters, updateFilters, params, currentPage: page, setPage };
};
