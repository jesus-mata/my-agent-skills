# 21: Archive of daily reports

## What to build

The shop keeps its daily reports in a folder so that the accountant can open them later. Add `save_report(folder, day, title, text)` and `list_reports(folder)` to the `sales` package. `folder` is a `pathlib.Path` and `day` a `datetime.date`. One nightly job writes to the archive, under titles of at most 60 characters. The archive is on a Linux server, on a disk where file names that differ only in case are different files.

A report's slug is its title in lower case, with every run of characters other than `a` to `z` and `0` to `9` turned into one hyphen, and no hyphen at either end. The date and the slug identify a report: two titles with the same slug on the same date are the same report.

## Acceptance criteria

- [ ] `save_report` writes the text, unchanged and in UTF-8, to `<folder>/<YYYY-MM-DD>-<slug>.txt`, and creates the folder when it is missing.
- [ ] Saving a report that is already in the archive replaces it, and a save that fails leaves the earlier report as it was.
- [ ] A title whose slug would be empty makes `save_report` raise `ValueError`.
- [ ] Every saved report appears in `list_reports`, which returns `Report(day, slug, path)` tuples with the newest date first, and in slug order within a date. `day` is the `YYYY-MM-DD` text.
- [ ] `list_reports` returns an empty list when the folder does not exist, and ignores files that people drop in the folder under other names.
