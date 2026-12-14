import { Button, buttonOutlineClass } from '@components/ui/button';
import type { ButtonLoadingProps } from '@components/ui/ButtonLoading';
import { cn } from '@utils/classname';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonLoadingProps {
  className?: string;
}

const RoundedButton = ({ className, ...props }: Props) => {
  return (
    <Button
      {...props}
      variant="unstyled"
      className={cn(
        'hover:bg-mainGreen rounded-full border p-1 [--button-accent:var(--color-mainGreen)] hover:text-white md:p-3',
        buttonOutlineClass,
        className,
      )}
    />
  );
};

export default RoundedButton;
