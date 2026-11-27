import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AccountFilterBar } from '../../../src/pages/admin/account-manage/components/AccountFilterBar';
import { useAccountList } from '../../../src/pages/admin/account-manage/hooks/useAccountList';
import type { Account } from '../../../src/pages/admin/account-manage/accountManage';

const accounts: Account[] = Array.from({ length: 25 }, (_, index) => ({
  memberId: index + 1,
  name: 'Alice',
  email: `alice${index}@example.com`,
  status: 'active',
  roleType: 'ROLE_회원',
}));

const Harness = () => {
  const list = useAccountList(accounts);
  const [changes, setChanges] = useState(0);
  const [visible, setVisible] = useState(true);

  return (
    <div className="fixed inset-0 z-40 bg-white p-8">
      {visible && (
        <AccountFilterBar
          filters={list.filters}
          onChange={(next) => {
            setChanges((count) => count + 1);
            list.updateFilters(next);
          }}
        />
      )}
      <output data-testid="applied">{JSON.stringify(list.filters)}</output>
      <output data-testid="changes">{changes}</output>
      <output data-testid="page">{list.currentPage}</output>
      <button onClick={() => list.setPage(2)}>Next page</button>
      <button onClick={() => list.updateFilters({ search: '', statuses: [], roles: [] })}>External reset</button>
      <button onClick={() => setVisible(false)}>Unmount filters</button>
    </div>
  );
};

export const mount = () => {
  const host = document.createElement('div');
  document.body.append(host);
  createRoot(host).render(
    <StrictMode>
      <Harness />
    </StrictMode>,
  );
};
