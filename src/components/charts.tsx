import { useId, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useSize, useTween } from '../hooks/motion';
import { money, shortMoney } from '../data/select';

export interface Point {
  label: string;
  value: number;
}

const niceTop = (value: number) => {
  const step = 10 ** Math.floor(Math.log10(Math.max(1, value)));
  return [1, 1.5, 2, 3, 4, 5, 8, 10].map((factor) => factor * step).find((top) => top >= value) ?? value;
};

/** A smooth line through every point that never swings above or below its neighbours. */
function smooth(points: [number, number][]) {
  const first = points[0];
  if (!first) return '';
  const slope = points.map(([x, y], index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after) return 0;
    const left = (y - before[1]) / (x - before[0]);
    const right = (after[1] - y) / (after[0] - x);
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  });
  let path = `M${first[0]},${first[1]}`;
  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1]!;
    const [x1, y1] = points[index]!;
    const third = (x1 - x0) / 3;
    path += `C${x0 + third},${y0 + slope[index - 1]! * third} ${x1 - third},${y1 - slope[index]! * third} ${x1},${y1}`;
  }
  return path;
}

function DataTable({ caption, points }: { caption: string; points: Point[] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.label}>
              <th scope="row">{point.label}</th>
              <td>{money(point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function usePick(count: number) {
  const [picked, setPicked] = useState<number | null>(null);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setPicked(null);
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    setPicked((now) => (now === null ? (step > 0 ? 0 : count - 1) : Math.min(count - 1, Math.max(0, now + step))));
  };
  return { picked: picked !== null && picked < count ? picked : null, setPicked, onKeyDown };
}

const EDGE = { left: 44, right: 10, top: 24, bottom: 22 };

interface ChartProps {
  points: Point[];
  title: string;
}

export function LineChart({ points, title }: ChartProps) {
  const [ref, { width, height }] = useSize<HTMLDivElement>();
  const fill = useId();
  const { picked, setPicked, onKeyDown } = usePick(points.length);
  const top = niceTop(Math.max(...points.map((point) => point.value)));
  const inner = { width: width - EDGE.left - EDGE.right, height: height - EDGE.top - EDGE.bottom };
  const base = EDGE.top + inner.height;
  const place = points.map((point, index): [number, number] => [
    EDGE.left + (inner.width * index) / Math.max(1, points.length - 1),
    base - (inner.height * point.value) / top,
  ]);
  const best = points.reduce((high, point, index) => (point.value > points[high]!.value ? index : high), 0);
  const active = picked ?? best;
  const spot = place[active];
  const line = smooth(place);

  const onPointerMove = (event: PointerEvent) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - EDGE.left;
    setPicked(Math.min(points.length - 1, Math.max(0, Math.round((x / inner.width) * (points.length - 1)))));
  };

  return (
    <div ref={ref} className="chart" role="group" aria-label={`${title}. Ox düymələri ilə aylara baxın.`} tabIndex={0} onKeyDown={onKeyDown} onBlur={() => setPicked(null)} onPointerMove={onPointerMove} onPointerLeave={() => setPicked(null)}>
      {width > 0 && spot && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" className="wash-top" />
              <stop offset="1" className="wash-end" />
            </linearGradient>
          </defs>
          {[0, top / 2, top].map((tick) => (
            <g key={tick}>
              <line className="grid" x1={EDGE.left} x2={width - EDGE.right} y1={base - (inner.height * tick) / top} y2={base - (inner.height * tick) / top} />
              <text className="tick" x={0} y={base - (inner.height * tick) / top + 4}>
                {tick === 0 ? '0' : shortMoney(tick).replace(/ ₼$/, '')}
              </text>
            </g>
          ))}
          <g key={points.length}>
            <path className="area" d={`${line}L${place.at(-1)![0]},${base}L${EDGE.left},${base}Z`} fill={`url(#${fill})`} />
            <path className="line" d={line} pathLength={1} />
          </g>
          {points.map((point, index) => (
            <text key={point.label} className="tick" data-on={index === picked || undefined} x={place[index]![0]} y={height - 4} textAnchor="middle">
              {inner.width / points.length > 21.5 || index % 2 === 1 ? point.label : ''}
            </text>
          ))}
          {picked !== null && <line className="cross" x1={spot[0]} x2={spot[0]} y1={EDGE.top} y2={base} />}
          <g className="spot">
            <circle cx={spot[0]} cy={spot[1]} r={5} />
            <text x={Math.min(width - 34, Math.max(EDGE.left + 30, spot[0]))} y={Math.max(12, spot[1] - 11)} textAnchor="middle">
              {shortMoney(points[active]!.value)}
            </text>
          </g>
        </svg>
      )}
      <DataTable caption={title} points={points} />
      <span className="sr-only" role="status">
        {picked !== null ? `${points[picked]!.label}: ${money(points[picked]!.value)}` : ''}
      </span>
    </div>
  );
}

