import { lazy, type ComponentType, type ReactNode } from 'react';
import DeferredContent from '@components/DeferredContent';
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';

import MainLayout from '@layout/MainLayout';
import AuthLayout from '@layout/AuthLayout';

import ContestPageSkeleton from '@pages/contest/ContestPageSkeleton';
import ProjectDetailPageSkeleton from '@pages/project-viewer/ProjectDetailPageSkeleton';
import { ProjectDetail } from '@pages/project-viewer/projectDetailLink';
import MainPage from '@pages/main/MainPage';
import FullContainerLayout from '@layout/FullContainerLayout';
import AdminLayout from '@layout/admin/AdminLayout';
import AdminContestLayout from '@layout/admin/contest/AdminContestLayout';
import FullContainer from '@layout/FullContainer';
import MyPageLayout from '@layout/me/MyPageLayout';
import type { AppRouteObject } from './layout';

const deferredPage = (Page: ComponentType, loadingFallback?: ReactNode) => {
  return function LazyPage() {
    const { pathname, search } = useLocation();
    return (
      <DeferredContent loadingFallback={loadingFallback} resetKeys={[pathname, search]}>
        <Page />
      </DeferredContent>
    );
  };
};

const lazyPage = (load: () => Promise<{ default: ComponentType }>, loadingFallback?: ReactNode) =>
  deferredPage(lazy(load), loadingFallback);

const ProjectEditPage = lazyPage(() => import('@pages/project-editor/ProjectEditPage'));
const ProjectDetailPage = deferredPage(ProjectDetail, <ProjectDetailPageSkeleton />);
const SignInPage = lazyPage(() => import('@pages/signin/SignInPage'));
const SignUpPage = lazyPage(() => import('@pages/signup/SignUpPage'));
const FindPage = lazyPage(() => import('@pages/find/FindPage'));
const OAuthCallback = lazyPage(() => import('@pages/signin/SocialSignIn/OAuthCallback'));
const NoticeDetailPage = lazyPage(() => import('@pages/notice/NoticeDetailPage'));
const NoticeListPage = lazyPage(() => import('@pages/notice/NoticeListPage'));
const ContestPage = lazyPage(() => import('@pages/contest/ContestPage'), <ContestPageSkeleton />);
const AdminDashBoardPage = lazyPage(() => import('@pages/admin/AdminDashBoardPage'));
const AccountManagePage = lazyPage(() => import('@pages/admin/account-manage/AccountManagePage'));
const InvitationManagePage = lazyPage(() => import('@pages/admin/invitations/InvitationManagePage'));
const InvitationPage = lazyPage(() => import('@pages/invitations/InvitationPage'));
const ProjectManagePage = lazyPage(() => import('@pages/admin/project-manage/ProjectManagePage'));
const SortManagePage = lazyPage(() => import('@pages/admin/sort/SortManagePage'));
const RequiredFieldsPage = lazyPage(() => import('@pages/admin/required-field/RequiredFieldsPage'));
const TrackManagePage = lazyPage(() => import('@pages/admin/track-manage/TrackManagePage'));
const NoticeManagePage = lazyPage(() => import('@pages/admin/notice-manage/NoticeManagePage'));
const AwardManagePage = lazyPage(() => import('@pages/admin/award-manage/AwardManagePage'));
const ContestCreatePage = lazyPage(() => import('@pages/admin/create/ContestCreatePage'));
const BannerManagePage = lazyPage(() => import('@pages/admin/banner/BannerManagePage'));
const NotFoundPage = lazyPage(() => import('@pages/common/NotFoundPage'));
const VoteManagePage = lazyPage(() => import('@pages/admin/votes/VoteManagePage'));
const ContestManagePage = lazyPage(() => import('@pages/admin/contest-manage/ContestManagePage'));
const ContestStatisticsPage = lazyPage(() => import('@pages/admin/statistics/ContestStatisticsPage'));
const TeamSettingPage = lazyPage(() => import('@pages/admin/team-setting/TeamSettingPage'));
const ActivityPage = lazyPage(() => import('@pages/me/activity/ActivityPage'));
const AccountPage = lazyPage(() => import('@pages/me/account/AccountPage'));
const MyLikePage = lazyPage(() => import('@pages/me/activity/sub/MyLikePage'));
const MyCommentPage = lazyPage(() => import('@pages/me/activity/sub/MyCommentPage'));
const MySubmissionPage = lazyPage(() => import('@pages/me/activity/submission/MySubmissionPage'));
const SubmissionManagePage = lazyPage(() => import('@pages/admin/submission-manage/SubmissionManagePage'));
const TeamDashboardPage = lazyPage(() => import('@pages/me/team/TeamDashboardPage'));
const RoleAssignmentPage = lazyPage(() => import('@pages/admin/role-assignment/RoleAssignmentPage'));
const AdvisorActivityPage = lazyPage(() => import('@pages/me/advisor-activity/AdvisorActivityPage'));

