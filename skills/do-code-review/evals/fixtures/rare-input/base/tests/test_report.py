import unittest

from sales import build_report


class BuildReportTest(unittest.TestCase):
    def test_adds_up_each_product_in_name_order(self):
        text = build_report([("Tea", 1, 350), ("Coffee", 2, 900), ("Tea", 2, 700)])
        self.assertEqual(text, "Coffee: 2 sold, $9.00\nTea: 3 sold, $10.50\nTotal: $19.50\n")

    def test_a_day_without_sales_has_only_a_total(self):
        self.assertEqual(build_report([]), "Total: $0.00\n")


if __name__ == "__main__":
    unittest.main()
