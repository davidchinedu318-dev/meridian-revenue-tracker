'use client';

import { useState } from 'react';
import { compactNumber, money, monthLong } from '@/lib/format';

const W = 720;
const H = 280;
const PAD = { t: 12, r: 12, b: 30, l: 52 };

function niceStep(v) {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / pow;
  const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return n * pow;
}

export default function BarChart({ data, currency }) {
  const [hover, setHover] = useState(null);

  const maxVal = Math.max(1, ...data.flatMap((d) => [d.income, d.expenses]));
  const step = niceStep(maxVal / 4);
  const top = step * 4;
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const band = innerW / data.length;
  const barW = Math.min(24, band * 0.3);
  const y = (v) => PAD.t + innerH - (v / top) * innerH;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const active = hover !== null ? data[hover] : null;

  return (
    <div>
      <div className="chart-readout" aria-live="polite">
        {active ? (
          <>
            <strong>{monthLong(active.key)}</strong>
            <span className="swatch income" />
            Revenue {money(active.income, currency, { decimals: 0 })}
            <span className="swatch expense" />
            Expenses {money(active.expenses, currency, { decimals: 0 })}
            <span>Net {money(active.income - active.expenses, currency, { decimals: 0 })}</span>
          </>
        ) : (
          <>
            <span className="swatch income" />
            Revenue
            <span className="swatch expense" />
            Expenses
            <span className="muted">Hover over a month for the exact figures</span>
          </>
        )}
      </div>

      <svg
        className="chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Monthly revenue and expenses"
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="grid-line" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="axis-text">
              {compactNumber(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = PAD.l + band * i + band / 2;
          const isActive = hover === i;
          return (
            <g key={d.key} opacity={hover === null || isActive ? 1 : 0.45}>
              <rect
                x={cx - barW - 2}
                y={y(d.income)}
                width={barW}
                height={Math.max(0, PAD.t + innerH - y(d.income))}
                rx="3"
                className="bar-income"
              />
              <rect
                x={cx + 2}
                y={y(d.expenses)}
                width={barW}
                height={Math.max(0, PAD.t + innerH - y(d.expenses))}
                rx="3"
                className="bar-expense"
              />
              <text x={cx} y={H - 10} textAnchor="middle" className="axis-text">
                {d.label}
              </text>
              <rect
                x={PAD.l + band * i}
                y={PAD.t}
                width={band}
                height={innerH + PAD.b}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover(i)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
