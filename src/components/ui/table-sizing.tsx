import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useMediaQuery } from '@react-hookz/web';

const maximum = 1600;
type Widths = Record<string, number>;
const SizingContext = createContext<{
  widths: Widths;
  minimum: Widths;
  resize: (column: string, width?: number) => void;
} | null>(null);

export const resizableTableClass =
  'w-max min-w-full table-auto lg:w-(--table-width) lg:min-w-0 lg:table-fixed [&_td]:px-3 max-lg:[&_td]:whitespace-nowrap lg:[&_th:not(:last-child)]:relative [&_th]:px-3 [&_th:last-child]:w-[96px]';

export function TableSizing({
  children,
  minWidth,
  fixedWidth,
  minimum,
  getDefaults,
}: {
  children: ReactNode;
  minWidth: number;
  fixedWidth: number;
  minimum: Widths;
  getDefaults: (available: number) => Widths;
}) {
  const container = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [available, setAvailable] = useState(minWidth);
  const [overrides, setOverrides] = useState<Widths>({});
  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setAvailable(Math.max(minWidth, element.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [minWidth]);

  const defaults = getDefaults(available);
  const widths = { ...defaults, ...(desktop ? overrides : {}) };
  const resize = (column: string, width?: number) =>
    setOverrides((current) => {
      const next = { ...current };
      if (width === undefined) delete next[column];
      else next[column] = Math.max(minimum[column], Math.min(Math.max(maximum, defaults[column]), width));
      return next;
    });
  const style = {
    '--table-width': `${fixedWidth + Object.values(widths).reduce((sum, width) => sum + width, 0)}px`,
    ...Object.fromEntries(Object.entries(widths).map(([key, width]) => [`--col-${key}`, `${width}px`])),
  } as CSSProperties;
  return (
    <SizingContext.Provider value={{ widths, minimum, resize }}>
      <div ref={container} style={style} className="flex min-w-0 flex-col gap-6">
        {children}
      </div>
    </SizingContext.Provider>
  );
}

export function ColumnHeader({ column, label }: { column: string; label: string }) {
  const sizing = useContext(SizingContext);
  const drag = useRef<{ x: number; width: number } | null>(null);
  if (!sizing) return label;
  const width = sizing.widths[column];
  const description = `${label} 열 너비`;
  return (
    <>
      {label}
      <span
        role="separator"
        aria-label={description}
        aria-orientation="vertical"
        aria-valuenow={width}
        aria-valuemin={sizing.minimum[column]}
        aria-valuemax={Math.max(maximum, width)}
        aria-valuetext={`${width}px`}
        tabIndex={0}
        title={`${description} 조절 · 더블클릭으로 초기화`}
        className="after:bg-mainBlue absolute inset-y-0 right-0 hidden w-3 cursor-col-resize touch-none select-none after:absolute after:inset-y-2 after:right-0 after:w-[2px] after:rounded-full after:opacity-0 hover:after:opacity-100 focus-visible:after:opacity-100 active:after:opacity-100 motion-safe:after:transition-opacity motion-safe:after:duration-150 motion-safe:after:ease-out lg:block"
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, width };
        }}
        onPointerMove={(event) => {
          if (drag.current && event.currentTarget.hasPointerCapture(event.pointerId))
            sizing.resize(column, drag.current.width + Math.round(event.clientX - drag.current.x));
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onDoubleClick={() => sizing.resize(column)}
        onKeyDown={(event) => {
          if (event.key === 'Home') sizing.resize(column);
          else if (event.key === 'ArrowLeft') sizing.resize(column, width - 16);
          else if (event.key === 'ArrowRight') sizing.resize(column, width + 16);
          else return;
          event.preventDefault();
        }}
      />
    </>
  );
}
