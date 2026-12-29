import type { Metadata } from "next";
import ObservationTabs from "../observation-tabs";
import ProductionCharts from "./production-charts";
import { productionData, productionReference } from "@/lib/reports/production";
import orders from "@/lib/reports/data/machinery-orders.json";
import gdpTotals from "@/lib/reports/data/gdp-totals.json";
import constructionMachinery from "@/lib/reports/data/construction-machinery.json";
import productProduction from "@/lib/reports/data/product-production.json";
import constructionWork from "@/lib/reports/data/construction-work.json";
import gdpExchange from "@/lib/reports/data/gdp-usd-exchange.json";
import productivity from "@/lib/reports/data/labour-productivity.json";

export const metadata: Metadata = {
  title: "生産統計 | 定点観測 | ReportBank",
  description: "日本の実質時間あたり労働生産性、円・米ドル建てGDP、農業・工業生産、産業機械の受注、建設機械の出荷、品目別生産金額を公表統計で確認します。",
};

export default function ProductionPage() {
  const retrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(productionData.retrievedAt));
  const industryRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(productionData.industryRetrievedAt));
  const ordersRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(orders.retrievedAt));
  const gdpRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(gdpTotals.retrievedAt));
  const constructionRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(constructionMachinery.retrievedAt));
  const productRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(productProduction.retrievedAt));
  const workRetrieved = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "long" }).format(new Date(constructionWork.retrievedAt));
  return <main className="min-h-screen bg-[#f5f5f7] text-slate-950">
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <ObservationTabs current="production" />
      <header className="border-b border-slate-200 pb-8">
        <p className="text-sm font-semibold tracking-widest text-sky-700">REPORTBANK / PRODUCTION STATISTICS</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">生産統計</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">日本の実質時間あたり労働生産性、GDP、農業総産出額と食料自給率、第2次産業の名目GDPから、生産と産業構造の推移を確認します。工業生産の参考統計として、産業機械の内需・輸出別受注額と建設機械の出荷額も掲載しています。</p>
        <p className="mt-4 text-xs text-slate-500">資料取得日：FIGURE01 {productivity.retrievedOn}／FIGURE03 {retrieved}／FIGURE02・02-2・04の産業別内訳 {industryRetrieved}／FIGURE04-1 {ordersRetrieved}／FIGURE04-2 {constructionRetrieved}／FIGURE04-3 {productRetrieved}／FIGURE02の実質GDP総額・名目GDP総額の照合 {gdpRetrieved}</p>
      </header>
      <ProductionCharts />
      <p className="text-xs leading-6 text-slate-500">FIGURE02-2の年平均為替：<a href={gdpExchange.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">世界銀行・日本の公式為替レート（暦年平均、IMF出所）</a>。円建てGDPの出典はFIGURE02と共通です。</p>
      <section className="rounded-2xl bg-white p-6">
        <h2 className="text-xl font-semibold">出典・取得日</h2>
        <ul className="mt-4 space-y-4 text-sm">
          <li><a href={productivity.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">{productivity.sourceName}（PDF・3ページ）</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE01：2000～2025年度の時間あたり実質労働生産性上昇率（前年度比）。公表：{productivity.publishedOn}、取得：{productivity.retrievedOn}。</p></li>
          {productionData.sources.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">{source.name}（Excel）</a><p className="mt-1 text-xs text-slate-500">取得：{source.id === "industry" ? industryRetrieved : retrieved}</p></li>)}
          <li><a href={constructionWork.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">国土交通省・建設工事施工統計調査（e-Stat）</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE04-4・04-5：2004～{constructionWork.points.at(-1)?.year}年度の各年度PDF「調査結果の概要」。新設・維持修繕別の元請完成工事高（第6表）と建設業者全体の就業者数（第8表）。取得：{workRetrieved}。各年度のPDFと掲載ページはそれぞれの数値表から確認できます。</p></li>
          <li><a href={productProduction.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">経済産業省生産動態統計年報</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE04-3：2007～2025年の生産金額。経済産業省の公式年報をe-Stat配布ファイルから取得。原単位は百万円・千円、表示は兆円。取得：{productRetrieved}。各年の採用ファイルは数値表から確認できます。</p></li>
          <li><a href={gdpTotals.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">内閣府・{gdpTotals.releaseName}（{gdpTotals.releaseDate}公表）</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE02の1994～2025年実質GDP総額、名目GDP総額の照合。取得：{gdpRetrieved}。</p><p className="mt-1 flex gap-4 text-xs">{gdpTotals.sources.map(source => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">{source.id === "nominal" ? "名目暦年CSV" : "実質暦年CSV"}</a>)}</p></li>
          <li><a href={orders.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">日本産業機械工業会・産業機械受注状況（月次PDF）</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE04-1：表1「産業機械 需要部門別受注状況」。取得：{ordersRetrieved}。2020～2025年の各年1～12月と、2026年1～8月をそれぞれ合計。原単位は百万円、表示は億円に換算。年別の数値表から採用資料を確認できます。</p></li>
          <li><a href={constructionMachinery.indexUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">日本建設機械工業会・建設機械出荷金額統計（内需、外需）</a><p className="mt-1 text-xs leading-6 text-slate-500">FIGURE04-2：1995年以降の各資料の1～12月分。最新年は公表済み月まで。原単位は百万円、表示は億円。取得：{constructionRetrieved}。各年の原資料へのリンクは数値表に掲載。</p></li>
          <li><a href={productionReference} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline">内閣府・記者公表資料（フロー編、2026年12月22日）</a><p className="mt-1 text-xs leading-6 text-slate-500">第2次産業の分類を参照。公表資料の生産の表は構成比のため、実額には上記の公式Excelを使用しています。取得時点のExcelは改定を反映しており、公表時のPDFと数値が一致しない場合があります。</p></li>
        </ul>
      </section>
    </div>
  </main>;
}
