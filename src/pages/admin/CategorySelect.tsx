import { OptionSelect } from '@components/ui/select';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { categoryOption } from '@queries/category';
import { contestsOption } from '@queries/contest';
import { useContestId } from '@hooks/useId';

interface CategorySelectProps {
  categoryId: string;
  onChange: (value: string) => void;
}

const CategorySelect = ({ categoryId, onChange }: CategorySelectProps) => {
  const contestId = useContestId();
  const { data: contests } = useSuspenseQuery(contestsOption());
  const { data: categories } = useSuspenseQuery(categoryOption());

  useEffect(() => {
    if (categories.length && contests) {
      if (!contestId) onChange(categories[0].categoryId.toString());
      else {
        const currentId = contests.find((contest) => contest.contestId === contestId)?.categoryId;
        if (currentId) onChange(String(currentId));
      }
    }
  }, [contests, categories, contestId]);

  return (
    <OptionSelect
      aria-label="대회 카테고리"
      className="w-[250px] max-w-full"
      value={categoryId}
      onChange={onChange}
      options={categories.map((category) => ({ value: String(category.categoryId), label: category.categoryName }))}
    />
  );
};

export default CategorySelect;
