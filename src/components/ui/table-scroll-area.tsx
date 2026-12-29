import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './table-scroll-area.css';

export function TableScrollArea({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState({ visible: 0, total: 0 });
  const [position, setPosition] = useState(0);
  const max = width.total - width.visible;

  useLayoutEffect(() => {
    const element = viewport.current;
    const table = element?.firstElementChild;
    if (!element || !table) return;
    const measure = () => {
      const visible = element.clientWidth;
      const total = element.scrollWidth;
      setWidth((current) => (current.visible === visible && current.total === total ? current : { visible, total }));
      setPosition(element.scrollLeft);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(table);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-w-0">
      <div
        ref={viewport}
        id={id}
        role={max > 0 ? 'region' : undefined}
        aria-label={max > 0 ? `${label} 가로 스크롤` : undefined}
        tabIndex={max > 0 ? 0 : undefined}
        onScroll={(event) => setPosition(event.currentTarget.scrollLeft)}
        className="focus-visible:outline-mainBlue max-w-full overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {max > 0 && (
        <div className="sticky bottom-0 z-20 bg-white px-1 pb-[env(safe-area-inset-bottom)]">
          <input
            type="range"
            aria-label={`${label} 가로 스크롤 위치`}
            aria-controls={id}
            aria-valuetext={`${Math.round((position * 100) / max)}%`}
            min={0}
            max={max}
            value={position}
            style={{ '--thumb-width': `${(width.visible * 100) / width.total}%` } as React.CSSProperties}
            onChange={(event) => {
              const element = viewport.current;
              if (element) {
                element.scrollLeft = event.currentTarget.valueAsNumber;
                setPosition(element.scrollLeft);
              }
            }}
            className="table-scrollbar focus-visible:outline-mainBlue block h-6 w-full cursor-pointer appearance-none rounded-sm bg-transparent focus-visible:outline-2"
          />
        </div>
      )}
    </div>
  );
}
