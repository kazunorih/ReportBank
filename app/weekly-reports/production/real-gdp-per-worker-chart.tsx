"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartScale } from "@/lib/reports/chart-scale";
import totals from "@/lib/reports/data/gdp-totals-2026-09-08.json";
import labour from "@/lib/reports/data/labour-force.json";
import FixedAxisChart, { plotMargin, xAxisHeight } from "../fixed-axis-chart";

const octoberEmployment = new Map(labour.points
  .filter(point => point.month.endsWith("-10"))
  .map(point => [Number(point.month.slice(0, 4)), point.employed]));

const data = totals.points.flatMap(({ year, real }) => {
  const employed = octoberEmployment.get(year);
  if (employed == null || employed <= 0) return [];

  // GDP is in billions of yen and employment is in units of 10,000 people.
  return [{ year, realGdpPerWorker: real * 10 / employed }];
});

const title = "就業者一人当たり実質GDP";
const formatYear = (year: number) => `${year}年`;
const formatValue = (value: number) => value.toLocaleString("ja-JP", { maximumFractionDigits: 1 });

export default function RealGdpPerWorkerChart() {
  const left = chartScale(data.map(point => point.realGdpPerWorker));

  return (
    <section className="min-w-0 rounded-2xl bg-white px-4 py-6 sm:p-6" aria-labelledby="real-gdp-per-worker">
      <p className="text-xs font-semibold tracking-widest text-sky-700">FIGURE 01-4</p>
      <h2 id="real-gdp-per-worker" className="mt-2 text-xl font-semibold sm:text-2xl">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-slate-500">
        各年の暦年実質GDP（2020年連鎖価格）を、同じ年の10月の就業者総数（全国・男女計・原数値）で割った値です。両方の数値がそろう年を表示しています。
      </p>
      <FixedAxisChart left={left} leftUnit="実質GDP（万円／人）" minWidth={Math.max(900, data.length * 52 + 120)} height={380} label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={plotMargin} accessibilityLayer>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="year" height={xAxisHeight} interval={0} angle={-45} textAnchor="end" tick={{ fontSize: 11 }} tickFormatter={formatYear} />
            <YAxis hide width={0} domain={left.domain} ticks={left.ticks} />
            <Tooltip labelFormatter={year => formatYear(Number(year))} formatter={value => `${formatValue(Number(value))} 万円／人`} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="realGdpPerWorker" name={title} fill="#7bb9e5" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </FixedAxisChart>
      <p className="mt-5 text-xs leading-6 text-slate-500">
        実質GDPは内閣府「<a href={totals.indexUrl} className="text-sky-700 underline">{totals.releaseName}</a>」（{totals.releaseDate}公表）の暦年値を使用しています。FIGURE 01とは改訂時点が異なります。就業者総数はFIGURE 01-3と同じ総務省統計局「労働力調査」の10月分です。
      </p>
    </section>
  );
}
