import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import {
  getPageViewPeriods,
  type AnalyticsPeriod,
} from "@/lib/google-analytics";

import PageViewsChart from "./page-views-chart";
import windowPhoto from "./window-photo.webp";

const showAdvertising = false;

export const metadata: Metadata = {
  title: "サイト情報 | ReportBank",
  description: showAdvertising
    ? "ReportBankのページビュー統計、管理人情報、広告掲載のご案内です。"
    : "ReportBankのページビュー統計と管理人情報です。",
};

export default async function SiteInfoPage() {
  await connection();

  let periods: AnalyticsPeriod[] = [];
  let errorMessage = "";

  try {
    periods = await getPageViewPeriods();
  } catch (error) {
    console.error("Google Analytics 4のPV数を取得できませんでした。", error);
    errorMessage =
      "アクセス統計を取得できませんでした。しばらくしてからもう一度お試しください。";
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">


        <header>
          <p className="text-sm font-semibold text-sky-700">SITE INFORMATION</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            サイト情報
          </h1>
        </header>

        <p className="text-slate-600">
          Google Analytics 4で計測した日別のページビュー（PV）です。
        </p>

        {errorMessage ? (
          <section
            className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-rose-200"
            role="alert"
          >
            <h2 className="text-xl font-semibold text-slate-950">アクセス統計</h2>
            <p className="mt-3 text-slate-600">{errorMessage}</p>
          </section>
        ) : (
          <div className="grid gap-8">
            {periods.map((period) => (
              <section
                key={period.key}
                className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
              >
                <div className="mb-6 flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-semibold text-slate-950">
                    {period.label}
                  </h2>
                  <p className="text-right text-sm text-slate-500">
                    合計{" "}
                    <strong className="ml-1 text-3xl font-semibold tabular-nums text-sky-700">
                      {period.total.toLocaleString("ja-JP")}
                    </strong>{" "}
                    PV
                  </p>
                </div>
                <PageViewsChart data={period.points} label={period.label} />
              </section>
            ))}
          </div>
        )}

        <section
          aria-labelledby="administrator-heading"
          className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
        >
          <h2 id="administrator-heading" className="text-xl font-semibold text-slate-950">
            管理人情報
          </h2>
          <Link
            href="/articles/y-h276cxoelb"
            className="mt-4 inline-flex rounded text-sky-700 underline underline-offset-4 hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
          >
            管理人あいさつを見る
          </Link>
        </section>

        {showAdvertising && (
          <section
            aria-labelledby="advertising-heading"
            className="overflow-hidden rounded-3xl bg-sky-700 text-white shadow-sm"
          >
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="text-sm font-semibold tracking-wide text-sky-100">
                  ADVERTISING
                </p>
                <h2 id="advertising-heading" className="mt-2 text-2xl font-semibold">
                  当サイトの記事の一つとして広告記事を掲載することが出来ます
                </h2>
                <p className="mt-4 max-w-2xl leading-7 text-sky-50">
                  4,000字以内の広告記事をお申し込みいただけます。カード情報は
                  Stripeが安全に取り扱い、ReportBankには保存されません。
                </p>

                <ol className="mt-6 grid gap-2 text-sm text-sky-50 sm:grid-cols-3">
                  <li className="rounded-2xl bg-white/10 p-3">1. アカウント登録</li>
                  <li className="rounded-2xl bg-white/10 p-3">2. 原稿を入力</li>
                  <li className="rounded-2xl bg-white/10 p-3">3. Stripeで決済</li>
                </ol>
              </div>

              <div className="rounded-2xl bg-white p-6 text-slate-900">
                <p className="text-xl font-semibold">広告掲載をご検討の方へ</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  掲載条件やお申し込みの流れは、広告掲載ページでご確認いただけます。
                </p>
                <div className="mt-6 grid gap-3">
                  <Link
                    href="/advertise"
                    className="inline-flex justify-center rounded-full bg-sky-700 px-6 py-3 font-semibold text-white transition hover:bg-sky-800"
                  >
                    広告掲載の詳細を見る
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
        <Image
          src={windowPhoto}
          alt="外の緑が透けて見えるすりガラスの窓"
          sizes="(max-width: 624px) calc(100vw - 48px), 576px"
          className="mx-auto h-auto w-full max-w-xl rounded-3xl"
        />
      </div>
    </main>
  );
}
