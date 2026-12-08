import { useState, type SetStateAction } from 'react';
import { useQuery } from '@tanstack/react-query';
import { membersOption } from '@queries/admin/member';
import { getMemberListParams, INITIAL_ACCOUNT_FILTERS, type AccountFilters } from '../accountManage';

export const useAccountList = () => {
  const [filters, setFilters] = useState<AccountFilters>(INITIAL_ACCOUNT_FILTERS);
  const [page, setPage] = useState(1);
  const params = getMemberListParams(filters, page);
  const query = useQuery(membersOption(params));
  const totalPages = query.data?.totalPages ?? 0;

  if (query.isSuccess && page > Math.max(1, totalPages)) setPage(Math.max(1, totalPages));
  const updateFilters = (next: SetStateAction<AccountFilters>) => {
    setFilters(next);
    setPage(1);
  };
  return { filters, updateFilters, query, params, currentPage: page, totalPages, setPage };
};
