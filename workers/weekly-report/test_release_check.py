import unittest
from unittest.mock import patch

from botocore.exceptions import ClientError

import release_check


class ReleaseCheckTests(unittest.TestCase):
    def test_boj_identifies_reference_month_and_not_release_month(self):
        content = '<a href="/about/account/zai2611a.htm">令和8年度上半期</a>'
        self.assertEqual(list(release_check.candidates("boj-accounts", content)),
                         [("2026-09", "/about/account/zai2611a.htm")])

    def test_construction_scope_excludes_major_firms(self):
        content = ('<a href="all.html">建設工事受注動態統計調査報告（令和８年９月分）</a>'
                   '<a href="major.html">令和８年１０月の建設工事受注動態統計調査（大手５０社調査）結果</a>')
        self.assertEqual(list(release_check.candidates("construction", content)), [("2026-09", "all.html")])

    @patch.object(release_check, "table")
    def test_only_newer_period_replaces_baseline(self, table):
        update = table.return_value.update_item
        update.side_effect = [
            {},
            {"Attributes": {"latestPeriod": "2026-06"}},
            ClientError({"Error": {"Code": "ConditionalCheckFailedException"}}, "UpdateItem"),
        ]
        statuses = [release_check.record_period("boj-accounts", period, "https://www.boj.or.jp")["status"]
                    for period in ("2026-06", "2026-09", "2026-06")]
        self.assertEqual(statuses, ["baseline", "new", "unchanged"])
        self.assertIn("latestPeriod < :period", update.call_args.kwargs["ConditionExpression"])