const AppRoutes = () =>
  createBrowserRouter([
    {
      path: '/',
      element: <MainLayout />,
      children: [
        { index: true, element: <MainPage />, handle: { layout: { background: 'dark' } } },
        {
          element: <AuthLayout />,
          handle: { layout: { showFooter: false } },
          children: [
            { path: 'signin', element: <SignInPage /> },
            { path: 'signup', element: <SignUpPage /> },
            { path: 'find', element: <FindPage /> },
          ],
        },
        {
          element: <FullContainerLayout />,
          children: [
            { path: 'contest/:contestId', element: <ContestPage /> },
            { path: 'contest/:contestId/teams/edit/:teamId', element: <ProjectEditPage /> },
            { path: 'oauth/callback', element: <OAuthCallback /> },
            {
              path: 'invitations/:token',
              element: <InvitationPage />,
              handle: { layout: { showHeader: false, showFooter: false } },
            },
            { path: 'notices', element: <NoticeListPage /> },
            { path: 'notices/:noticeId', element: <NoticeDetailPage /> },
            { path: 'notices/:contestId/:noticeId', element: <NoticeDetailPage /> },
          ],
        },
        {
          path: 'contest/:contestId/teams/view/:teamId',
          element: (
            <FullContainer>
              <ProjectDetailPage />
            </FullContainer>
          ),
        },
        {
          path: 'me',
          element: <MyPageLayout />,
          children: [
            { index: true, element: <Navigate to="activity" replace /> },
            { path: 'activity', element: <ActivityPage /> },
            { path: 'activity/likes', element: <MyLikePage /> },
            { path: 'activity/comments', element: <MyCommentPage /> },
            { path: 'advisor-activity', element: <AdvisorActivityPage /> },
            { path: 'advisor-activity/contests/:contestId', element: <AdvisorActivityPage /> },
            {
              path: 'contests/:contestId/teams/:teamId',
              element: <Navigate to="dashboard" replace />,
            },
            { path: 'contests/:contestId/teams/:teamId/dashboard', element: <TeamDashboardPage /> },
            { path: 'contests/:contestId/teams/:teamId/submissions', element: <MySubmissionPage /> },
            { path: 'account', element: <AccountPage /> },
          ],
        },
        {
          path: 'admin',
          element: <AdminLayout />,
          handle: { layout: { showHeader: false, showFooter: false } },
          children: [
            {
              index: true,
              element: (
                <FullContainer className="my-0 py-10">
                  <AdminDashBoardPage />
                </FullContainer>
              ),
            },
            {
              path: 'invitations',
              element: (
                <FullContainer className="my-0 py-10">
                  <InvitationManagePage />
                </FullContainer>
              ),
            },
            {
              path: 'accounts',
              element: (
                <FullContainer className="my-0 py-10">
                  <AccountManagePage />
                </FullContainer>
              ),
            },
            {
              path: 'contest/create',
              element: (
                <FullContainer className="my-0 py-10">
                  <ContestCreatePage />
                </FullContainer>
              ),
            },
            {
              path: 'contest/:contestId',
              element: <AdminContestLayout />,
              handle: { adminSidebar: 'contest' },
              children: [
                { index: true, element: <Navigate to="projects" replace /> },
                // 프로젝트
                { path: 'projects', element: <ProjectManagePage /> },
                // 프로젝트 생성
                { path: 'projects/create', element: <ProjectEditPage /> },
                { path: 'projects/:teamId/edit', element: <ProjectEditPage /> },
                // 제출 자료
                { path: 'submission-manage', element: <SubmissionManagePage /> },
                { path: 'sort', element: <SortManagePage /> },
                { path: 'awards', element: <AwardManagePage /> },
                { path: 'required-fields', element: <RequiredFieldsPage /> },
                // 대회
                { path: 'manage', element: <ContestManagePage /> },
                { path: 'team-setting', element: <TeamSettingPage /> },
                { path: 'roles', element: <RoleAssignmentPage /> },
                { path: 'tracks', element: <TrackManagePage /> },
                { path: 'votes', element: <VoteManagePage /> },
                { path: 'notices', element: <NoticeManagePage /> },
                { path: 'banners', element: <BannerManagePage /> },
                // 통계
                { path: 'statistics', element: <ContestStatisticsPage /> },
              ],
            },
          ],
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ] satisfies AppRouteObject[]);

export default AppRoutes;
