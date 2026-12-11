import AllNoticeListSection from './AllNoticeListSection';
import ContestCategorySection from './ContestCategorySection';
import ContentListSection from './ContestListSection';
import OngoingContestSetting from './OngoingContestSetting';
import ServiceInfoSection from './ServiceInfoSection';
import RecentAdminActivities from './RecentAdminActivities';
import QuickActions from './QuickActions';

const DashBoardPage = () => {
  return (
    <div className="flex flex-col gap-10">
      <OngoingContestSetting />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <QuickActions />
        <RecentAdminActivities />
      </div>
      <ContestCategorySection />
      <ContentListSection />
      <AllNoticeListSection />
      <ServiceInfoSection />
    </div>
  );
};

export default DashBoardPage;
