import { useState } from 'react';
import { Option } from '../hooks/useFilterQueryData';
import { FaChevronDown, FaCheck } from 'react-icons/fa6';
import { Button } from '@components/ui/button';

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}

const FilterDropDown = <T extends string>({ label, value, options, onChange }: Props<T>) => {
  const [open, setOpen] = useState(false);
  const isActive = value !== '';

  return (
    <div className="relative">
      <Button
        variant="unstyled"
        onClick={() => setOpen((prev) => !prev)}
        className={` ${
          isActive ? 'bg-mainBlue text-white [--button-accent:var(--color-mainBlue)]' : 'bg-whiteGray text-black'
        } flex items-center gap-1 rounded-sm px-2 py-1 text-sm`}
      >
        {label}
        <FaChevronDown />
      </Button>

      {open && (
        <div className="bg-whiteGray absolute mt-1 rounded-sm p-2">
          {options.map((opt) => {
            const checked = value === opt.value;

            return (
              <Button
                variant="unstyled"
                key={opt.value}
                className="hover:bg-lightGray flex items-center gap-2 px-2 py-1"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                {checked && <FaCheck />}
                {opt.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FilterDropDown;
