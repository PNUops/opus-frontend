import { useEffect, useRef, useState } from 'react';
import { Heart, LayoutGrid, Trophy, Users, type LucideIcon } from 'lucide-react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { type FallbackProps } from 'react-error-boundary';

import { mainStatsOption } from '@queries/statistics';
import { type MainStatsDto } from '@dto/statisticsDto';
import { Button } from '@components/ui/button';

type MetricKey = keyof MainStatsDto;
type MetricAccent = 'blue' | 'cyan' | 'coral' | 'lime';

interface MetricDefinition {
  key: MetricKey;
  eyebrow: 'CONTESTS' | 'PROJECTS' | 'REACTIONS' | 'COMMUNITY';
  label: string;
  unit: '개' | '명';
  focus: (value: string) => string;
  accent: MetricAccent;
  icon: LucideIcon;
  connector: string;
}

const METRICS: MetricDefinition[] = [
  {
    key: 'totalContests',
    connector: 'M 205 130 C 330 130 350 220 420 245',
    eyebrow: 'CONTESTS',
    label: '함께한 대회',
    unit: '개',
    focus: (value) => `${value}번의 도전이 OPUS에서 시작되었습니다.`,
    accent: 'blue',
    icon: Trophy,
  },
  {
    key: 'totalProjects',
    connector: 'M 205 430 C 330 430 350 340 420 315',
    eyebrow: 'PROJECTS',
    label: '완성된 프로젝트',
    unit: '개',
    focus: (value) => `${value}개의 아이디어가 완성된 결과로 이어졌습니다.`,
    accent: 'cyan',
    icon: LayoutGrid,
  },
  {
    key: 'totalLikes',
    connector: 'M 795 130 C 670 130 650 220 580 245',
    eyebrow: 'REACTIONS',
    label: '보낸 응원',
    unit: '개',
    focus: (value) => `${value}번의 응원이 동료의 프로젝트에 닿았습니다.`,
    accent: 'coral',
    icon: Heart,
  },
  {
    key: 'totalMembers',
    connector: 'M 795 430 C 670 430 650 340 580 315',
    eyebrow: 'COMMUNITY',
    label: '함께하는 구성원',
    unit: '명',
    focus: (value) => `${value}명이 OPUS를 함께 만들고 있습니다.`,
    accent: 'lime',
    icon: Users,
  },
];

const metricNumber = (index: number) => String(index + 1).padStart(2, '0');
const formatNumber = (value: number) => value.toLocaleString('ko-KR');

