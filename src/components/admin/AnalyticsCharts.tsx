"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function AnalyticsCharts({
  daily,
  sources,
}: {
  daily: Array<{ day: string; revenue: number }>;
  sources: Array<{ source: string; orders: number; revenue: number }>;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="h-72 rounded border p-4">
        <h2 className="mb-3 font-bold">Revenue by Lagos day</h2>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={daily}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis /><Tooltip /><Bar dataKey="revenue" fill="#9C01E6" /></BarChart>
        </ResponsiveContainer>
      </section>
      <section className="h-72 rounded border p-4">
        <h2 className="mb-3 font-bold">Website vs walk-in</h2>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={sources}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="source" /><YAxis /><Tooltip /><Legend /><Bar dataKey="orders" fill="#E40A7D" /><Bar dataKey="revenue" fill="#9C01E6" /></BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
