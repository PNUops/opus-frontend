import { cn } from '@utils/classname';

interface Props {
  className?: string;
  size?: number;
}

const Spinner = ({ className, size = 40 }: Props) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className={cn('text-mainGreen m-auto shrink-0 motion-safe:animate-spin', className)}
  >
    <circle cx="12" cy="12" r="9.5" opacity="0.16" />
    <circle cx="12" cy="12" r="9.5" pathLength="100" strokeDasharray="30 70" strokeLinecap="round" />
  </svg>
);

export default Spinner;
