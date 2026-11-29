import unittest
from datetime import datetime, timedelta

from parking import quote


class GracePeriodTest(unittest.TestCase):
    def test_fifteen_minutes_are_free(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 9, 15))
        self.assertEqual((result.minutes, result.hours, result.amount), (15, 0, 0))

    def test_part_of_a_minute_counts_towards_the_grace_period(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 9, 15, 1))
        self.assertEqual((result.minutes, result.amount), (16, 300))

    def test_zero_length_stay_is_free(self):
        moment = datetime(2026, 3, 4, 9, 0)
        self.assertEqual(quote(moment, moment).amount, 0)

    def test_sixteen_minutes_pay_from_the_first_minute(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 9, 16))
        self.assertEqual((result.hours, result.amount), (1, 300))

    def test_grace_period_is_not_deducted_from_longer_stays(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 10, 10))
        self.assertEqual((result.hours, result.amount), (2, 600))


class DailyCapTest(unittest.TestCase):
    def test_long_weekday_is_capped(self):
        result = quote(datetime(2026, 3, 4, 8, 0), datetime(2026, 3, 4, 20, 0))
        self.assertEqual((result.hours, result.amount, result.capped_days), (12, 2400, 1))

    def test_charge_equal_to_the_cap_is_not_counted_as_capped(self):
        result = quote(datetime(2026, 3, 4, 8, 0), datetime(2026, 3, 4, 16, 0))
        self.assertEqual((result.amount, result.capped_days), (2400, 0))

    def test_short_stay_is_not_capped(self):
        result = quote(datetime(2026, 3, 4, 9, 0), datetime(2026, 3, 4, 11, 30))
        self.assertEqual((result.amount, result.capped_days), (900, 0))

    def test_each_day_of_a_long_stay_is_capped_separately(self):
        # Monday 20:00 to Wednesday 10:00: 4 h, then 24 h, then 10 h.
        result = quote(datetime(2026, 3, 2, 20, 0), datetime(2026, 3, 4, 10, 0))
        self.assertEqual(result.amount, 1200 + 2400 + 2400)
        self.assertEqual(result.capped_days, 2)

    def test_sunday_is_capped_too(self):
        result = quote(datetime(2026, 3, 8, 0, 0), datetime(2026, 3, 9, 0, 0))
        self.assertEqual((result.amount, result.capped_days), (2400, 1))


class MaximumStayTest(unittest.TestCase):
    def test_seven_days_are_still_priced(self):
        entry = datetime(2026, 3, 2, 0, 0)
        result = quote(entry, entry + timedelta(days=7))
        self.assertEqual(result.minutes, 7 * 24 * 60)
        self.assertEqual((result.amount, result.capped_days), (7 * 2400, 7))

    def test_longer_than_seven_days_is_refused(self):
        entry = datetime(2026, 3, 2, 9, 0)
        with self.assertRaisesRegex(ValueError, "^stay too long$"):
            quote(entry, entry + timedelta(days=7, minutes=1))


if __name__ == "__main__":
    unittest.main()
