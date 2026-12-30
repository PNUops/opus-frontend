export interface MainStatsDto {
  totalMembers: number;
  totalProjects: number;
  totalLikes: number;
  totalContests: number;
}

export interface VoteRankingDto {
  rank: number;
  teamName: string;
  projectName: string;
  trackName: string;
  voteCount: number;
}

export interface VoteStatsDto {
  totalVotes: number;
  totalVoters: number;
  averageVotesPerVoter: number;
}

export interface VoteLogItemDto {
  teamName: string;
  voterName: string | null;
  voterEmail: string | null;
  votedAt: string;
}
