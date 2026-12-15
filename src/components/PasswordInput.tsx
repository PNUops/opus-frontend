import { Eye, EyeOff } from 'lucide-react';
import { InputHTMLAttributes, useRef, useState } from 'react';
import Input from './Input';
import { cn } from '@utils/classname';
import { Button } from '@components/ui/button';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  value: string;
  toggleClassName?: string;
}

const PasswordInput = ({ value, toggleClassName, ...rest }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const VisibilityIcon = showPassword ? EyeOff : Eye;

  const toggleVisibility = () => {
    setShowPassword((visible) => !visible);

    const input = inputRef.current;
    if (!input?.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    input.animate([{ color: 'transparent', offset: 0 }], {
      duration: 180,
      easing: 'ease-out',
    });
  };

  return (
    <div className="relative w-full">
      <Input ref={inputRef} type={showPassword ? 'text' : 'password'} placeholder="비밀번호" value={value} {...rest} />
      <Button
        variant="unstyled"
        type="button"
        aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
        aria-pressed={showPassword}
        aria-controls={rest.id}
        disabled={rest.disabled}
        onClick={toggleVisibility}
        className={cn(
          'text-midGray absolute top-1/2 right-3 -translate-y-1/2 focus-visible:ring-0',
          '[&:enabled:is(:hover,:focus-visible)]:text-mainBlue',
          toggleClassName,
        )}
      >
        <VisibilityIcon
          aria-hidden="true"
          size="1em"
          strokeWidth={1.5}
          className="text-xl transition-[filter] duration-300 ease-in-out motion-reduce:transition-none"
        />
      </Button>
    </div>
  );
};
export default PasswordInput;
