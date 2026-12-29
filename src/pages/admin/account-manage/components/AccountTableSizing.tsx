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

type Column = 'name' | 'email' | 'studentId' | 'roles';
const minimum = { name: 84, email: 120, studentId: 112, roles: 108 };
const maximum = 1600;

const SizingContext = createContext<{
  widths: Record<Column, number>;
  resize: (column: Column, width?: number) => void;
} | null>(null);

export function AccountTableSizing({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [available, setAvailable] = useState(860);
  const [overrides, setOverrides] = useState<Partial<Record<Column, number>>>({});
  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setAvailable(Math.max(860, element.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const name = Math.round(available * 0.11);
  const roles = Math.round(available * 0.17);
  // Number, status, joined date and actions occupy 64 + 96 + 112 + 96 pixels.
  const fixed = 368;
  const defaults = { name, roles, studentId: 112, email: available - fixed - 112 - name - roles };
  const widths = { ...defaults, ...(desktop ? overrides : {}) };
  const resize = (column: Column, width?: number) =>
    setOverrides((current) => {
      const next = { ...current };
      if (width === undefined) delete next[column];
      else next[column] = Math.max(minimum[column], Math.min(Math.max(maximum, defaults[column]), width));
      return next;
    });
  const style = {
    '--account-table': `${fixed + widths.name + widths.email + widths.studentId + widths.roles}px`,
    '--account-name': `${widths.name}px`,
    '--account-email': `${widths.email}px`,
    '--account-id': `${widths.studentId}px`,
    '--account-roles': `${widths.roles}px`,
  } as CSSProperties;
  return (
    <SizingContext.Provider value={{ widths, resize }}>
      <div ref={container} style={style} className="flex min-w-0 flex-col gap-6">
        {children}
      </div>
    </SizingContext.Provider>
  );
}

export function ColumnHeader({ column, label }: { column: Column; label: string }) {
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
        aria-valuemin={minimum[column]}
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
