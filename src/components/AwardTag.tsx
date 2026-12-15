import { FaAward } from 'react-icons/fa6';
import { FiX } from 'react-icons/fi';
import { useAdminUi } from '@components/admin/AdminUiContext';
import { Button } from '@components/ui/button';

interface AwardTagProps {
  awardName: string;
  awardColor: string;
  onClick?: () => void;
  onRemove?: () => void;
}

const AwardTag = ({ awardName, awardColor, onClick, onRemove }: AwardTagProps) => {
  const isAdminUi = useAdminUi();
  if (isAdminUi) {
    const label = (
      <>
        <FaAward className="size-3.5 shrink-0 text-neutral-500" aria-hidden />
        <span className="min-w-0 truncate">{awardName}</span>
      </>
    );
    return (
      <span
        className="border-lightGray inline-flex max-w-full min-w-0 items-center rounded-md border border-l-4 bg-white text-sm font-medium text-neutral-800"
        style={{ borderLeftColor: awardColor }}
      >
        {onClick ? (
          <Button
            variant="unstyled"
            type="button"
            onClick={onClick}
            className="hover:bg-whiteGray inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-sm px-2 py-1"
          >
            {label}
          </Button>
        ) : (
          <span className="inline-flex min-w-0 items-center gap-1.5 px-2 py-1">{label}</span>
        )}
        {onRemove && (
          <Button
            variant="unstyled"
            type="button"
            aria-label={`${awardName} 삭제`}
            onClick={onRemove}
            className="hover:bg-whiteGray flex size-8 shrink-0 items-center justify-center rounded-sm text-neutral-600"
          >
            <FiX size={16} aria-hidden />
          </Button>
        )}
      </span>
    );
  }

  const label = (
    <>
      <FaAward className="mr-1 shrink-0" aria-hidden />
      <span className="truncate">{awardName}</span>
    </>
  );
  return (
    <span
      className="award-tag inline-flex max-w-full min-w-0 items-center justify-center overflow-hidden rounded-full border text-sm font-medium text-white"
      style={{ backgroundColor: awardColor, borderColor: awardColor }}
    >
      <span className="award-shimmer" />
      {onClick ? (
        <Button
          type="button"
          variant="unstyled"
          onClick={onClick}
          className="relative z-10 inline-flex min-w-0 items-center rounded-full px-4 py-0.5 hover:brightness-90 focus-visible:ring-inset"
        >
          {label}
        </Button>
      ) : (
        <span className="relative z-10 inline-flex min-w-0 items-center px-4 py-0.5">{label}</span>
      )}
      {onRemove && (
        <Button
          variant="unstyled"
          type="button"
          aria-label={`${awardName} 삭제`}
          onClick={onRemove}
          className="relative z-10 mr-2 shrink-0 rounded-full bg-white/40 p-1 hover:bg-white/70"
        >
          <FiX size={15} aria-hidden />
        </Button>
      )}
    </span>
  );
};
export default AwardTag;
