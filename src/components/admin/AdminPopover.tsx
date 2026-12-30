import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { Button } from '@components/ui/button';

export const AdminPopoverMenu = ({
  children,
  label = '항목 작업',
  triggerRef,
  open,
  onOpenChange,
  ...props
}: React.ComponentProps<'div'> & {
  label?: string;
  triggerRef?: React.Ref<HTMLButtonElement>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="unstyled"
          ref={triggerRef}
          aria-label={label}
          className="hover:bg-whiteGray flex size-11 shrink-0 items-center justify-center rounded-md text-neutral-600"
        >
          <EllipsisVertical size={18} aria-hidden />
        </Button>
      </PopoverTrigger>
      {open !== false && (
        <PopoverContent align="end" collisionPadding={16} className="w-max max-w-[calc(100vw-32px)] min-w-32 p-1.5">
          <div className="flex flex-col gap-1" {...props}>
            {children}
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
};

export const AdminPopoverEditButton = ({ onEdit, label = '수정' }: { onEdit: () => void; label?: string }) => {
  return (
    <Button
      variant="unstyled"
      className="hover:bg-whiteGray focus-visible:bg-whiteGray flex min-h-11 items-center gap-2.5 rounded-sm px-3 py-2 text-sm text-neutral-700"
      onClick={onEdit}
    >
      <Pencil size={16} aria-hidden />
      {label}
    </Button>
  );
};

export const AdminPopoverDeleteButton = ({ onDelete, label = '삭제' }: { onDelete: () => void; label?: string }) => {
  return (
    <Button
      variant="unstyled"
      className="text-destructive flex min-h-11 items-center gap-2.5 rounded-sm px-3 py-2 text-sm [--button-accent:var(--destructive)] hover:bg-red-50 focus-visible:bg-red-50"
      onClick={onDelete}
    >
      <Trash2 size={16} aria-hidden />
      {label}
    </Button>
  );
};
