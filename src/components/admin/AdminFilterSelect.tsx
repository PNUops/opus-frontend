import { OptionSelect, type OptionSelectProps } from '@components/ui/select';
import { cn } from '@utils/classname';

export const AdminFilterSelect = <T extends string>({ className, ...props }: OptionSelectProps<T>) => (
  <OptionSelect {...props} className={cn('w-fit min-w-[140px] gap-3', className)} />
);
