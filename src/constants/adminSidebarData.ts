import { Info, LayoutGrid, List, Megaphone, Network, UserCog, UserRoundClock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface AdminSidebarLink {
  label: string;
  to?: string;
  icon: LucideIcon;
}

export interface AdminSidebarSection {
  title: string;
  links: AdminSidebarLink[];
}

export interface AdminContestSidebarSection {
  title: string;
  links: { label: string; to: string }[];
}

export const adminDashboardLink = {
  to: '/admin',
  label: '대시보드',
  icon: LayoutGrid,
};

// TODO: 대회 목록·카테고리 관리 화면 구현 시 해시 링크를 실제 경로로 전환한다.
export const adminSidebarSections: AdminSidebarSection[] = [
  {
    title: '대회 관리',
    links: [
      { label: '대회 목록', to: '/admin#contests', icon: List },
      { label: '대회 카테고리', to: '/admin#contest-categories', icon: Network },
    ],
  },
  {
    title: '사용자 및 권한',
    links: [
      { label: '계정 관리', to: '/admin/accounts', icon: UserCog },
      { label: '임시 계정 설정', icon: UserRoundClock },
    ],
  },
  {
    title: '서비스',
    links: [
      { label: '전체 공지사항', to: '/admin#notices', icon: Megaphone },
      { label: '서비스 정보', to: '/admin#service-info', icon: Info },
    ],
  },
];

export const adminContestSidebarSections: AdminContestSidebarSection[] = [
  {
    title: '대회 설정',
    links: [
      { to: 'manage', label: '대회 기본 정보' },
      { to: 'tracks', label: '분과 관리' },
      { to: 'required-fields', label: '제출 폼 필수 항목' },
    ],
  },
  {
    title: '참여자/역할',
    links: [
      { to: 'team-setting', label: '팀 일괄 등록' },
      { to: 'roles', label: '지도교수 및 멘토 지정' },
    ],
  },
  {
    title: '제출 관리',
    links: [
      { to: 'projects', label: '프로젝트 관리' },
      { to: 'submission-manage', label: '제출 자료 관리' },
      { to: 'sort', label: '공개 목록 정렬' },
    ],
  },
  {
    title: '대회 콘텐츠',
    links: [
      { to: 'notices', label: '대회 공지' },
      { to: 'banners', label: '대회 배너' },
    ],
  },
  {
    title: '투표/결과',
    links: [
      { to: 'votes', label: '투표 설정' },
      { to: 'statistics', label: '투표 결과/로그' },
      { to: 'awards', label: '수상 배정' },
    ],
  },
];
