import { OptionSelect, type SelectOption } from '@components/ui/select';
import { cn } from '@utils/classname';

interface FilterDropDownProps<T extends string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}

const FilterDropDown = <T extends string>({ options, value, onChange }: FilterDropDownProps<T>) => (
  <OptionSelect
    options={options}
    value={value}
    onChange={onChange}
    placeholder={options[0]?.label}
    className={cn(
      'h-auto min-h-0 w-fit max-w-48 gap-1 rounded-sm border-0 px-2 py-1 text-sm font-medium',
      value && value !== options[0]?.value
        ? 'bg-mainBlue text-white hover:bg-sky-800'
        : 'bg-whiteGray hover:bg-lightGray text-black',
    )}
  />
);

export default FilterDropDown;
