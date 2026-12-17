import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { mainStatsOption } from '@queries/statistics';
import QueryWrapper from '@providers/QueryWrapper';
import CurrentContestSection, { ContestGridError, ContestGridSkeleton } from './CurrentContestSection';
import Masthead from './Masthead';
import ArchiveProjectSection, { ArchiveProjectError, ArchiveProjectSkeleton } from './ArchiveProjectSection';
import LiveIndexView, { LiveIndexError, LiveIndexSkeleton } from './LiveIndexView';
import MainViewTransition, { type MainViewTransitionDirection } from './MainViewTransition';
import './EditorialHome.css';
import './LiveIndex.css';
import { Button } from '@components/ui/button';

type MainView = 'default' | 'live-index';

const VIEW_SWAP_DELAY = 450;
const VIEW_TRANSITION_DURATION = 900;

const MainPage = () => {
  const queryClient = useQueryClient();
  const contestSectionRef = useRef<HTMLDivElement>(null);
  const viewButtonRef = useRef<HTMLButtonElement>(null);
  const pendingViewFocusRef = useRef(false);
  const previousScrollPositionRef = useRef(0);
  const swapTimerRef = useRef<number | undefined>(undefined);
  const transitionTimerRef = useRef<number | undefined>(undefined);
  const [view, setView] = useState<MainView>('default');
  const [transitionDirection, setTransitionDirection] = useState<MainViewTransitionDirection | null>(null);
  const [transitionTop, setTransitionTop] = useState(0);

  useEffect(
    () => () => {
      window.clearTimeout(swapTimerRef.current);
      window.clearTimeout(transitionTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!pendingViewFocusRef.current || transitionDirection !== null) return;

    viewButtonRef.current?.focus({ preventScroll: true });
    pendingViewFocusRef.current = false;
  }, [view, transitionDirection]);

  const scrollToRegion = (behavior: ScrollBehavior) => {
    contestSectionRef.current?.scrollIntoView({ behavior, block: 'start' });
  };

  const moveToView = (nextView: MainView, returnToContest = false) => {
    if (nextView === view || transitionDirection) return;

    pendingViewFocusRef.current = true;

    const showStats = nextView === 'live-index';
    if (showStats) {
      previousScrollPositionRef.current = window.scrollY;
      void queryClient.prefetchQuery(mainStatsOption);
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const updateView = () => {
      setView(nextView);
      if (showStats && !reduceMotion) return;

      window.requestAnimationFrame(() => {
        if (showStats || returnToContest) {
          scrollToRegion(reduceMotion ? 'auto' : 'smooth');
        } else {
          window.scrollTo({ top: previousScrollPositionRef.current, behavior: 'auto' });
        }
      });
    };

    if (reduceMotion) return updateView();

    const regionTop = contestSectionRef.current?.getBoundingClientRect().top ?? 0;
    setTransitionTop(Math.max(0, Math.min(window.innerHeight, regionTop)));
    setTransitionDirection(showStats ? 'forward' : 'backward');
    swapTimerRef.current = window.setTimeout(updateView, VIEW_SWAP_DELAY);
    transitionTimerRef.current = window.setTimeout(() => {
      setTransitionDirection(null);
      if (showStats) window.requestAnimationFrame(() => scrollToRegion('smooth'));
    }, VIEW_TRANSITION_DURATION);
  };

  const handleExploreContests = () => {
    if (view === 'live-index') {
      moveToView('default', true);
      return;
    }

    scrollToRegion('smooth');
  };

  return (
    <main className="opus-home">
      <Masthead
        onExploreContests={handleExploreContests}
        statisticsAction={
          view === 'default' && (
            <Button
              variant="unstyled"
              ref={viewButtonRef}
              className="opus-live-index-trigger shadow-[0_8px_24px_rgba(0,10,31,0.24)] [--button-accent:var(--opus-home-cyan)]"
              onClick={() => moveToView('live-index')}
              disabled={transitionDirection !== null}
            >
              숫자로 보는 OPUS <span aria-hidden="true">↗</span>
            </Button>
          )
        }
      />

      <div ref={contestSectionRef} className="opus-main-view-region">
        {view === 'default' ? (
          <>
            <QueryWrapper
              loadingFallback={<ContestGridSkeleton />}
              errorFallback={(props) => <ContestGridError {...props} />}
            >
              <CurrentContestSection />
            </QueryWrapper>

            <QueryWrapper
              loadingFallback={<ArchiveProjectSkeleton />}
              errorFallback={(props) => <ArchiveProjectError {...props} />}
            >
              <ArchiveProjectSection />
            </QueryWrapper>
          </>
        ) : (
          <section className="opus-live-index-shell" aria-label="OPUS Live Index">
            <Button
              variant="unstyled"
              ref={viewButtonRef}
              className="opus-live-index__back [--button-accent:var(--opus-home-cyan)]"
              onClick={() => moveToView('default')}
              disabled={transitionDirection !== null}
            >
              <span aria-hidden="true">←</span> 콘텐츠로 돌아가기
            </Button>
            <QueryWrapper
              loadingFallback={<LiveIndexSkeleton />}
              errorFallback={(props) => <LiveIndexError {...props} />}
            >
              <LiveIndexView />
            </QueryWrapper>
          </section>
        )}
      </div>

      {transitionDirection && <MainViewTransition direction={transitionDirection} top={transitionTop} />}
    </main>
  );
};

export default MainPage;
