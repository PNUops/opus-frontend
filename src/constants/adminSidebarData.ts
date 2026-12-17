import { Info, LayoutGrid, SquareList, Megaphone, Network, UserCog, UserRoundClock } from 'lucide-react';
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

const adminDashboardLink = {
  to: '/admin',
  label: '대시보드',
  icon: LayoutGrid,
};

const invitationLink = { label: '외부멘토 초대', to: '/admin/invitations', icon: UserRoundClock };

const adminSidebarSections: AdminSidebarSection[] = [
  {
    title: '대회 관리',
    links: [
      { label: '대회 목록', to: '/admin#contests', icon: SquareList },
      { label: '대회 카테고리', to: '/admin#contest-categories', icon: Network },
    ],
  },
  {
    title: '사용자 및 권한',
    links: [{ label: '계정 관리', to: '/admin/accounts', icon: UserCog }, invitationLink],
  },
  {
    title: '서비스',
    links: [
      { label: '대표 공지사항', to: '/admin#notices', icon: Megaphone },
      { label: '서비스 정보', to: '/admin#service-info', icon: Info },
    ],
  },
];

export const getAdminGlobalMenu = (contestId: number | null) =>
  contestId === null
    ? { links: [adminDashboardLink], sections: adminSidebarSections }
    : { links: [adminDashboardLink, invitationLink], sections: [] };

export const adminContestSidebarSections: AdminContestSidebarSection[] = [
  {
    title: '대회 설정',
    links: [
      { to: 'manage', label: '대회 기본 정보' },
      { to: 'tracks', label: '분과 관리' },
      { to: 'required-fields', label: '프로젝트 필수 항목' },
    ],
  },
  {
    title: '참여자 관리',
    links: [
      { to: 'team-setting', label: '팀 일괄 등록' },
      { to: 'roles', label: '지도교수 및 멘토 지정' },
    ],
  },
  {
    title: '프로젝트 및 제출',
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
    title: '투표 및 결과',
    links: [
      { to: 'votes', label: '투표 설정' },
      { to: 'statistics', label: '투표 현황 및 로그' },
      { to: 'awards', label: '수상 관리' },
    ],
  },
];
