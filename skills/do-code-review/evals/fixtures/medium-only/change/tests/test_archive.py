import tempfile
import unittest
from datetime import date
from pathlib import Path

from sales import count_reports, list_reports, save_report


class ArchiveTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name) / "archive"

    def test_saves_the_text_unchanged(self):
        path = save_report(self.folder, date(2026, 3, 2), "Café & Bar: day 1", "Té: 1\r\nTotal\n")
        self.assertEqual(path, self.folder / "2026-03-02-caf-bar-day-1.txt")
        self.assertEqual(path.read_bytes(), "Té: 1\r\nTotal\n".encode("utf-8"))

    def test_saving_again_replaces_the_report(self):
        save_report(self.folder, date(2026, 3, 2), "Shop", "old")
        path = save_report(self.folder, date(2026, 3, 2), "shop", "new")
        self.assertEqual(path.read_text(), "new")
        self.assertEqual(len(list_reports(self.folder)), 1)

    def test_a_save_that_fails_keeps_the_earlier_report(self):
        path = save_report(self.folder, date(2026, 3, 2), "Shop", "old")
        with self.assertRaises(UnicodeEncodeError):
            save_report(self.folder, date(2026, 3, 2), "Shop", "\ud800")
        self.assertEqual(path.read_text(), "old")

    def test_a_title_without_letters_or_digits_is_rejected(self):
        with self.assertRaises(ValueError):
            save_report(self.folder, date(2026, 3, 2), "¡!", "text")

    def test_lists_the_newest_first_and_ignores_other_files(self):
        for day, title in [(1, "Shop"), (2, "Shop"), (2, "Bar")]:
            save_report(self.folder, date(2026, 3, day), title, "text")
        for name in ["notes.txt", "2026-03-01-shop.txt.bak", "2026-13-45-shop.txt"]:
            (self.folder / name).write_text("call the bank")
        self.assertEqual(
            [(report.day, report.slug) for report in list_reports(self.folder)],
            [("2026-03-02", "bar"), ("2026-03-02", "shop"), ("2026-03-01", "shop")],
        )

    def test_a_missing_folder_has_no_reports(self):
        self.assertEqual(list_reports(self.folder), [])

    def test_counts_the_reports(self):
        self.assertEqual(count_reports(self.folder), 0)
        save_report(self.folder, date(2026, 3, 1), "Shop", "text")
        self.assertEqual(count_reports(self.folder), 1)


if __name__ == "__main__":
    unittest.main()
