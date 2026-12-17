import { createElement, lazy, type ComponentType, type FocusEvent, type PointerEvent } from 'react';

const loadProjectDetail = () => import('./ProjectDetailPage');
const LazyDetail = lazy(loadProjectDetail);
let ready: ComponentType | undefined;

// 선행 로드가 끝났으면 첫 렌더에서도 Suspense를 거치지 않는다.
export const ProjectDetail = () => createElement(ready ?? LazyDetail);

let pending: number | undefined;
let started = false;

const preload = () => {
  if (started) return;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;

  started = true;
  void loadProjectDetail()
    .then(({ default: Page }) => {
      ready = Page;
    })
    .catch(() => {
      started = false;
    });
};

// 스크롤이나 화면 전환으로 포인터 아래에 카드가 나타난 경우는 제외한다.
const onPointerMove = ({ pointerType, currentTarget }: PointerEvent<HTMLAnchorElement>) => {
  if (started || pending !== undefined || pointerType !== 'mouse') return;
  pending = window.setTimeout(() => {
    pending = undefined;
    if (currentTarget.isConnected && currentTarget.matches(':hover')) preload();
  }, 100);
};

const onPointerLeave = () => {
  window.clearTimeout(pending);
  pending = undefined;
};

const onFocus = ({ currentTarget }: FocusEvent<HTMLAnchorElement>) => {
  if (currentTarget.matches(':focus-visible')) preload();
};

export const projectDetailLink = (contestId: number, teamId: number) => ({
  to: `/contest/${contestId}/teams/view/${teamId}`,
  onPointerMove,
  onPointerLeave,
  onFocus,
});
