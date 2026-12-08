"""Check published reference periods without collecting historical values."""
import json
import os
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from functools import lru_cache
from urllib.parse import urljoin
from urllib.request import Request, build_opener

import boto3
from botocore.exceptions import ClientError

from domain import report_date
from sources import Html, SafeRedirect, safe_url


SOURCES = {
    "jgb-rates": ("https://www.mof.go.jp/jgbs/reference/interest_rate/jgbcm.csv", "rates"),
    "topix": ("https://www.jpx.co.jp/markets/statistics-equities/monthly/index.html", "links"),
    "flat35": ("https://www.simulation.jhf.go.jp/flat35/kinri/index.php/rates/top", "text"),
    "boj-accounts": ("https://www.boj.or.jp/about/account/index.htm", "links"),
    "boj-lending": ("https://www.boj.or.jp/statistics/dl/loan/ldo/index.htm", "links"),
    "government-debt": ("https://www.mof.go.jp/jgbs/reference/gbb/data.htm", "links"),
    "budget": ("https://www.mof.go.jp/policy/budget/budger_workflow/budget/index.html", "links"),
    "household-income": ("https://www.mhlw.go.jp/toukei/list/20-21kekka.html", "links"),
    "unemployment": ("https://www.stat.go.jp/data/roudou/sokuhou/nen/ft/index.html", "text"),
    "construction": ("https://www.mlit.go.jp/statistics/details/news.html", "links"),
}


def candidates(source, content):
    if source == "jgb-rates":
        for row in content.splitlines():
            match = re.match(r'^"?[Rr](\d+)\.(\d+)\.(\d+)"?,', row)
            if match:
                yield f"{2018 + int(match[1]):04d}-{int(match[2]):02d}-{int(match[3]):02d}", ""
        return
    page = Html(content)
    if source in ("flat35", "unemployment"):
        title = unicodedata.normalize("NFKC", " ".join(page.text))
        pattern = r"金利水準\s*\(\s*(20\d{2})\s*年\s*(\d+)\s*月\s*\)" if source == "flat35" else r"(20\d{2})年\s*(?:\(令和\d+年\))?\s*平均結果"
        for match in re.finditer(pattern, title):
            if source == "flat35":
                yield f"{match[1]}-{int(match[2]):02d}", ""
            else:
                yield match[1], ""
        return
    for href, label in page.links:
        label = unicodedata.normalize("NFKC", label).strip()
        if source == "topix" and (m := re.search(r"03_sisu(\d{2})(\d{2})\.pdf$", href)):
            yield f"20{m[1]}-{m[2]}", href
        elif source == "boj-accounts" and (m := re.search(r"/zai(\d{2})(05|11)a\.htm$", href)):
            yield f"20{m[1]}-{'03' if m[2] == '05' else '09'}", href
        elif source == "boj-lending" and (m := re.search(r"貸出先別貸出金」?\s*\((20\d{2})年\s*(\d+)月\).*公表", label)):
            yield f"{m[1]}-{int(m[2]):02d}", href
        elif source == "government-debt" and (m := re.search(r"(20\d{2})(03|06|09|12)\.html$", href)):
            yield f"{m[1]}-{m[2]}", href
        elif source == "budget" and (m := re.fullmatch(r"令和\s*(\d+)年度予算", label)):
            yield str(2018 + int(m[1])), href
        elif source == "household-income" and "中止" not in label and (m := re.search(r"(?<!\d)(20\d{2})(?!\d)", label)):
            yield m[1], href
        elif source == "construction" and (m := re.search(r"建設工事受注動態統計調査報告\s*\(令和\s*(\d+)年\s*(\d+)月分", label)):
            yield f"{2018 + int(m[1]):04d}-{int(m[2]):02d}", href


def latest(source, spec, as_of):
    url, kind = spec
    request = Request(safe_url(url), headers={"User-Agent": "ReportBank release check (public statistics)"})
    with build_opener(SafeRedirect()).open(request, timeout=8) as response:
        raw = response.read(2 * 1024 * 1024 + 1)
    if len(raw) > 2 * 1024 * 1024:
        raise ValueError("Publication index is too large")
    encoding = {
        "jgb-rates": "cp932",
        "flat35": "euc_jp",
        "household-income": "cp932",
        "unemployment": "cp932",
    }.get(source, "utf-8-sig")
    content = raw.decode(encoding)
    limit = str(int(as_of[:4]) + 1) if source == "budget" else as_of
    period, href = max(((period, href) for period, href in candidates(source, content) if period <= limit),
                       default=("", ""))
    if not period:
        raise ValueError("No published reference period found")
    return period, urljoin(url, href)


@lru_cache(maxsize=1)
def table():
    return boto3.resource("dynamodb").Table(os.environ["REPORT_TABLE"])


def record_period(source, period, link):
    try:
        output = table().update_item(
            Key={"pk": "RELEASE_CHECK", "sk": source},
            UpdateExpression="SET latestPeriod = :period, sourceUrl = :url",
            ConditionExpression="attribute_not_exists(latestPeriod) OR latestPeriod < :period",
            ExpressionAttributeValues={":period": period, ":url": link},
            ReturnValues="ALL_OLD",
        )
    except ClientError as error:
        if error.response["Error"]["Code"] != "ConditionalCheckFailedException":
            raise
        status = "unchanged"
    else:
        status = "new" if output.get("Attributes") else "baseline"
    return {"source": source, "period": period, "url": link, "status": status}


def handler(event, context):
    scheduled = event.get("scheduledTime") or datetime.now(timezone.utc).isoformat()
    as_of = report_date(scheduled)
    results = []
    with ThreadPoolExecutor(max_workers=5) as executor:
        checks = {source: executor.submit(latest, source, spec, as_of) for source, spec in SOURCES.items()}
        for source, check in checks.items():
            try:
                results.append(record_period(source, *check.result()))
            except Exception as error:
                results.append({"source": source, "status": "error", "error": type(error).__name__, "url": SOURCES[source][0]})
    result = {"asOf": as_of, "hasErrors": any(row["status"] == "error" for row in results), "results": results}
    print(json.dumps(result))
    return result
