import { ReactNode, Suspense } from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Skeleton } from '@components/ui/skeleton';
import { cn } from '@components/lib/utils';
import { AdminActionButton } from '@components/admin';
import { useAdminUi } from '@components/admin/AdminUiContext';

interface QueryWrapperProps {
  children: ReactNode;
  loadingStyle?: string;
  errorStyle?: string;
  getErrorMessage?: (error: unknown) => string;
  loadingFallback?: ReactNode;
  errorFallback?: (props: FallbackProps) => ReactNode;
  resetKeys?: unknown[];
}

/**
 * Suspense와 ErrorBoundary를 결합하여 useSuspenseQuery의 로딩 및 에러 상태를 처리하는 Wrapper 컴포넌트입니다.
 *
 * @component
 * @example
 * ```tsx
 * <QueryWrapper loadingStyle="h-32" errorStyle="h-32">
 *   {useSuspenseQuery 사용하는 컴포넌트}
 * </QueryWrapper>
 * ```
 *
 * @param {ReactNode} children - useSuspenseQuery를 사용하는 자식 컴포넌트
 * @param {string} [loadingStyle] - 기본 로딩 UI(스켈레톤)에 적용할 Tailwind CSS 클래스
 * @param {string} [errorStyle] - 기본 에러 UI 컨테이너에 적용할 Tailwind CSS 클래스
 * @param {QueryWrapperProps['getErrorMessage']} [getErrorMessage] - 기본 에러 UI에 표시할 메시지를 반환하는 함수
 * @param {ReactNode} [loadingFallback] - 기본 로딩 UI 대신 사용할 커스텀 로딩 컴포넌트
 * @param {(props: FallbackProps) => ReactNode} [errorFallback] - 기본 에러 UI 대신 사용할 커스텀 에러 컴포넌트
 * @param {unknown[]} [resetKeys] - 검색 조건 등이 바뀌면 오류 경계를 초기화할 값
 */

const QueryWrapper = ({
  children,
  loadingStyle,
  errorStyle,
  getErrorMessage,
  loadingFallback = <Skeleton className={cn('my-3 flex w-full rounded-none', loadingStyle)} />,
  errorFallback = (props) => (
    <ErrorFallback {...props} message={getErrorMessage?.(props.error)} className={errorStyle} />
  ),
  resetKeys,
}: QueryWrapperProps) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary onReset={reset} fallbackRender={errorFallback} resetKeys={resetKeys}>
          <Suspense fallback={loadingFallback}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};

export default QueryWrapper;

const ErrorFallback = ({
  resetErrorBoundary,
  className,
  message = '데이터 조회 중 오류가 발생했습니다.',
}: FallbackProps & { className?: string; message?: string }) => {
  const isAdminUi = useAdminUi();
  return (
    <div className={cn('flex flex-col flex-wrap items-center justify-center gap-4', className)}>
      <p role="alert" className={isAdminUi ? 'text-destructive text-sm leading-6' : 'text-mainRed font-bold'}>
        {message}
      </p>
      <AdminActionButton variant={'outline'} onClick={() => resetErrorBoundary()}>
        다시 시도
      </AdminActionButton>
    </div>
  );
};
