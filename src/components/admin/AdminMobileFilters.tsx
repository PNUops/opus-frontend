import { useEffect, useId, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@react-hookz/web';
import { SlidersHorizontal } from 'lucide-react';
import { Sheet, SheetClose, SheetTrigger } from '@components/ui/sheet';
import { BottomSheetContent } from '@components/ui/bottom-sheet';
import { OptionSelect, type SelectOptions } from '@components/ui/select';
import { Button } from '@components/ui/button';
import { AdminFilterSelect } from './AdminFilterSelect';

interface FilterField {
  id: string;
  label: string;
  ariaLabel?: string;
  value: string;
  options: SelectOptions<string>;
  onChange: (value: string) => void;
}

/** 모바일의 짧은 필터 선택만 시트에 모으고, 검색어 입력과 결과는 본문에 남깁니다. */
export const AdminMobileFilters = ({
  title,
  fields,
  onReset,
  children,
}: {
  title: string;
  fields: readonly FilterField[];
  onReset: () => void;
  children?: ReactNode;
}) => {
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [open, setOpen] = useState(false);
  const [openField, setOpenField] = useState<string | null>(null);
  const id = useId();
  const count = fields.filter((field) => field.value !== '').length;

  useEffect(() => {
    if (!isMobile) {
      setOpen(false);
      setOpenField(null);
    }
  }, [isMobile]);
  if (!isMobile)
    return (
      children ??
      fields.map((field) => (
        <AdminFilterSelect
          key={field.id}
          aria-label={field.ariaLabel}
          className="max-w-64"
          value={field.value}
          options={field.options}
          onChange={field.onChange}
        />
      ))
    );

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setOpenField(null);
      }}
    >
      <SheetTrigger asChild>
        <Button
          variant="unstyled"
          className="border-lightGray text-mainBlue flex min-h-11 shrink-0 items-center gap-2 rounded-md border bg-white px-3 text-sm"
        >
          <SlidersHorizontal size={16} aria-hidden />
          필터{count > 0 && <span aria-label={`${count}개 적용`}>{count}</span>}
        </Button>
      </SheetTrigger>
      <BottomSheetContent
        title={title}
        closeLabel="필터 닫기"
        onEscapeKeyDown={(event) => {
          if (openField !== null) event.preventDefault();
        }}
        footer={
          <>
            <Button
              variant="unstyled"
              onClick={onReset}
              className="border-lightGray min-h-11 rounded-md border px-5 text-sm text-neutral-700"
            >
              초기화
            </Button>
            <SheetClose asChild>
              <Button
                variant="unstyled"
                className="bg-mainBlue min-h-11 flex-1 rounded-md px-5 text-sm font-medium text-white [--button-accent:var(--color-mainBlue)]"
              >
                결과 보기
              </Button>
            </SheetClose>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {fields.map((field) => (
            <div key={field.id} className="flex flex-col gap-2">
              <label htmlFor={`${id}-${field.id}`} className="text-sm font-medium text-neutral-800">
                {field.label}
              </label>
              <OptionSelect
                id={`${id}-${field.id}`}
                value={field.value}
                options={field.options}
                onChange={field.onChange}
                open={openField === field.id}
                onOpenChange={(nextOpen) => setOpenField(nextOpen ? field.id : null)}
                onEscapeKeyDown={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setOpenField(null);
                }}
              />
            </div>
          ))}
        </div>
      </BottomSheetContent>
    </Sheet>
  );
};
