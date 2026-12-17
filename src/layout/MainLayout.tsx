import { Outlet, useMatches } from 'react-router-dom';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import Header from './Header';
import Footer from './Footer';

import useAuthInit from '@hooks/useAuthInit';
import useScrollToTop from '@hooks/useScrollToTop';

import { Toaster } from '@components/Toaster';
import AxiosInterceptorProvider from '@providers/AxiosInterceptorProvider';
import { cn } from '@utils/classname';
import { resolveMainLayout } from '../route/layout';

const MainLayout = () => {
  const { isAuthInit } = useAuthInit();
  const { showHeader, showFooter, background } = resolveMainLayout(useMatches());
  useScrollToTop();

  if (!isAuthInit) return <></>;

  return (
    <AxiosInterceptorProvider>
      <div className={cn('flex min-h-dvh min-w-[350px] flex-col', background === 'dark' && 'bg-[#06172f]')}>
        {showHeader && <Header />}
        <div
          className={cn(
            'flex flex-1 flex-col',
            showHeader &&
              'min-h-[calc(100dvh-var(--spacing-footer))] sm:min-h-[calc(100dvh-var(--spacing-header)-var(--spacing-footer))]',
            // 푸터가 없는 인증 화면도 로딩 중에는 일반 페이지와 같은 높이를 사용한다.
            showHeader && !showFooter && 'has-[[data-deferred]]:flex-none',
          )}
        >
          <Outlet />
        </div>
        {showFooter && <Footer />}
      </div>
      <Toaster />
      <ReactQueryDevtools />
    </AxiosInterceptorProvider>
  );
};

export default MainLayout;
