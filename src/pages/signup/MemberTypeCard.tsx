import { type CSSProperties, type PointerEvent, useRef } from 'react';
import { Button } from '@components/ui/button';
import { cn } from '@utils/classname';

export interface MemberTypeCardContent {
  label: string;
  mascots: string[];
  color: 'mainGreen' | 'mainBlue';
}

interface Props extends MemberTypeCardContent {
  autoFocus: boolean;
  onClick: () => void;
}

const relativePosition = (offset: number, size: number) => Math.max(-1, Math.min(1, (offset / size) * 2 - 1));

const MemberTypeCard = ({ label, mascots, color, autoFocus, onClick }: Props) => {
  const surfaceRef = useRef<HTMLSpanElement>(null);

  const tilt = (event: PointerEvent<HTMLButtonElement>) => {
    const surface = surfaceRef.current;
    if (!surface || event.pointerType === 'touch' || event.currentTarget.matches(':disabled')) return;

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = relativePosition(event.clientX - left, width);
    const y = relativePosition(event.clientY - top, height);
    surface.style.setProperty('--tilt-x', `${y * 2}deg`);
    surface.style.setProperty('--tilt-y', `${-x * 3}deg`);
    surface.toggleAttribute('data-tilting', true);
  };

  const resetTilt = () => surfaceRef.current?.removeAttribute('data-tilting');

  return (
    <Button
      type="button"
      variant="unstyled"
      autoFocus={autoFocus}
      onClick={onClick}
      onPointerEnter={tilt}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      style={{ '--button-accent': `var(--color-${color})` } as CSSProperties}
      className="group relative min-w-0 rounded-lg perspective-[800px] before:absolute before:inset-0 disabled:pointer-events-none disabled:opacity-50"
    >
      <span
        ref={surfaceRef}
        className={cn(
          'group/surface border-lightGray pointer-events-none relative block aspect-[15/11] w-full rounded-lg border bg-white text-left transform-3d',
          'transition-[border-color,translate,transform,box-shadow] duration-220 ease-out motion-reduce:transition-[border-color]',
          'group-focus-visible:border-(color:--button-accent)/60 pointer-fine:group-hover:data-tilting:border-(color:--button-accent)/40',
          'motion-safe:pointer-fine:group-hover:data-tilting:transition-[border-color,translate,box-shadow]',
          'motion-safe:pointer-fine:group-hover:data-tilting:-translate-y-0.5 motion-safe:pointer-fine:group-hover:data-tilting:shadow-md',
          'motion-safe:pointer-fine:group-hover:data-tilting:rotate-x-[calc(var(--tilt-x)*var(--strength,1))]',
          'motion-safe:pointer-fine:group-hover:data-tilting:rotate-y-[calc(var(--tilt-y)*var(--strength,1))]',
          'group-active:[--strength:0.5] group-active:data-tilting:duration-80',
          'pointer-fine:group-hover:group-active:data-tilting:translate-none pointer-fine:group-hover:group-active:data-tilting:shadow-none',
        )}
      >
        <span className="absolute top-3 left-4 text-7xl leading-none font-bold tracking-tight text-(color:--button-accent)/25">
          {label}
        </span>
        <span
          className={cn(
            'absolute right-2 bottom-3 flex -space-x-14 motion-safe:transition-transform motion-safe:duration-220 motion-safe:ease-out',
            'motion-safe:pointer-fine:group-hover:group-data-tilting/surface:transform-[translateY(-3px)_translateZ(16px)]',
          )}
        >
          {mascots.map((src) => (
            <img key={src} src={src} alt="" width={192} height={224} className="w-34 only:w-38" />
          ))}
        </span>
      </span>
    </Button>
  );
};

export default MemberTypeCard;
