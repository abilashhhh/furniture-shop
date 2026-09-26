"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/utils";

type Day = { date: string; label: string; revenue: number; orders: number };

// Validated against the white card surface (lightness band, chroma floor, contrast).
const BAR = "#a65f28";
const BAR_HOVER = "#7f4617";

/** Round axis: 3–4 evenly spaced ticks on a clean step (…, 20k, 25k, 30k, 50k, 1L, …). */
function axis(value: number) {
  if (value <= 0) return { max: 1000, ticks: [0, 250, 500, 750, 1000] };
  const raw = value / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 3, 5, 10].map((s) => s * magnitude).find((s) => s >= raw) ?? 10 * magnitude;
  const count = Math.ceil(value / step);
  return { max: step * count, ticks: Array.from({ length: count + 1 }, (_, i) => i * step) };
}

function compact(value: number) {
  if (value >= 100000) return `₹${+(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${+(value / 1000).toFixed(0)}k`;
  return `₹${value}`;
}

export function RevenueChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const { max, ticks } = axis(Math.max(...days.map((d) => d.revenue)));
  const peak = days.reduce((best, d, i) => (d.revenue > days[best].revenue ? i : best), 0);

  return (
    <div>
      <div className="relative flex h-60 gap-3">
        {/* Y axis */}
        <div className="relative w-10 shrink-0 text-right text-[11px] text-muted tabular-nums">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / max) * 100}%` }}>
              {compact(t)}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* Gridlines */}
          {ticks.map((t) => (
            <span key={t} className="absolute inset-x-0 h-px bg-line/80" style={{ bottom: `${(t / max) * 100}%` }} aria-hidden />
          ))}

          {/* Columns */}
          <div className="absolute inset-0 flex items-end" onMouseLeave={() => setActive(null)}>
            {days.map((d, i) => {
              const h = (d.revenue / max) * 100;
              const isActive = active === i;
              return (
                <div
                  key={d.date}
                  className="relative flex h-full flex-1 items-end justify-center px-[1px]"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  tabIndex={0}
                  aria-label={`${d.label}: ${formatPrice(d.revenue)} from ${d.orders} orders`}
                >
                  {isActive && <span className="absolute inset-y-0 inset-x-0.5 rounded-md bg-ink/[0.035]" aria-hidden />}
                  <span
                    className="relative w-full max-w-6 rounded-t-[4px] transition-[height,background-color] duration-500"
                    style={{
                      height: d.revenue > 0 ? `max(${h}%, 3px)` : 0,
                      background: isActive ? BAR_HOVER : BAR,
                    }}
                  />
                  {i === peak && d.revenue > 0 && active === null && (
                    <span
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-full pb-1 text-[11px] font-medium whitespace-nowrap text-ink-soft"
                      style={{ bottom: `${h}%` }}
                    >
                      {compact(d.revenue)}
                    </span>
                  )}
                  {isActive && (
                    <div
                      className={`pointer-events-none absolute z-10 mb-2 w-max -translate-y-full rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lg shadow-ink/10 ${
                        i < 3 ? "left-0" : i > days.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                      }`}
                      style={{ bottom: `${h}%` }}
                    >
                      <p className="text-muted">{d.label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums">{formatPrice(d.revenue)}</p>
                      <p className="text-muted">
                        {d.orders} {d.orders === 1 ? "order" : "orders"}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* X axis */}
      <div className="mt-2 flex gap-3">
        <span className="w-10 shrink-0" />
        <div className="flex flex-1">
          {days.map((d, i) => (
            <span
              key={d.date}
              className={`flex-1 text-center text-[11px] text-muted tabular-nums ${i % 2 === 1 ? "max-sm:invisible" : ""}`}
            >
              {d.label.split(" ")[0]}
            </span>
          ))}
        </div>
      </div>

      {/* Accessible table view */}
      <table className="sr-only">
        <caption>Daily revenue</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Revenue</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <td>{d.label}</td>
              <td>{formatPrice(d.revenue)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
