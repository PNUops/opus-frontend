import { useEffect, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMediaQuery } from '@react-hookz/web';
import { getContestTeamsPublic } from '@apis/contest';
import { getThumbnail } from '@apis/projectEditor';
import { teamThumbnailQueryKey } from '@hooks/useTeamThumbnail';

export function ContestProjectPreview({ contestId }: { contestId: number }) {
  const { data: teams } = useQuery({
    queryKey: ['publicContestTeams', contestId],
    queryFn: () => getContestTeamsPublic(contestId),
    staleTime: 300000,
    retry: false,
  });
  const projects = teams?.filter((team) => team.projectName?.trim()).slice(0, 3) ?? [];
  const results = useQueries({
    queries: projects.map((team) => ({
      queryKey: teamThumbnailQueryKey(team.teamId),
      queryFn: () => getThumbnail(team.teamId),
      staleTime: 300000,
    })),
  });
  const images = results.flatMap(({ data }, index) =>
    data?.status === 'success' ? [{ url: data.url, name: projects[index].projectName }] : [],
  );
  const [index, setIndex] = useState(0);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    if (images.length < 2 || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % images.length), 2400);
    return () => window.clearInterval(timer);
  }, [images.length, reducedMotion]);
  const image = images[index % images.length];
  return image ? (
    <figure className="contest-project-preview" aria-hidden="true">
      <img src={image.url} alt="" />
      <figcaption>{image.name}</figcaption>
    </figure>
  ) : null;
}
