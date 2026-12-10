import AllNoticeListSection from './AllNoticeListSection';
import ContestCategorySection from './ContestCategorySection';
import ContentListSection from './ContestListSection';
import OngoingContestSetting from './OngoingContestSetting';
import ServiceInfoSection from './ServiceInfoSection';
import RecentAdminActivities from './RecentAdminActivities';
import QuickActions from './QuickActions';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const DashBoardPage = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div className="flex flex-col gap-10">
      <OngoingContestSetting />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <QuickActions />
        <RecentAdminActivities />
      </div>
      <ContentListSection />
      <ContestCategorySection />
      <AllNoticeListSection />
      <ServiceInfoSection />
    </div>
  );
};

export default DashBoardPage;
