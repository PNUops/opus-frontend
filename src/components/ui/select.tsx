import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

import { cn } from '@components/lib/utils';

const SelectFocusContext = React.createContext<{
  hideFocusOutline: boolean;
  setHideFocusOutline: (hide: boolean) => void;
} | null>(null);

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  const [hideFocusOutline, setHideFocusOutline] = React.useState(false);

  return (
    <SelectFocusContext.Provider value={{ hideFocusOutline, setHideFocusOutline }}>
      <SelectPrimitive.Root {...props} />
    </SelectFocusContext.Provider>
  );
}

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.Value;

const SelectChevron = ({ className, ...props }: React.ComponentProps<typeof ChevronDown>) => (
  <ChevronDown
    aria-hidden
    className={cn(
      'size-4 shrink-0 transition-transform duration-200 group-data-[state=open]/select:rotate-180 motion-reduce:transition-none',
      className,
    )}
    {...props}
  />
);

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
    iconClassName?: string;
  }
>(({ className, iconClassName, children, onBlur, onKeyDown, ...props }, ref) => {
  const focus = React.useContext(SelectFocusContext);

  return (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        'group/select',
        'border-lightGray hover:border-mainBlue/40 disabled:bg-whiteGray aria-invalid:border-destructive flex h-11 min-h-11 w-full min-w-0 items-center justify-between rounded-md border bg-white px-3 py-2 text-base leading-6 whitespace-nowrap text-neutral-900 shadow-none transition-[border-color,box-shadow] duration-300 ease-in-out outline-none disabled:cursor-not-allowed disabled:text-neutral-500 disabled:opacity-100 data-[placeholder]:text-neutral-500 motion-reduce:transition-none sm:text-sm [&>span]:line-clamp-1',
        !focus?.hideFocusOutline &&
          'focus-visible:border-mainBlue focus-visible:outline-mainBlue focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid',
        className,
      )}
      {...props}
      onBlur={(event) => {
        focus?.setHideFocusOutline(false);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') focus?.setHideFocusOutline(false);
        onKeyDown?.(event);
      }}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <SelectChevron className={cn('opacity-50', iconClassName)} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => {
  const focus = React.useContext(SelectFocusContext);
  const closeReason = React.useRef<'pointer' | 'escape' | null>(null);

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        className={cn(
          'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-[--radix-select-content-available-height] min-w-[8rem] origin-[--radix-select-content-transform-origin] overflow-x-hidden overflow-y-auto rounded-md border shadow-md',
          position === 'popper' &&
            'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
          className,
        )}
        position={position}
        {...props}
        onPointerUpCapture={(event) => {
          closeReason.current = 'pointer';
          props.onPointerUpCapture?.(event);
        }}
        onPointerDownOutside={(event) => {
          closeReason.current = 'pointer';
          props.onPointerDownOutside?.(event);
        }}
        onKeyDownCapture={(event) => {
          if (event.key !== 'Escape') closeReason.current = null;
          props.onKeyDownCapture?.(event);
        }}
        onEscapeKeyDown={(event) => {
          closeReason.current = 'escape';
          props.onEscapeKeyDown?.(event);
        }}
        onCloseAutoFocus={(event) => {
          props.onCloseAutoFocus?.(event);
          if (closeReason.current === 'pointer') event.preventDefault();
          if (closeReason.current === 'escape' && !event.defaultPrevented) focus?.setHideFocusOutline(true);
          closeReason.current = null;
        }}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            'p-1',
            position === 'popper' &&
              'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
});
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label ref={ref} className={cn('px-2 py-1.5 text-sm font-semibold', className)} {...props} />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-default items-center rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator ref={ref} className={cn('bg-muted -mx-1 my-1 h-px', className)} {...props} />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

type Value = string | number;

export interface SelectOption<T extends Value> {
  value: T;
  label: string;
  menuLabel?: string;
  disabled?: boolean;
}

export type SelectOptions<T extends Value> = readonly (
  | SelectOption<T>
  | { group: string; options: readonly SelectOption<T>[] }
)[];

export interface OptionSelectProps<T extends Value> {
  options: SelectOptions<T>;
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  id?: string;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
}

// Radix는 빈 문자열을 선택 해제로 사용하므로, '전체' 값과 숫자 ID도 고유한 문자열로 변환한다.
const optionId = (value: Value) => `${typeof value}:${value}`;

const renderOption = <T extends Value>({ value, label, menuLabel, disabled }: SelectOption<T>) => (
  <SelectItem
    key={optionId(value)}
    value={optionId(value)}
    disabled={disabled}
    className="focus:bg-whiteGray min-h-11 max-w-[calc(100vw-48px)] break-words whitespace-normal"
  >
    {menuLabel ?? label}
  </SelectItem>
);

const OptionSelect = <T extends Value>({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  id,
  className,
  open,
  onOpenChange,
  onEscapeKeyDown,
}: OptionSelectProps<T>) => {
  const items = options.flatMap((entry) => ('group' in entry ? entry.options : [entry]));
  const selected = items.find((item) => item.value === value);

  return (
    <Select
      disabled={disabled}
      open={open}
      onOpenChange={onOpenChange}
      value={selected ? optionId(selected.value) : ''}
      onValueChange={(key) => {
        const item = items.find((option) => optionId(option.value) === key);
        if (item) onChange(item.value);
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel ?? (id ? undefined : (selected?.label ?? placeholder))}
        aria-describedby={ariaDescribedBy}
        className={className}
      >
        <SelectValue placeholder={placeholder}>{selected?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent
        collisionPadding={16}
        onEscapeKeyDown={onEscapeKeyDown}
        className="border-lightGray max-h-[min(24rem,var(--radix-select-content-available-height))] shadow-sm"
      >
        {options.map((entry, index) =>
          'group' in entry ? (
            <React.Fragment key={entry.group}>
              {index > 0 && <SelectSeparator />}
              <SelectGroup>
                <SelectLabel className="text-xs font-medium text-neutral-500">{entry.group}</SelectLabel>
                {entry.options.map(renderOption)}
              </SelectGroup>
            </React.Fragment>
          ) : (
            renderOption(entry)
          ),
        )}
      </SelectContent>
    </Select>
  );
};

export {
  OptionSelect,
  SelectChevron,
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
