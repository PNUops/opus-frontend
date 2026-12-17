import { Button } from '@components/ui/button';

interface SectionScrollHeaderProps {
  className: string;
  eyebrow: string;
  title: string;
  titleId?: string;
  scrollFromSectionStart?: boolean;
}

const scrollToHeader = (element: HTMLElement, scrollFromSectionStart: boolean) => {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const header = element.parentElement;
  const target = scrollFromSectionStart ? header?.parentElement : header;
  target?.scrollIntoView({ behavior, block: 'start' });
};

const SectionScrollHeader = ({
  className,
  eyebrow,
  title,
  titleId,
  scrollFromSectionStart = false,
}: SectionScrollHeaderProps) => {
  return (
    <header className={`${className} opus-section-scroll-target relative`}>
      <Button
        variant="unstyled"
        type="button"
        className="absolute inset-0 [--button-accent:var(--opus-home-cyan)]"
        aria-label={`${title} 섹션을 화면 상단으로 이동`}
        title="클릭하면 이 섹션을 화면 상단에서 볼 수 있어요."
        onClick={(event) => scrollToHeader(event.currentTarget, scrollFromSectionStart)}
      />
      <p>{eyebrow}</p>
      <h2 id={titleId}>{title}</h2>
    </header>
  );
};

export default SectionScrollHeader;
