import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ContestProjectPreview } from './ContestProjectPreview';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { type FallbackProps } from 'react-error-boundary';
import dayjs from 'dayjs';
import { contestsOption, currentContestOption } from '@queries/contest';
import { type CurrentContestResponseDto } from '@dto/contestsDto';
import { bannerOption } from '@queries/banner';
import { useImageObjectUrl } from '@hooks/useImageBlob';
import SectionScrollHeader from './SectionScrollHeader';
import { Button } from '@components/ui/button';

const geometryPatterns = ['dots', 'lines', 'arc', 'quarter'] as const;

const ContestSectionHeader = ({ title }: { title: string }) => (
  <SectionScrollHeader className="opus-contest-region__header" eyebrow="CONTEST" title={title} />
);

export const ContestGridSkeleton = () => (
  <section className="opus-contest-region" aria-label="대회 목록을 불러오는 중" aria-busy="true">
    <ContestSectionHeader title="현재 진행 중인 대회" />
    <div className="opus-contest-skeleton">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="opus-contest-skeleton__item" aria-hidden="true">
          <div className="opus-contest-skeleton__line" />
          <div className="opus-contest-skeleton__line" />
          <div className="opus-contest-skeleton__line" />
        </div>
      ))}
    </div>
  </section>
);

export const ContestGridError = ({ resetErrorBoundary }: FallbackProps) => (
  <section className="opus-contest-error" role="alert" aria-labelledby="contest-error-title">
    <p className="opus-contest-error__number" aria-hidden="true">
      !
    </p>
    <h2 id="contest-error-title">대회 정보를 불러오지 못했습니다.</h2>
    <Button variant="unstyled" onClick={resetErrorBoundary}>
      다시 시도 ↗
    </Button>
  </section>
);

const getGeometryPieceCount = (pattern: (typeof geometryPatterns)[number]) => {
  if (pattern === 'dots') return 40;
  if (pattern === 'lines') return 9;
  return 0;
};

const getContestStatus = (contest: CurrentContestResponseDto) => {
  const today = dayjs();
  const startAt = dayjs(contest.voteStartAt);
  const endAt = dayjs(contest.voteEndAt);

  if (today.isBefore(startAt, 'day')) return '투표 예정';
  if (today.isAfter(endAt, 'day')) return '투표 종료';
  return '투표 진행 중';
};

const getGridLayout = (contestCount: number) => {
  if (contestCount <= 1) return 'single';
  if (contestCount === 2) return 'pair';
  if (contestCount === 3) return 'trio';
  return 'multiple';
};

const ContestPeriod = ({ contest }: { contest: CurrentContestResponseDto }) => {
  const startAt = dayjs(contest.voteStartAt);
  const endAt = dayjs(contest.voteEndAt);
  const endLabel = startAt.year() === endAt.year() ? endAt.format('MM. DD') : endAt.format('YYYY. MM. DD');

  return (
    <p className="opus-contest-card__period">
      <time dateTime={startAt.format('YYYY-MM-DD')}>{startAt.format('YYYY. MM. DD')}</time>
      <span aria-hidden="true"> — </span>
      <time dateTime={endAt.format('YYYY-MM-DD')}>{endLabel}</time>
    </p>
  );
};

const ContestPoster = ({ contest }: { contest: CurrentContestResponseDto }) => {
  const { data: posterBlob, isLoading } = useQuery(bannerOption(contest.contestId));
  const posterUrl = useImageObjectUrl(posterBlob);

  if (!isLoading && !posterUrl) return null;

  return (
    <span className="opus-contest-card__poster" data-loading={isLoading}>
      {posterUrl && <img src={posterUrl} alt={`${contest.contestName} 대회 홍보 배너`} />}
      <span className="opus-contest-card__poster-shade" aria-hidden="true" />
    </span>
  );
};

