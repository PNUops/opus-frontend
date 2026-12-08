import type { AssignedTeam } from '../types/roleAssignment';
import { Chip } from '@components/ui/chip';

interface RoleTeamChipProps {
  team: AssignedTeam;
}

export const RoleTeamChip = ({ team }: RoleTeamChipProps) => {
  return (
    <Chip variant="primary" className="bg-mainBlue/15">
      {team.teamName}
    </Chip>
  );
};
