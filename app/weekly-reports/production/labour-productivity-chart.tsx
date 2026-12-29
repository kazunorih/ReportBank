"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import productivity from "@/lib/reports/data/labour-productivity.json";
import FixedAxisChart, { plotMargin, xAxisHeight } from "../fixed-axis-chart";

const data = productivity.points;
const title = "実質時間あたり労働生産性";
const first = data[0];
const latest = data[data.length - 1];
const formatYear = (year: number) => `${year}年度`;
const formatRate = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

export default function LabourProductivityChart() {
  const left = { domain: [Math.min(-2, Math.floor(Math.min(...data.map(point => point.growth)))), Math.max(4, Math.ceil(Math.max(...data.map(point => point.growth))))] as [number, number], ticks: [] as number[] };
  left.ticks = Array.from({ length: left.domain[1] - left.domain[0] + 1 }, (_, i) => left.domain[0] + i);

  return <section className="min-w-0 rounded-2xl bg-white px-4 py-6 sm:p-6" aria-labelledby="labour-productivity">
    <p className="text-xs font-semibold tracking-widest text-sky-700">FIGURE 01</p>
    <h2 id="labour-productivity" className="mt-2 text-xl font-semibold sm:text-2xl">{title}</h2>
    <p className="mt-3 text-sm leading-7 text-slate-500">{first.year}～{latest.year}年度の日本の時間あたり実質労働生産性上昇率（前年度比）を棒グラフに表示します。{latest.year}年度は{formatRate(latest.growth)}でした。実質労働生産性は物価変動の影響を除いた就業1時間あたりの付加価値で、ここではその年度別の変化率を示します。</p>
    <FixedAxisChart left={left} leftUnit="実質労働生産性上昇率（前年度比、%）" minWidth={Math.max(900, data.length * 52 + 120)} height={380} label="実質時間あたり労働生産性上昇率の年度別推移">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={plotMargin} accessibilityLayer>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="year" height={xAxisHeight} interval={0} angle={-45} textAnchor="end" tick={{ fontSize: 11 }} tickFormatter={formatYear} />
          <YAxis hide width={0} domain={left.domain} ticks={left.ticks} />
          <ReferenceLine y={0} stroke="#64748b" />
          <Tooltip labelFormatter={year => formatYear(Number(year))} formatter={value => formatRate(Number(value))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
          <Bar dataKey="growth" name="前年度比" fill="#7bb9e5" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </FixedAxisChart>
    <p className="mt-5 text-xs leading-6 text-slate-500">出典：<a href={productivity.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">{productivity.sourceName}（PDF・3ページ）</a>の年度別上昇率。内閣府「国民経済計算」、総務省「労働力調査」、厚生労働省「毎月勤労統計」を基に日本生産性本部が算出した公表値（2020年基準改定を反映）。暦年ではなく年度（4月～翌年3月）の値です。公表資料の小数第1位の値を採用し、名目円額や四半期値は混在させていません。</p>
    <details className="mt-4 text-sm text-slate-600">
      <summary className="w-fit cursor-pointer rounded py-2 text-sky-700 focus-visible:outline-2">年度別の数値・出典を見る</summary>
      <div className="mt-2 max-h-96 overflow-auto" tabIndex={0} role="region" aria-label="実質時間あたり労働生産性上昇率の数値表">
        <table className="w-full whitespace-nowrap text-right text-xs tabular-nums">
          <caption className="sr-only">実質時間あたり労働生産性上昇率（前年度比、%）</caption>
          <thead className="sticky top-0 bg-slate-100"><tr><th scope="col" className="p-3 text-left">年度</th><th scope="col" className="p-3">前年度比（%）</th></tr></thead>
          <tbody>{data.map(point => <tr key={point.year} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-normal">{formatYear(point.year)}</th><td className="p-3">{formatRate(point.growth)}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>;
}
