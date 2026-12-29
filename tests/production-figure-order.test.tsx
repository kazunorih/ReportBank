import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import ProductionPage from "@/app/weekly-reports/production/page";

// The responsive plots need browser layout; inspect the server-rendered headings and data tables.
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return { ...actual, ResponsiveContainer: () => null };
});

it("places the hourly productivity chart first and shifts all production figure groups", () => {
  const html = renderToStaticMarkup(<ProductionPage />);
  const figures = [...html.matchAll(/FIGURE(?:\s|<!-- -->)*(\d{2}(?:-\d+)?)<\/p>/g)].map(match => match[1]);
  expect(figures).toEqual(["01", "02", "02-2", "02-3", "02-4", "03", "04", "04-1", "04-2", "04-3", "04-4", "04-5"]);
  expect(html.indexOf('id="labour-productivity"')).toBeLessThan(html.indexOf("日本のGDP推移"));
  expect(html).toContain("2008年度");
  expect(html).toContain("-0.9%");
  expect(html).toContain("+1.4%");
  expect(html).toContain("trend_summary_2026.pdf#page=3");
});
