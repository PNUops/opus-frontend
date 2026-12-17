import type { IndexRouteObject, NonIndexRouteObject } from 'react-router-dom';

export interface MainLayoutOptions {
  showHeader: boolean;
  showFooter: boolean;
  background: 'default' | 'dark';
}

export interface AppRouteHandle {
  layout?: Partial<MainLayoutOptions>;
  adminSidebar?: 'contest';
}

type AppIndexRouteObject = Omit<IndexRouteObject, 'handle'> & {
  handle?: AppRouteHandle;
};

type AppNonIndexRouteObject = Omit<NonIndexRouteObject, 'handle' | 'children'> & {
  handle?: AppRouteHandle;
  children?: AppRouteObject[];
};

export type AppRouteObject = AppIndexRouteObject | AppNonIndexRouteObject;

export const DEFAULT_MAIN_LAYOUT: Readonly<MainLayoutOptions> = {
  showHeader: true,
  showFooter: true,
  background: 'default',
};

export const resolveMainLayout = (matches: ReadonlyArray<{ handle: unknown }>): MainLayoutOptions => {
  const layout = { ...DEFAULT_MAIN_LAYOUT };

  for (const match of matches) {
    const overrides = (match.handle as AppRouteHandle | undefined)?.layout;
    layout.showHeader = overrides?.showHeader ?? layout.showHeader;
    layout.showFooter = overrides?.showFooter ?? layout.showFooter;
    layout.background = overrides?.background ?? layout.background;
  }

  return layout;
};
