import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { matchPath, NavLink, useLocation, useNavigate } from 'react-router-dom';

import { adminContestSidebarSections, type AdminContestSidebarSection } from '@constants/adminSidebarData';
import { cn } from '@utils/classname';
import { contestsOption } from '@queries/contest';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';

interface AdminContestSidebarProps {
  contestId: number;
  isDesktop: boolean;
  onNavigate: () => void;
}

const getContestLinkPath = (contestId: number, to: string) => `/admin/contest/${contestId}/${to}`;

const isContestLinkActive = (pathname: string, contestId: number, to: string) =>
  matchPath({ path: getContestLinkPath(contestId, to), end: false }, pathname) !== null;

const getActiveSectionTitle = (pathname: string, contestId: number) =>
  adminContestSidebarSections.find((section) =>
    section.links.some((link) => isContestLinkActive(pathname, contestId, link.to)),
  )?.title ?? null;

const contestLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center border-l-[3px] px-5 py-2 text-[14px] font-medium transition-colors lg:min-h-9 lg:py-0',
    isActive
      ? 'border-l-mainBlue bg-mainBlue/8 text-gray-950'
      : 'border-l-transparent text-gray-700 hover:bg-mainBlue/5',
  );

const AdminContestSidebar = ({ contestId, isDesktop, onNavigate }: AdminContestSidebarProps) => {
  const { data: contests } = useSuspenseQuery(contestsOption());
  const location = useLocation();
  const navigate = useNavigate();
  const activeSectionTitle = getActiveSectionTitle(location.pathname, contestId);
  const [openSectionTitle, setOpenSectionTitle] = useState<string | null>(activeSectionTitle);
  const hasSelectedContest = contests.some((contest) => contest.contestId === contestId);

  useEffect(() => {
    setOpenSectionTitle(activeSectionTitle);
  }, [activeSectionTitle]);

  const handleContestChange = (nextContestId: string) => {
    navigate(`/admin/contest/${nextContestId}`, { replace: true });
    onNavigate();
  };

  const handleSectionClose = () => setOpenSectionTitle(activeSectionTitle);

  return (
    <>
      <div className="mx-5 mt-6">
        <Select value={hasSelectedContest ? String(contestId) : ''} onValueChange={handleContestChange}>
          <SelectTrigger
            aria-label="관리할 대회"
            className="border-lightGray min-h-11 w-full rounded-none border-0 border-b bg-transparent px-0 py-0 text-[15px] font-normal text-gray-900 shadow-none focus:ring-0 focus:ring-offset-0 focus:outline-none lg:min-h-10"
            iconClassName="stroke-mainBlue h-4 w-4 opacity-100"
            disabled={contests.length === 0}
          >
            <SelectValue placeholder="대회를 선택해주세요" />
          </SelectTrigger>
          <SelectContent className="border-lightGray bg-white">
            {contests.map((contest) => (
              <SelectItem key={contest.contestId} value={String(contest.contestId)}>
                {contest.contestName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 flex flex-col">
        {adminContestSidebarSections.map((section) => (
          <AdminContestSidebarSection
            key={section.title}
            contestId={contestId}
            isActive={activeSectionTitle === section.title}
            isDesktop={isDesktop}
            isOpen={openSectionTitle === section.title}
            onClose={handleSectionClose}
            onNavigate={onNavigate}
            onOpen={() => setOpenSectionTitle(section.title)}
            onToggle={() => setOpenSectionTitle((current) => (current === section.title ? null : section.title))}
            section={section}
          />
        ))}
      </div>
    </>
  );
};

interface AdminContestSidebarSectionProps {
  contestId: number;
  isActive: boolean;
  isDesktop: boolean;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: () => void;
  onOpen: () => void;
  onToggle: () => void;
  section: AdminContestSidebarSection;
}

const AdminContestSidebarSection = ({
  contestId,
  isActive,
  isDesktop,
  isOpen,
  onClose,
  onNavigate,
  onOpen,
  onToggle,
  section,
}: AdminContestSidebarSectionProps) => (
  <section onMouseEnter={() => isDesktop && onOpen()} onMouseLeave={() => isDesktop && onClose()}>
    <button
      type="button"
      className={cn(
        'flex min-h-11 w-full items-center justify-between px-5 text-left text-[13px] transition-colors lg:min-h-10',
        isActive ? 'text-mainBlue' : 'hover:bg-mainBlue/5 hover:text-gray-700',
      )}
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      <span>{section.title}</span>
      <ChevronDown
        className={cn('h-4 w-4 transition-transform duration-200', isOpen && 'rotate-180')}
        strokeWidth={1.8}
      />
    </button>

    <div
      className={cn(
        'grid transition-[grid-template-rows] duration-200 ease-out',
        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
      )}
    >
      <ul inert={!isOpen} className="min-h-0 overflow-hidden">
        {section.links.map((link) => (
          <li key={link.to}>
            <NavLink to={getContestLinkPath(contestId, link.to)} className={contestLinkClass} onClick={onNavigate}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default AdminContestSidebar;
