import unittest
from datetime import datetime

from parking import Quote, quote


class QuoteTest(unittest.TestCase):
    def test_ten_minute_stay(self):
        self.assertEqual(
            quote(datetime(2026, 3, 2, 9, 0), datetime(2026, 3, 2, 9, 10)),
            Quote(minutes=10, hours=1, amount=300),
        )

    def test_weekday_stay_pays_per_started_hour(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 11, 30))
        self.assertEqual((result.hours, result.amount), (3, 900))

    def test_sunday_is_cheaper(self):
        result = quote(datetime(2026, 3, 8, 14, 0), datetime(2026, 3, 8, 16, 0))
        self.assertEqual(result.amount, 400)

    def test_each_day_counts_its_own_hours(self):
        result = quote(datetime(2026, 3, 2, 23, 30), datetime(2026, 3, 3, 0, 30))
        self.assertEqual((result.minutes, result.hours, result.amount), (60, 2, 600))

    def test_exit_before_entry_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "exit is before entry"):
            quote(datetime(2026, 3, 2, 10, 0), datetime(2026, 3, 2, 9, 0))


if __name__ == "__main__":
    unittest.main()
