import type { Key, ReactNode } from 'react';
import { useMediaQuery } from '@react-hookz/web';
import { Skeleton } from '@components/ui/skeleton';
import { TableScrollArea } from '@components/ui/table-scroll-area';
import { AdminTable } from './AdminTable';
import { cn } from '@utils/classname';

export interface AdminListColumn<T> {
  key: string;
  label: string;
  header?: ReactNode;
  render: (item: T) => ReactNode;
  className?: string;
}

interface AdminResponsiveListProps<T> {
  label: string;
  loading?: boolean;
  items: readonly T[];
  getKey: (item: T) => Key;
  columns: readonly AdminListColumn<T>[];
  primaryKey: string;
  actions?: (item: T) => ReactNode;
  pinActions?: 'compact' | 'always';
  emptyText: string;
  tableClassName?: string;
  compactLayout?: 'list' | 'table';
}

type SkeletonProps<T> = Pick<
  AdminResponsiveListProps<T>,
  'columns' | 'primaryKey' | 'label' | 'compactLayout' | 'pinActions' | 'tableClassName'
> & { hasActions?: boolean };

export const AdminListSkeleton = <T,>({ columns, hasActions, ...layout }: SkeletonProps<T>) => (
  <div role="status">
    <span className="sr-only">{layout.label}을 불러오는 중입니다.</span>
    <div inert>
      <ListContent
        {...layout}
        loading
        items={[1, 2, 3, 4, 5]}
        getKey={(row) => row}
        columns={columns.map(({ key, label, className }) => ({
          key,
          label,
          className,
          render: () => <Skeleton className="h-4 w-full max-w-24" />,
        }))}
        emptyText=""
        actions={
          hasActions
            ? () => (
                <div className="flex h-11 items-center">
                  <Skeleton className="size-5" />
                </div>
              )
            : undefined
        }
      />
    </div>
  </div>
);

export const AdminResponsiveList = <T,>({ loading, ...props }: AdminResponsiveListProps<T>) =>
  loading ? <AdminListSkeleton {...props} hasActions={!!props.actions} /> : <ListContent {...props} />;

const ListContent = <T,>({
  label,
  loading,
  items,
  getKey,
  columns,
  primaryKey,
  actions,
  pinActions,
  emptyText,
  tableClassName,
  compactLayout = 'list',
}: AdminResponsiveListProps<T>) => {
  const isCompact = useMediaQuery('(max-width: 1023px)');
  const primary = columns.find((column) => column.key === primaryKey);
  const pinned = pinActions === 'always' || (pinActions === 'compact' && isCompact);
  const actionPosition = pinned && 'sticky right-0 z-10';

  if (isCompact && compactLayout === 'list') {
    if (items.length === 0) return <p className="py-10 text-center text-sm text-neutral-600">{emptyText}</p>;
    return (
      <ul aria-label={label} className="border-lightGray divide-lightGray divide-y border-y">
        {items.map((item) => (
          <li key={getKey(item)} className="flex min-w-0 flex-col gap-4 py-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 flex-1 text-base leading-6 font-medium break-words text-neutral-900">
                {primary?.render(item)}
              </h3>
              {actions && <div className="flex shrink-0 items-center gap-2">{actions(item)}</div>}
            </div>
            <dl className="grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 text-sm leading-6">
              {columns
                .filter((column) => column.key !== primaryKey)
                .map((column) => (
                  <div key={column.key} className="contents">
                    <dt className="text-neutral-600">{column.label}</dt>
                    <dd className="min-w-0 break-words text-neutral-900">{column.render(item)}</dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
    );
  }

  const table = (
    <AdminTable className={cn('min-w-[860px]', tableClassName)}>
      <caption className="sr-only">{label}</caption>
      <thead className="bg-whiteGray">
        <tr className="border-lightGray border-b">
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={cn('px-4 py-3 text-left font-medium whitespace-nowrap', column.className)}
            >
              {column.header ?? column.label}
            </th>
          ))}
          {actions && (
            <th
              scope="col"
              className={cn('px-4 py-3 text-center font-medium', actionPosition, pinned && 'bg-whiteGray')}
            >
              작업
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td colSpan={columns.length + Number(!!actions)} className="py-12 text-center text-neutral-600">
              {emptyText}
            </td>
          </tr>
        ) : (
          items.map((item) => (
            <tr key={getKey(item)} className="border-lightGray border-b last:border-b-0">
              {columns.map((column) => (
                <td key={column.key} className={cn('px-4 py-4 text-neutral-800', column.className)}>
                  {column.render(item)}
                </td>
              ))}
              {actions && (
                <td className={cn('px-4 py-4', actionPosition, pinned && 'bg-white')}>
                  <div className="flex items-center justify-center gap-2">{actions(item)}</div>
                </td>
              )}
            </tr>
          ))
        )}
      </tbody>
    </AdminTable>
  );
  return compactLayout === 'table' && !loading ? (
    <TableScrollArea label={label}>{table}</TableScrollArea>
  ) : (
    <div className="max-w-full min-w-0 overflow-x-auto">{table}</div>
  );
};
