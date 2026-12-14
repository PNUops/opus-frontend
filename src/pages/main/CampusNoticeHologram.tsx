import { Button } from '@components/ui/button';
import { cn } from '@utils/classname';

const campusNewsButtonClass = cn(
  'inline-flex h-[26px] min-w-[34px] shrink-0 items-center justify-center rounded-full border px-[9px] text-[0.7rem] font-extrabold',
  'border-[rgba(69,214,236,0.72)] bg-[rgba(69,214,236,0.08)] text-[#8aeeff] shadow-[0_0_8px_rgba(69,214,236,0.24),inset_0_0_8px_rgba(69,214,236,0.08)]',
  'hover:-translate-y-px hover:bg-[rgba(69,214,236,0.18)] hover:text-[#d6faff] hover:shadow-[0_0_8px_rgba(69,214,236,0.42),0_0_18px_rgba(69,214,236,0.22)]',
  'transition-[background-color,color,box-shadow,translate,scale] [--button-accent:#45d6ec] active:scale-95',
);

interface CampusNoticeHologramProps {
  onExploreContests: () => void;
}

const CampusNoticeHologram = ({ onExploreContests }: CampusNoticeHologramProps) => {
  return (
    <aside className="opus-campus-news" aria-label="서비스 환영">
      <header className="opus-campus-news__header">
        <div>
          <span className="opus-campus-news__signal" aria-hidden="true" />
          <strong>OPUS SIGNAL</strong>
        </div>

        <span className="opus-campus-news__live">LIVE</span>
      </header>

      <div className="opus-campus-news__error">
        <div className="flex items-center gap-[9px]">
          <p className="m-0">부산대학교의 다양한 프로젝트를 함께 둘러볼까요?</p>

          <Button variant="unstyled" type="button" onClick={onExploreContests} className={campusNewsButtonClass}>
            네
          </Button>
        </div>

        <div>
          <a href="https://cse.pusan.ac.kr" target="_blank" rel="noopener noreferrer">
            CSE ↗
          </a>

          <a href="https://swedu.pusan.ac.kr" target="_blank" rel="noopener noreferrer">
            SW EDU ↗
          </a>
        </div>
      </div>
    </aside>
  );
};

export default CampusNoticeHologram;
