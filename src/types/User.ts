import type { MemberRoleType, TeamMemberRoleType } from './MemberRoleType';

export type User = {
  id: number;
  name: string;
  roles: (MemberRoleType | TeamMemberRoleType)[];
};
