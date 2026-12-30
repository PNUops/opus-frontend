import type { CSSProperties } from 'react';

import './PixelConversion.css';

const imageIcon = ['111111111', '100000101', '100100001', '101010001', '111001101', '111101111', '111111111'];

const webP = [
  '10001 0000 1000 1110',
  '10001 0110 1000 1001',
  '10101 1001 1110 1110',
  '10101 1110 1001 1000',
  '01010 0111 1110 1000',
];

function coordinates(rows: string[]) {
  return rows.flatMap((row, y) => Array.from(row).flatMap((cell, x) => (cell === '1' ? [{ x, y }] : [])));
}

const source = coordinates(imageIcon).sort((a, b) => b.x - a.x || a.y - b.y);

const pixels = coordinates(webP)
  .sort((a, b) => a.x - b.x || a.y - b.y)
  .map((target, index) => {
    const origin = source[index];

    const fromX = 8 + origin.x * 3;
    const fromY = 1 + origin.y * 3;
    const toX = 2 + target.x * 2;
    const toY = 6 + target.y * 2;

    return {
      '--source': `translate(${fromX}px, ${fromY}px)`,
      '--target': `translate(${toX}px, ${toY}px)`,
      animationDelay: `${index * 7}ms`,
    } as CSSProperties;
  });

export function PixelConversion() {
  return (
    <div role="status" className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center">
      <svg aria-hidden="true" viewBox="0 0 44 23" className="text-mainBlue w-20 max-w-full fill-current">
        {pixels.map((style, index) => (
          <rect key={index} width="2.8" height="2.8" className="conversion-pixel" style={style} />
        ))}
      </svg>
      <span className="sr-only text-xs motion-reduce:not-sr-only">WebP 변환 중</span>
    </div>
  );
}
