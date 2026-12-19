import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import Spinner from '@components/Spinner';
import { Button } from '@components/ui/button';
import { cn } from '@utils/classname';

interface FallbackProps {
  loadingMessage?: string;
  onCancel?: () => void;
  tone?: 'default' | 'editorial';
}

interface DeferredContentProps extends FallbackProps {
  children: ReactNode;
  loadingFallback?: ReactNode;
  resetKeys?: unknown[];
}

const SPINNER_DELAY_MS = 1000;

const DeferredFallback = ({
  isError = false,
  loadingMessage,
  onCancel,
  tone = 'default',
}: FallbackProps & { isError?: boolean }) => (
  <div
    data-deferred=""
    role={isError ? 'alert' : 'status'}
    className={cn(
      'flex min-h-40 flex-1 flex-col items-center justify-center gap-3 px-4 py-6 text-center',
      tone === 'editorial' ? 'text-white' : 'text-neutral-900',
    )}
  >
    {isError ? (
      <>
        <p className="text-base font-medium break-keep">화면을 불러오지 못했어요.</p>
        <p
          className={cn(
            'text-sm leading-relaxed break-keep',
            tone === 'editorial' ? 'text-white/75' : 'text-neutral-600',
          )}
        >
          연결 상태를 확인한 뒤 새로고침해 주세요.
        </p>
      </>
    ) : (
      <>
        <Spinner size={24} className={cn('m-0', tone === 'editorial' && 'text-white')} />
        <p
          className={cn(
            'text-sm leading-relaxed break-keep',
            tone === 'editorial' ? 'text-white/75' : 'text-neutral-600',
          )}
        >
          {loadingMessage}
        </p>
      </>
    )}
    {(isError || onCancel) && (
      <div className="flex flex-wrap justify-center gap-2">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} className="text-foreground min-h-11">
            취소
          </Button>
        )}
        {isError && (
          <Button
            onClick={() => window.location.reload()}
            className="bg-mainBlue hover:bg-mainBlue/90 min-h-11 [--button-accent:var(--color-mainBlue)]"
          >
            새로고침
          </Button>
        )}
      </div>
    )}
  </div>
);

const DelayedFallback = (props: FallbackProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), SPINNER_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // 표시를 기다리는 동안에도 레이아웃의 본문 높이를 유지한다.
  return visible ? <DeferredFallback {...props} /> : <div data-deferred="" className="min-h-40 flex-1" />;
};

const DeferredContent = ({
  children,
  resetKeys,
  loadingMessage = '화면을 준비하고 있어요.',
  onCancel,
  tone,
  loadingFallback = onCancel ? (
    <DeferredFallback loadingMessage={loadingMessage} onCancel={onCancel} tone={tone} />
  ) : (
    <DelayedFallback loadingMessage={loadingMessage} tone={tone} />
  ),
}: DeferredContentProps) => {
  return (
    <ErrorBoundary resetKeys={resetKeys} fallback={<DeferredFallback isError onCancel={onCancel} tone={tone} />}>
      <Suspense fallback={loadingFallback}>{children}</Suspense>
    </ErrorBoundary>
  );
};

export default DeferredContent;
