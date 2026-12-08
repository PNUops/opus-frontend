import { Outlet, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import Header from './Header';
import Footer from './Footer';

import useAuthInit from '@hooks/useAuthInit';
import useScrollToTop from '@hooks/useScrollToTop';

import { Toaster } from '@components/Toaster';
import AxiosInterceptorProvider from '@providers/AxiosInterceptorProvider';
import { SidebarProvider } from './SidebarContext';
import { cn } from '@utils/classname';

const MainLayout = () => {
  const { isAuthInit } = useAuthInit();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isHomeRoute = location.pathname === '/';
  const isProjectDetailRoute = /^\/contest\/[^/]+\/teams\/view\/[^/]+\/?$/.test(location.pathname);
  const isAuthRoute = ['/signin', '/signup'].includes(location.pathname.replace(/\/+$/, ''));
  const shouldFillViewport = isProjectDetailRoute || isAuthRoute;
  useScrollToTop();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollbarGutter;
    const previousGutterMode = root.dataset.scrollbarGutter;
    root.style.scrollbarGutter = isAuthRoute ? 'auto' : 'stable';
    root.dataset.scrollbarGutter = isAuthRoute ? 'auto' : 'stable';
    return () => {
      root.style.scrollbarGutter = previous;
      if (previousGutterMode === undefined) delete root.dataset.scrollbarGutter;
      else root.dataset.scrollbarGutter = previousGutterMode;
    };
  }, [isAuthRoute]);

  if (!isAuthInit) return <></>;

  return (
    <AxiosInterceptorProvider>
      <SidebarProvider>
        <div
          className={cn(
            isAdminRoute ? 'min-w-0' : 'min-w-[350px]',
            shouldFillViewport && 'flex min-h-svh flex-col',
            isHomeRoute && 'min-h-dvh bg-[#06172f]',
          )}
        >
          <Header />
          <div className={shouldFillViewport ? 'flex-1' : undefined}>
            <Outlet />
          </div>
          {!isAdminRoute && <Footer />}
        </div>
      </SidebarProvider>
      <Toaster />
      <ReactQueryDevtools />
    </AxiosInterceptorProvider>
  );
};

export default MainLayout;