const CurrentContestSection = () => {
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const { data: currentContests } = useSuspenseQuery(currentContestOption());
  const { data: allContests } = useSuspenseQuery(contestsOption());

  const hasCurrentContests = currentContests.length > 0;
  const recentContests = [...allContests].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 3);

  if (!hasCurrentContests && recentContests.length === 0) {
    return (
      <section className="opus-contest-region" aria-label="대회 목록">
        <ContestSectionHeader title="대회" />
        <p className="opus-contest-region__empty">아직 등록된 대회가 없습니다.</p>
      </section>
    );
  }

  if (!hasCurrentContests) {
    return (
      <section id="contest-section" className="opus-contest-region" aria-label={`최근 대회 ${recentContests.length}개`}>
        <ContestSectionHeader title="최근 대회" />
        <div className="opus-contest-grid" data-layout={getGridLayout(recentContests.length)}>
          {recentContests.map((contest, index) => {
            const geometryPattern = geometryPatterns[index % geometryPatterns.length];

            return (
              <article
                key={contest.contestId}
                className="opus-contest-card"
                style={{ animationDelay: `${280 + Math.min(index, 8) * 85}ms` }}
              >
                <Link
                  to={`/contest/${contest.contestId}`}
                  viewTransition
                  className="opus-contest-card__link"
                  aria-label={`${contest.contestName} 대회 보기`}
                >
                  <div className="opus-contest-card__top">
                    <span className="opus-contest-card__number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="opus-contest-card__geometry" data-pattern={geometryPattern} aria-hidden="true">
                      {Array.from({ length: getGeometryPieceCount(geometryPattern) }).map((_, pieceIndex) => (
                        <span key={pieceIndex} />
                      ))}
                    </span>
                  </div>

                  <h2 className="opus-contest-card__title">{contest.contestName}</h2>

                  <div className="opus-contest-card__details">
                    <p className="opus-contest-card__period">
                      <time dateTime={dayjs(contest.updatedAt).format('YYYY-MM-DD')}>
                        {dayjs(contest.updatedAt).format('YYYY. MM. DD')}
                      </time>
                    </p>
                    <span className="opus-contest-card__status">최근 업데이트</span>
                    <span className="opus-contest-card__cta" aria-hidden="true">
                      대회 보기 <span className="opus-contest-card__arrow">↗</span>
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="opus-contest-region" aria-label={`현재 진행 중인 대회 ${currentContests.length}개`}>
      <ContestSectionHeader title="현재 진행 중인 대회" />
      <div className="opus-contest-grid contest-gallery" data-layout={getGridLayout(currentContests.length)}>
        {currentContests.map((contest, index) => {
          const geometryPattern = /해커톤/.test(contest.categoryName)
            ? 'lines'
            : /졸업/.test(contest.categoryName)
              ? 'arc'
              : geometryPatterns[contest.contestId % geometryPatterns.length];

          return (
            <article
              key={contest.contestId}
              className="opus-contest-card"
              style={{ animationDelay: `${280 + Math.min(index, 8) * 85}ms` }}
            >
              <Link
                to={`/contest/${contest.contestId}`}
                viewTransition
                className="opus-contest-card__link"
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHovered(contest.contestId);
                }}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setFocused(contest.contestId)}
                onBlur={() => setFocused(null)}
                aria-label={`${contest.contestName} 대회 보기`}
              >
                <ContestPoster contest={contest} />
                {(hovered ?? focused) === contest.contestId && <ContestProjectPreview contestId={contest.contestId} />}
                <div className="opus-contest-card__top">
                  <span className="opus-contest-card__number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="opus-contest-card__geometry" data-pattern={geometryPattern} aria-hidden="true">
                    {Array.from({ length: getGeometryPieceCount(geometryPattern) }).map((_, pieceIndex) => (
                      <span key={pieceIndex} />
                    ))}
                  </span>
                </div>

                <h2 className="opus-contest-card__title">{contest.contestName}</h2>

                <div className="opus-contest-card__details">
                  <ContestPeriod contest={contest} />
                  <span className="opus-contest-card__status">{getContestStatus(contest)}</span>
                  <span className="opus-contest-card__cta" aria-hidden="true">
                    대회 보기 <span className="opus-contest-card__arrow">↗</span>
                  </span>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default CurrentContestSection;