const useAnimatedNumber = (target: number) => {
  const [displayValue, setDisplayValue] = useState(target);
  const currentValueRef = useRef(target);

  useEffect(() => {
    if (currentValueRef.current === target) return;

    const updateValue = (value: number) => {
      currentValueRef.current = value;
      setDisplayValue(value);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateValue(target);
      return;
    }

    const startedAt = performance.now();
    const startValue = currentValueRef.current;
    const difference = target - startValue;
    let animationFrame = 0;

    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / 420, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      updateValue(Math.round(startValue + difference * easedProgress));

      if (progress < 1) animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [target]);

  return displayValue;
};

const ActiveMetric = ({ metric, value }: { metric: MetricDefinition; value: number }) => {
  const Icon = metric.icon;
  const animatedValue = useAnimatedNumber(value);

  return (
    <div className="opus-live-active" data-accent={metric.accent} aria-live="polite" aria-atomic="true">
      <span className="opus-live-active__orbit" aria-hidden="true" />
      <span className="opus-live-active__icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="opus-live-active__eyebrow">{metric.eyebrow}</span>
      <strong>
        {formatNumber(animatedValue)} <small>{metric.unit}</small>
      </strong>
      <span className="opus-live-active__label">{metric.label}</span>
    </div>
  );
};

const MetricConnectors = ({ currentKey }: { currentKey: MetricKey }) => (
  <svg className="opus-live-connectors" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
    {METRICS.map(({ key, connector }) => (
      <path key={key} data-metric={key} data-current={currentKey === key} d={connector} />
    ))}
  </svg>
);

const LiveIndexHeader = ({ loading = false }: { loading?: boolean }) => (
  <header className="opus-live-index__header">
    <p>LIVE INDEX</p>
    <div>
      <h1>숫자로 보는 OPUS</h1>
      <p>
        {loading
          ? 'OPUS에 쌓인 기록을 불러오고 있습니다.'
          : '도전하고, 완성하고, 서로를 응원하는 순간이 지금도 계속 쌓이고 있어요!'}
      </p>
    </div>
    {!loading && <span>숫자는 10분마다 업데이트 됩니다</span>}
  </header>
);

const LiveIndexView = () => {
  const [activeKey, setActiveKey] = useState<MetricKey>('totalLikes');
  const [previewKey, setPreviewKey] = useState<MetricKey | null>(null);
  const { data } = useSuspenseQuery(mainStatsOption);

  const currentKey = previewKey ?? activeKey;
  const currentIndex = METRICS.findIndex((metric) => metric.key === currentKey);
  const currentMetric = METRICS[currentIndex];
  const currentValue = data[currentMetric.key];

  const renderMetric = (metric: MetricDefinition, index: number) => {
    const Icon = metric.icon;
    const formattedValue = formatNumber(data[metric.key]);
    const isActive = activeKey === metric.key;
    const onPreview = () => setPreviewKey(metric.key);
    const onPreviewEnd = () => setPreviewKey(null);

    return (
      <Button
        key={metric.key}
        variant="unstyled"
        className="opus-live-metric [--button-accent:var(--metric-accent,var(--opus-home-cyan))]"
        data-metric={metric.key}
        data-accent={metric.accent}
        data-active={isActive}
        data-current={currentKey === metric.key}
        onMouseEnter={onPreview}
        onMouseLeave={onPreviewEnd}
        onFocus={onPreview}
        onBlur={onPreviewEnd}
        onClick={() => {
          setActiveKey(metric.key);
          setPreviewKey(null);
        }}
        aria-pressed={isActive}
        aria-label={`${metric.eyebrow}, ${formattedValue}${metric.unit} ${metric.label}${isActive ? ', 선택됨' : ''}`}
      >
        <span className="opus-live-metric__index">{metricNumber(index)}</span>
        <span className="opus-live-metric__icon" aria-hidden="true">
          <Icon />
        </span>
        <span className="opus-live-metric__content">
          <span className="opus-live-metric__eyebrow">{metric.eyebrow}</span>
          <strong>
            {formattedValue} <small>{metric.unit}</small>
          </strong>
          <span>{metric.label}</span>
        </span>
      </Button>
    );
  };

  return (
    <div className="opus-live-index">
      <LiveIndexHeader />

      <div className="opus-live-stage" data-current={currentMetric.accent}>
        <MetricConnectors currentKey={currentKey} />

        {METRICS.map(renderMetric)}

        <ActiveMetric metric={currentMetric} value={currentValue} />
      </div>

      <div className="opus-live-focus" data-accent={currentMetric.accent} aria-live="polite" aria-atomic="true">
        <span>FOCUS {metricNumber(currentIndex)}</span>
        <p>{currentMetric.focus(formatNumber(currentValue))}</p>
      </div>
    </div>
  );
};

export const LiveIndexSkeleton = () => (
  <div className="opus-live-index opus-live-index--loading" aria-label="OPUS 통계를 불러오는 중" aria-busy="true">
    <LiveIndexHeader loading />
    <div className="opus-live-skeleton" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <strong />
    </div>
  </div>
);

export const LiveIndexError = ({ resetErrorBoundary }: FallbackProps) => (
  <div className="opus-live-index opus-live-index--error" role="alert">
    <p>LIVE INDEX</p>
    <h1>OPUS의 기록을 불러오지 못했습니다.</h1>
    <Button variant="unstyled" onClick={resetErrorBoundary} className="[--button-accent:var(--opus-home-cyan)]">
      다시 불러오기 ↗
    </Button>
  </div>
);

export default LiveIndexView;
