import { createBrowserRouter, Navigate } from 'react-router-dom';

import MainLayout from '@layout/MainLayout';
import AuthLayout from '@layout/AuthLayout';

import MainPage from '@pages/main/MainPage';
import ProjectEditPage from '@pages/project-editor/ProjectEditPage';
import ProjectDetailPage from '@pages/project-viewer/ProjectDetailPage';
import SignInPage from '@pages/signin/SignInPage';
import SignUpPage from '@pages/signup/SignUpPage';
import FindPage from '@pages/find/FindPage';
import OAuthCallback from '@pages/signin/SocialSignIn/OAuthCallback';
import NoticeDetailPage from '@pages/notice/NoticeDetailPage';
import NoticeListPage from '@pages/notice/NoticeListPage';
import ContestPage from '@pages/contest/ContestPage';
import FullContainerLayout from '@layout/FullContainerLayout';
import AdminLayout from '@layout/admin/AdminLayout';
import AdminContestLayout from '@layout/admin/contest/AdminContestLayout';
import FullContainer from '@layout/FullContainer';
import AdminDashBoardPage from '@pages/admin/AdminDashBoardPage';
import AccountManagePage from '@pages/admin/account-manage/AccountManagePage';
import InvitationManagePage from '@pages/admin/invitations/InvitationManagePage';
import InvitationPage from '@pages/invitations/InvitationPage';
import ProjectManagePage from '@pages/admin/project-manage/ProjectManagePage';
import SortManagePage from '@pages/admin/sort/SortManagePage';
import RequiredFieldsPage from '@pages/admin/required-field/RequiredFieldsPage';
import TrackManagePage from '@pages/admin/track-manage/TrackManagePage';
import NoticeManagePage from '@pages/admin/notice-manage/NoticeManagePage';
import AwardManagePage from '@pages/admin/award-manage/AwardManagePage';
import ContestCreatePage from '@pages/admin/create/ContestCreatePage';
import BannerManagePage from '@pages/admin/banner/BannerManagePage';
import NotFoundPage from '@pages/common/NotFoundPage';
import VoteManagePage from '@pages/admin/votes/VoteManagePage';
import ContestManagePage from '@pages/admin/contest-manage/ContestManagePage';
import ContestStatisticsPage from '@pages/admin/statistics/ContestStatisticsPage';
import TeamSettingPage from '@pages/admin/team-setting/TeamSettingPage';
import MyPageLayout from '@layout/me/MyPageLayout';
import ActivityPage from '@pages/me/activity/ActivityPage';
import AccountPage from '@pages/me/account/AccountPage';
import MyLikePage from '@pages/me/activity/sub/MyLikePage';
import MyCommentPage from '@pages/me/activity/sub/MyCommentPage';
import MySubmissionPage from '@pages/me/activity/submission/MySubmissionPage';
import SubmissionManagePage from '@pages/admin/submission-manage/SubmissionManagePage';
import TeamDashboardPage from '@pages/me/team/TeamDashboardPage';
import RoleAssignmentPage from '@pages/admin/role-assignment/RoleAssignmentPage';
import AdvisorActivityPage from '@pages/me/advisor-activity/AdvisorActivityPage';
import type { AppRouteObject } from './layout';

const AppRoutes = () =>
  createBrowserRouter([
    {
      path: '/',
      element: <MainLayout />,
      children: [
        { index: true, element: <MainPage />, handle: { layout: { background: 'dark' } } },
        ...(import.meta.env.DEV
          ? [
              {
                path: 'dev/buttons',
                lazy: async () => ({ Component: (await import('@pages/dev/ButtonPreviewPage')).default }),
                handle: { layout: { showHeader: false, showFooter: false } },
              },
            ]
          : []),
        {
          element: <FullContainerLayout />,
          children: [{ path: 'contest/:contestId', element: <ContestPage /> }],
        },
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
            { path: 'activity/:teamId/submission', element: <MySubmissionPage /> },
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
