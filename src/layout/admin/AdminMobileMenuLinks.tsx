import { Home, MessageSquareShare } from 'lucide-react';
import { Link, NavLink, parsePath, useLocation } from 'react-router-dom';
import { adminContestSidebarSections, projectSection, getAdminGlobalMenu } from '@constants/adminSidebarData';
import { EXTERNAL_LINKS } from '@constants/external-links';
import { cn } from '@utils/classname';

const linkClass =
  'hover:bg-mainBlue/5 focus-visible:outline-mainBlue flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-sm text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2';
const selectedLinkClass = 'bg-mainBlue/8 font-semibold text-mainBlue';
const gridClass = 'grid grid-cols-1 items-start gap-6 sm:grid-cols-2 md:grid-cols-3';
const headingClass = 'bg-whiteGray mb-2 rounded-lg px-3 py-3 text-sm font-semibold text-gray-900';

const AdminMobileMenuLinks = ({ contestId, onNavigate }: { contestId: number | null; onNavigate: () => void }) => {
  const location = useLocation();
  const isActive = (to: string) => {
    const target = parsePath(to);
    return location.pathname === target.pathname && location.hash === (target.hash ?? '');
  };
  const { links, sections } = getAdminGlobalMenu(contestId);

  return (
    <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-5 sm:px-8">
      {links.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className={cn(linkClass, 'w-fit', isActive(to) && selectedLinkClass)}
          aria-current={isActive(to) ? 'page' : undefined}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          {label}
        </Link>
      ))}
      {sections.length > 0 && (
        <div className={cn(gridClass, 'mt-4')}>
          {sections.map((section) => (
            <section key={section.title} className="min-w-0">
              <h3 className={headingClass}>{section.title}</h3>
              <ul>
                {section.links.map(({ label, to, icon: Icon }) => (
                  <li key={label}>
                    {to ? (
                      <Link
                        to={to}
                        onClick={onNavigate}
                        className={cn(linkClass, isActive(to) && selectedLinkClass)}
                        aria-current={isActive(to) ? 'location' : undefined}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden />
                        <span className="min-w-0 break-words">{label}</span>
                      </Link>
                    ) : (
                      <div
                        aria-disabled="true"
                        className="flex min-h-11 items-center gap-2.5 px-3 py-2 text-sm text-gray-500"
                      >
                        <Icon className="size-4 shrink-0" aria-hidden />
                        <span className="min-w-0 break-words">{label}</span>
                        <span className="ml-auto shrink-0 text-xs">준비 중</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {contestId !== null && (
        <section className="border-lightGray mt-6 border-t pt-5" aria-label="대회별 관리">
          <h3 className="mb-4 text-base font-semibold text-gray-900">선택한 대회 관리</h3>
          <div className={gridClass}>
            {adminContestSidebarSections.map((section) =>
              section === projectSection ? (
                <Link
                  key={section.title}
                  to={`/admin/contest/${contestId}/${section.links[0].to}`}
                  onClick={onNavigate}
                  aria-current={
                    section.links.some((link) => location.pathname.split('/')[4] === link.to) ? 'location' : undefined
                  }
                  className={cn(linkClass, 'aria-[current]:bg-mainBlue/10')}
                >
                  {section.title}
                </Link>
              ) : (
                <section key={section.title} className="min-w-0">
                  <h4 className={headingClass}>{section.title}</h4>
                  <ul>
                    {section.links.map((link) => (
                      <li key={link.to}>
                        <NavLink
                          to={`/admin/contest/${contestId}/${link.to}`}
                          onClick={onNavigate}
                          className={({ isActive }) => cn(linkClass, isActive && selectedLinkClass)}
                        >
                          {link.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </section>
              ),
            )}
          </div>
        </section>
      )}
      <div className="border-lightGray mt-5 flex flex-wrap gap-x-3 border-t pt-3">
        <Link to="/" onClick={onNavigate} className={linkClass}>
          <Home className="size-4" aria-hidden />
          서비스 홈
        </Link>
        <a
          href={EXTERNAL_LINKS.FEEDBACK}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={linkClass}
        >
          <MessageSquareShare className="size-4" aria-hidden />
          의견 보내기
        </a>
      </div>
    </div>
  );
};

export default AdminMobileMenuLinks;
