"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function AnalyticsCharts({
  daily,
  sources,
}: {
  daily: Array<{ day: string; revenue: number }>;
  sources: Array<{ source: string; orders: number; revenue: number }>;
}) {
  return (
    <div className="grid gap-gutter-lg lg:grid-cols-2">
      <section className="h-80 rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 className="mb-3 font-headline text-title-lg text-ink-purple">Revenue by Lagos day</h2>
        <ResponsiveContainer width="100%" height="88%">
          <BarChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFE8FC" />
            <XAxis dataKey="day" tick={{ fill: "#5C536B", fontSize: 12 }} />
            <YAxis tick={{ fill: "#5C536B", fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="revenue" fill="#621BB0" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="h-80 rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 className="mb-3 font-headline text-title-lg text-ink-purple">Website vs walk-in</h2>
        <ResponsiveContainer width="100%" height="88%">
          <BarChart data={sources}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFE8FC" />
            <XAxis dataKey="source" tick={{ fill: "#5C536B", fontSize: 12 }} />
            <YAxis tick={{ fill: "#5C536B", fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="orders" fill="#F765A3" radius={[6, 6, 0, 0]} />
            <Bar dataKey="revenue" fill="#2D0852" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
