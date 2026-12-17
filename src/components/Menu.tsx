import { Skeleton } from '@components/ui/skeleton';
import { OptionSelect, type SelectOption } from '@components/ui/select';

interface MenuProps<T extends string | number> {
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
}

const Menu = <T extends string | number>({
  options,
  value,
  onChange,
  placeholder = '항목을 선택해주세요.',
  loading = false,
  error,
  emptyMessage = '다시 시도해주세요.',
}: MenuProps<T>) => {
  if (loading) {
    return <Skeleton className="border-lightGray h-[50px] w-full rounded-lg border bg-gray-100 sm:h-[46px]" />;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (options.length === 0) {
    return (
      <div className="bg-mainRed/10 border-mainRed text-mainRed rounded-full border px-3 py-1 text-xs">
        {emptyMessage}
      </div>
    );
  }

  return (
    <OptionSelect
      options={options}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="hover:border-mainGreen/40 focus-visible:border-mainGreen focus-visible:outline-mainGreen h-auto gap-2 rounded-lg px-5 py-3 text-left sm:leading-5"
    />
  );
};

export default Menu;
