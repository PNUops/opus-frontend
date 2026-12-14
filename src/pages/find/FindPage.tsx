import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@components/ui/button';
import { cn } from '@utils/classname';
import { authOptionClass, authPageClass } from '../auth/styles';
import IdTab from './IdTab';
import PasswordTab from './PasswordTab';

const tabs = [
  { label: '아이디 찾기', component: IdTab },
  { label: '비밀번호 찾기', component: PasswordTab },
];

const FindPage = () => {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const Panel = activeTab.component;

  // 폼 높이와 무관하게 탭 위치를 유지하고, 짧은 화면에서는 상단 여백부터 줄입니다.
  return (
    <div className={cn(authPageClass, 'my-0 pt-[clamp(0px,100svh-39rem,7svh)] sm:pt-[clamp(0px,100svh-39rem,18svh)]')}>
      <h1 className="sr-only">아이디/비밀번호 찾기</h1>
      <div role="group" aria-label="찾기 유형" className="border-lightGray grid grid-cols-2 border-b">
        {tabs.map((tab) => (
          <Button
            key={tab.label}
            type="button"
            variant="unstyled"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className="aria-pressed:border-mainBlue aria-pressed:text-mainBlue -mb-px h-14 border-b-2 border-transparent text-lg font-medium text-neutral-500 [--button-accent:var(--color-mainBlue)] hover:text-neutral-800"
          >
            {tab.label}
          </Button>
        ))}
      </div>
      <Panel />
      <Button asChild variant="unstyled" className={`${authOptionClass} self-center`}>
        <Link to="/signin">로그인으로 돌아가기</Link>
      </Button>
    </div>
  );
};
export default FindPage;
