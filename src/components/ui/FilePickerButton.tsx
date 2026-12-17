import { useRef, type ChangeEventHandler, type ReactNode } from 'react';
import { Button } from './button';

interface FilePickerButtonProps {
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  className: string;
  children: ReactNode;
}

export const FilePickerButton = ({
  accept,
  multiple,
  disabled,
  onChange,
  className,
  children,
}: FilePickerButtonProps) => {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button
        variant="unstyled"
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={onChange}
      />
    </>
  );
};
