"""Leak detection, solver and phone alerts. Nothing here sends a real alert.

Run from the backend folder: python -m unittest test_main
"""
import asyncio
import io
import pathlib
import unittest
from unittest.mock import patch

from fastapi import UploadFile
import numpy as np
import requests

import main

AUDIT = pathlib.Path(__file__).parent.parent / "critical_leak_audit.csv"


def flagged(low, high, count=500):
    rows = np.random.default_rng(7).uniform(low, high, size=(count, 5))
    return main.find_leaks(rows).mean()


class LeakModel(unittest.TestCase):
    def test_finds_critical_and_moderate_leaks(self):
        self.assertGreater(flagged([5, 180, 1, 20, 18], [15, 250, 2, 30, 19.5]), 0.95)
        self.assertGreater(flagged([28, 115, 4, 45, 18], [32, 125, 6, 60, 19.5]), 0.95)

    def test_finds_a_change_in_only_one_sensor(self):
        self.assertGreater(flagged([20, 98, 1, 20, 18], [34, 102, 2, 30, 19.5]), 0.95)
        self.assertGreater(flagged([38, 98, 4, 20, 18], [42, 102, 15, 30, 19.5]), 0.95)

    def test_few_false_alarms(self):
        self.assertLess(flagged([38, 98, 1, 20, 18], [42, 102, 2, 30, 19.5], 2000), 0.03)

    def test_audit_file(self):
        """The file has 20 leaks in 100 rows."""
        upload = UploadFile(io.BytesIO(AUDIT.read_bytes()), filename="audit.csv")
        result = asyncio.run(main.upload_csv(upload))
        self.assertEqual(result["total_rows"], 100)
        self.assertTrue(20 <= result["anomalies"] <= 24, result["anomalies"])


class Solver(unittest.TestCase):
    def test_known_case(self):
        result = main.solve_today(p=10, f=230, v=14, a=98, t=15)["analysis"]
        self.assertEqual(result["id"], "CASE-A1")
        self.assertEqual(result["confidence"], "99%")

    def test_normal_readings_need_no_repair(self):
        self.assertIsNone(main.solve_today(p=40, f=100, v=2, a=25, t=18)["analysis"])

    def test_unknown_problem_is_not_given_a_made_up_match(self):
        self.assertIsNone(main.solve_today(p=200, f=900, v=80, a=10, t=60)["analysis"])


class PhoneAlerts(unittest.TestCase):
    def test_no_topic_means_no_alert(self):
        with patch.object(main, "NTFY_TOPIC", ""), patch.object(main.requests, "post") as post:
            self.assertFalse(main.dispatch_team("AMR-01", "Critical", "Excavator")["alert_sent"])
        post.assert_not_called()

    def test_emoji_title_can_be_sent(self):
        with patch.object(main, "NTFY_TOPIC", "test"), patch.object(main.requests, "post") as post:
            self.assertTrue(main.dispatch_team("AMR-01", "Critical", "Excavator")["alert_sent"])
        self.assertIsInstance(post.call_args.kwargs["headers"]["Title"], bytes)

    def test_failed_alert_is_reported(self):
        with patch.object(main, "NTFY_TOPIC", "test"), \
                patch.object(main.requests, "post", side_effect=requests.ConnectionError):
            self.assertFalse(main.dispatch_team("AMR-01", "Moderate", "Sealant")["alert_sent"])


if __name__ == "__main__":
    unittest.main()