export function ColumnChart({ points, title }: ChartProps) {
  const [ref, { width, height }] = useSize<HTMLDivElement>();
  const { picked, setPicked, onKeyDown } = usePick(points.length);
  const grow = useTween(1, 1100, 260);
  const top = niceTop(Math.max(...points.map((point) => point.value)));
  const inner = { width: width - EDGE.left - EDGE.right, height: height - EDGE.top - EDGE.bottom };
  const base = EDGE.top + inner.height;
  const slot = inner.width / points.length;
  const bar = Math.min(24, slot * 0.6);

  return (
    <div ref={ref} className="chart" role="group" aria-label={`${title}. Ox düymələri ilə aylara baxın.`} tabIndex={0} onKeyDown={onKeyDown} onBlur={() => setPicked(null)} onPointerLeave={() => setPicked(null)}>
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          {[0, top / 2, top].map((tick) => (
            <g key={tick}>
              <line className="grid" x1={EDGE.left} x2={width - EDGE.right} y1={base - (inner.height * tick) / top} y2={base - (inner.height * tick) / top} />
              <text className="tick" x={0} y={base - (inner.height * tick) / top + 4}>
                {tick === 0 ? '0' : shortMoney(tick).replace(/ ₼$/, '')}
              </text>
            </g>
          ))}
          {points.map((point, index) => {
            const centre = EDGE.left + slot * (index + 0.5);
            const wave = Math.min(1, Math.max(0, grow * 1.6 - index * 0.05));
            const size = Math.max(0, ((inner.height * point.value) / top) * wave);
            const round = Math.min(4, size);
            const on = index === picked;
            return (
              <g key={point.label} onPointerEnter={() => setPicked(index)}>
                <rect x={EDGE.left + slot * index} y={EDGE.top} width={slot} height={inner.height + EDGE.bottom} fill="transparent" />
                <path
                  className="column"
                  data-dim={(picked !== null && !on) || undefined}
                  d={`M${centre - bar / 2},${base}v${-(size - round)}q0,${-round} ${round},${-round}h${bar - 2 * round}q${round},0 ${round},${round}v${size - round}Z`}
                />
                <text className="tick" data-on={on || undefined} x={centre} y={height - 4} textAnchor="middle">
                  {slot > 21.5 || index % 2 === 1 ? point.label : ''}
                </text>
                {on && (
                  <text className="cap" x={Math.min(width - 34, Math.max(EDGE.left + 20, centre))} y={base - size - 8} textAnchor="middle">
                    {shortMoney(point.value)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      <DataTable caption={title} points={points} />
      <span className="sr-only" role="status">
        {picked !== null ? `${points[picked]!.label}: ${money(points[picked]!.value)}` : ''}
      </span>
    </div>
  );
}

export interface BarRow {
  label: string;
  size: number;
  value: string;
  /** Shown in place of the value while the row is hovered or focused. */
  more?: string;
}

export function Bars({ rows, tone }: { rows: BarRow[]; tone: 'blue' | 'green' }) {
  const top = Math.max(...rows.map((row) => row.size), 0.0001);
  return (
    <ul className="bars" data-tone={tone}>
      {rows.map((row, index) => (
        <li key={row.label} tabIndex={row.more ? 0 : undefined} style={{ '--size': row.size / top, '--i': index } as CSSProperties}>
          <span>{row.label}</span>
          <i aria-hidden="true" />
          <b>{row.value}</b>
          {row.more && <em>{row.more}</em>}
        </li>
      ))}
    </ul>
  );
}

const RADIUS = 84;
const arc = (from: number, to: number) => {
  const point = (part: number) => {
    const angle = Math.PI * (1 - part);
    return `${100 + RADIUS * Math.cos(angle)},${98 - RADIUS * Math.sin(angle)}`;
  };
  return `M${point(from)}A${RADIUS},${RADIUS} 0 0 1 ${point(to)}`;
};

/** Half a ring: each part is one service, the empty rest is what is still missing from the target. */
export function Gauge({ parts, target }: { parts: { id: string; value: number }[]; target: number }) {
  const grow = useTween(1, 1300, 300);
  const total = parts.reduce((all, part) => all + part.value, 0);
  const whole = Math.max(target, total);
  let start = 0;
  return (
    <svg className="gauge" viewBox="0 0 200 106" aria-hidden="true">
      <path className="gauge-rest" d={arc(0, 1)} />
      {parts.map((part) => {
        const from = start;
        start += part.value / whole;
        const end = Math.min(start, grow) - 0.007;
        return end > from ? <path key={part.id} className="gauge-part" data-service={part.id} d={arc(from, end)} /> : null;
      })}
    </svg>
  );
}

export function Ring({ part }: { part: number }) {
  const shown = useTween(part, 1000, 200);
  return (
    <svg className="ring" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="15" />
      <circle cx="18" cy="18" r="15" pathLength={100} strokeDasharray={`${shown * 100} 100`} className="ring-done" />
    </svg>
  );
}
