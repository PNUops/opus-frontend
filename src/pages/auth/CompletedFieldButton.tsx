import { Check } from 'lucide-react';
import { Button } from '@components/ui/button';
import { authInputClass } from './styles';

interface Props {
  label: string;
  value: string;
  onEdit: () => void;
}

const CompletedFieldButton = ({ label, value, onEdit }: Props) => (
  <Button
    type="button"
    variant="unstyled"
    aria-label={`${label} ${value} 수정`}
    onClick={onEdit}
    className={`${authInputClass} bg-mainBlue/5 hover:bg-mainBlue/10 flex h-12 w-full min-w-0 items-center justify-between gap-3 px-[calc(--spacing(4)+1px)] text-left [--button-accent:var(--color-mainBlue)]`}
  >
    <span className="truncate">{value}</span>
    <Check aria-hidden className="text-mainBlue size-5 shrink-0" />
  </Button>
);

export default CompletedFieldButton;
