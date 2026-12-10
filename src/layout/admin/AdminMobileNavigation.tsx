import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import QueryWrapper from '@providers/QueryWrapper';
import { contestsOption } from '@queries/contest';
import { cn } from '@utils/classname';
import AdminContestSelect from './contest/AdminContestSelect';
import AdminMobileMenuLinks from './AdminMobileMenuLinks';
import logoOpusAdmin from './logo-opus-admin.svg';

const AdminMobileNavigation = ({ contestId }: { contestId: number | null }) => {
  const [openMethod, setOpenMethod] = useState<'closed' | 'pointer' | 'keyboard'>('closed');
  const isOpen = openMethod !== 'closed';
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const { data: contests } = useQuery({ ...contestsOption(), enabled: contestId !== null });
  const hasSelectedContest =
    contestId !== null && (contests?.some((contest) => contest.contestId === contestId) ?? false);
  const cancelHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = null;
  }, []);

  const changeOpen = (nextOpen: boolean) => {
    cancelHoverTimer();
    setOpenMethod(nextOpen ? 'pointer' : 'closed');
  };
  const closeMenu = () => changeOpen(false);
  const closeAndFocusTrigger = () => {
    closeMenu();
    triggerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    cancelHoverTimer();
    setOpenMethod('closed');
    return cancelHoverTimer;
  }, [location.key, cancelHoverTimer]);

  const openOnHover = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || event.buttons !== 0 || isOpen) return;
    cancelHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      setOpenMethod('pointer');
    }, 120);
  };
  const closeOnHoverLeave = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    cancelHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      const focused = panelRef.current?.querySelector(':focus-visible');
      if (!focused) setOpenMethod('closed');
    }, 200);
  };
  const focusFirstLink = () => panelRef.current?.querySelector<HTMLAnchorElement>('a[href]')?.focus();
  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowDown', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.key !== 'ArrowDown' && isOpen) {
      closeMenu();
      return;
    }
    cancelHoverTimer();
    setOpenMethod('keyboard');
    // An already mounted panel (including one opened by hover) needs no deferred focus.
    focusFirstLink();
  };
  return (
    <div className="sticky top-0 z-20 bg-white lg:hidden">
      <Popover open={isOpen} onOpenChange={changeOpen}>
        <PopoverAnchor asChild>
          <div onPointerEnter={cancelHoverTimer} onPointerLeave={closeOnHoverLeave}>
            <nav aria-label="관리자 내비게이션" className="flex min-w-0 items-center gap-3 px-4 py-3 sm:px-8">
              <Link to="/admin" onClick={closeMenu} aria-label="관리자 대시보드로 이동" className="min-w-0">
                <img src={logoOpusAdmin} alt="OPUS Admin" width={112} height={28} className="h-7 w-28 max-w-full" />
              </Link>
              <PopoverTrigger asChild>
                <button
                  ref={triggerRef}
                  id="admin-menu-trigger"
                  type="button"
                  aria-label="관리자 메뉴 열기"
                  aria-controls="admin-mobile-navigation"
                  className="text-mainBlue hover:bg-mainBlue/5 focus-visible:outline-mainBlue inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
                  onPointerEnter={openOnHover}
                  onPointerLeave={cancelHoverTimer}
                  onPointerDown={cancelHoverTimer}
                  onKeyDown={handleTriggerKeyDown}
                >
                  관리 메뉴
                  <ChevronDown aria-hidden className={cn('size-4 transition-transform', isOpen && 'rotate-180')} />
                </button>
              </PopoverTrigger>
            </nav>
            {contestId !== null && (
              <div className="px-4 pb-3 sm:px-8">
                <QueryWrapper loadingStyle="my-0 h-11 rounded-md" errorStyle="min-h-11 text-sm" resetKeys={[contestId]}>
                  <AdminContestSelect contestId={contestId} appearance="navigation" onOpen={closeMenu} />
                </QueryWrapper>
              </div>
            )}
          </div>
        </PopoverAnchor>

        <PopoverContent
          ref={panelRef}
          id="admin-mobile-navigation"
          aria-label="관리자 메뉴"
          align="center"
          sideOffset={0}
          collisionPadding={0}
          className="z-40 max-h-[min(640px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) max-w-full overflow-hidden rounded-none rounded-b-2xl border-0 bg-white p-0 shadow-[0_18px_32px_-20px_rgb(15_23_42/28%)] motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none"
          onPointerEnter={cancelHoverTimer}
          onPointerLeave={closeOnHoverLeave}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (openMethod === 'keyboard') focusFirstLink();
          }}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            closeAndFocusTrigger();
          }}
        >
          <div className="flex max-h-[inherit] flex-col">
            <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-8">
              <h2 className="text-lg font-semibold text-gray-900">관리 메뉴</h2>
              <button
                type="button"
                aria-label="관리자 메뉴 닫기"
                onClick={closeAndFocusTrigger}
                className="hover:bg-whiteGray focus-visible:outline-mainBlue inline-flex size-11 items-center justify-center rounded-md text-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <AdminMobileMenuLinks contestId={hasSelectedContest ? contestId : null} onNavigate={closeMenu} />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default AdminMobileNavigation;
