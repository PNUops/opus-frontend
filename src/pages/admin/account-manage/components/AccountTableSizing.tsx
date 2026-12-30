import type { ReactNode } from 'react';
import { TableSizing } from '@components/ui/table-sizing';

const minimum = { name: 84, email: 120, studentId: 112, roles: 108 };
// Number, status, joined date and actions.
const fixedWidth = 64 + 96 + 112 + 96;
const getDefaults = (available: number) => {
  const name = Math.round(available * 0.11);
  const roles = Math.round(available * 0.17);
  return { name, roles, studentId: 112, email: available - fixedWidth - 112 - name - roles };
};

export const AccountTableSizing = ({ children }: { children: ReactNode }) => (
  <TableSizing minWidth={860} fixedWidth={fixedWidth} minimum={minimum} getDefaults={getDefaults}>
    {children}
  </TableSizing>
);
