import unittest

from parking import Quote, format_receipt


class ReceiptTest(unittest.TestCase):
    def test_receipt_shows_time_and_amount(self):
        receipt = format_receipt(Quote(minutes=125, hours=3, amount=1250))
        self.assertEqual(receipt, "Parked 2h 05m\nAmount due $12.50")


if __name__ == "__main__":
    unittest.main()
