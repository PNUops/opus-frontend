import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, matchPath, NavLink, useLocation } from 'react-router-dom';

import {
  adminContestSidebarSections,
  projectSection,
  type AdminContestSidebarSection,
} from '@constants/adminSidebarData';
import { cn } from '@utils/classname';
import { contestsOption } from '@queries/contest';
import { Button } from '@components/ui/button';

interface AdminContestSidebarProps {
  contestId: number;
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

const AdminContestSidebar = ({ contestId }: AdminContestSidebarProps) => {
  const { data: contests } = useSuspenseQuery(contestsOption());
  const location = useLocation();
  const activeSectionTitle = getActiveSectionTitle(location.pathname, contestId);
  const [openSectionTitle, setOpenSectionTitle] = useState<string | null>(activeSectionTitle);
  const hasSelectedContest = contests.some((contest) => contest.contestId === contestId);

  useEffect(() => {
    setOpenSectionTitle(activeSectionTitle);
  }, [activeSectionTitle]);

  if (!hasSelectedContest) return null;

  return (
    <>
      <div className="flex flex-col">
        {adminContestSidebarSections.map((section) =>
          section === projectSection ? (
            <Link
              key={section.title}
              to={getContestLinkPath(contestId, section.links[0].to)}
              aria-current={activeSectionTitle === section.title ? 'location' : undefined}
              className={contestLinkClass({ isActive: activeSectionTitle === section.title })}
            >
              {section.title}
            </Link>
          ) : (
            <AdminContestSidebarSection
              key={section.title}
              contestId={contestId}
              isActive={activeSectionTitle === section.title}
              isOpen={openSectionTitle === section.title}
              onToggle={() => setOpenSectionTitle((current) => (current === section.title ? null : section.title))}
              section={section}
            />
          ),
        )}
      </div>
    </>
  );
};

interface AdminContestSidebarSectionProps {
  contestId: number;
  isActive: boolean;
  isOpen: boolean;
  onToggle: () => void;
  section: AdminContestSidebarSection;
}

const AdminContestSidebarSection = ({
  contestId,
  isActive,
  isOpen,
  onToggle,
  section,
}: AdminContestSidebarSectionProps) => (
  <section>
    <Button
      variant="unstyled"
      className={cn(
        'flex min-h-11 w-full items-center justify-between px-5 text-left text-[13px] lg:min-h-10',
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
    </Button>

    <div
      className={cn(
        'grid transition-[grid-template-rows] duration-200 ease-out',
        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
      )}
    >
      <ul inert={!isOpen} className="min-h-0 overflow-hidden">
        {section.links.map((link) => (
          <li key={link.to}>
            <NavLink to={getContestLinkPath(contestId, link.to)} className={contestLinkClass}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default AdminContestSidebar;
