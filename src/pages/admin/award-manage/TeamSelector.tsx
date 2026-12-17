import { useState } from 'react';
import { OptionSelect } from '@components/ui/select';
import { TeamListItemResponseDto } from '@dto/teams/teamListDto';

interface TeamSelectorProps {
  teamList: TeamListItemResponseDto[];
  onChange: (teamId: number) => void;
}

const TeamSelector = ({ teamList, onChange }: TeamSelectorProps) => {
  const [selectedValue, setSelectedValue] = useState<number | null>(null);

  const handleValueChange = (value: number) => {
    setSelectedValue(value);
    onChange(value);
  };

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
      <label htmlFor="award-team" className="w-30 flex-shrink-0 text-sm leading-none">
        수상 팀
      </label>
      <OptionSelect
        id="award-team"
        value={selectedValue}
        placeholder="수상팀을 선택해주세요."
        onChange={handleValueChange}
        options={[
          { value: 0, label: '전체 보기' },
          ...teamList.map((team) => ({
            value: team.teamId,
            label: `${team.teamId}. ${team.teamName} - ${team.projectName}`,
          })),
        ]}
      />
    </div>
  );
};

export default TeamSelector;
