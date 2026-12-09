import { Outlet, useMatches } from 'react-router-dom';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import Header from './Header';
import Footer from './Footer';

import useAuthInit from '@hooks/useAuthInit';
import useScrollToTop from '@hooks/useScrollToTop';

import { Toaster } from '@components/Toaster';
import AxiosInterceptorProvider from '@providers/AxiosInterceptorProvider';
import { SidebarProvider } from './SidebarContext';
import { cn } from '@utils/classname';
import { resolveMainLayout } from '../route/layout';

const MainLayout = () => {
  const { isAuthInit } = useAuthInit();
  const { showHeader, showFooter, background } = resolveMainLayout(useMatches());
  useScrollToTop();

  if (!isAuthInit) return <></>;

  return (
    <AxiosInterceptorProvider>
      <SidebarProvider>
        <div className={cn('flex min-h-dvh min-w-[350px] flex-col', background === 'dark' && 'bg-[#06172f]')}>
          {showHeader && <Header />}
          <div className="flex flex-1 flex-col">
            <Outlet />
          </div>
          {showFooter && <Footer />}
        </div>
      </SidebarProvider>
      <Toaster />
      <ReactQueryDevtools />
    </AxiosInterceptorProvider>
  );
};

export default MainLayout;
