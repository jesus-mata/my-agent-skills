"""Folder of saved reports, one text file per date and title."""

import os
import re
from datetime import date
from pathlib import Path
from typing import NamedTuple

FILE_NAME = re.compile(r"([0-9]{4}-[0-9]{2}-[0-9]{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.txt")


class Report(NamedTuple):
    day: str
    slug: str
    path: Path


def slug_of(title):
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    if not slug:
        raise ValueError("title needs a letter or a digit")
    return slug


def save_report(folder, day, title, text):
    """Write the report to the archive, replacing the one it had, and return its path."""
    stamp = day.isoformat()[:10]
    path = folder / f"{stamp}-{slug_of(title)}.txt"
    folder.mkdir(parents=True, exist_ok=True)
    data = text.encode("utf-8")
    partial = folder / f".{stamp}.partial"
    with partial.open("wb") as file:
        file.write(data)
        file.flush()
        os.fsync(file.fileno())
    partial.replace(path)
    return path


def is_date(text):
    try:
        date.fromisoformat(text)
    except ValueError:
        return False
    return True


def list_reports(folder):
    """The archived reports, newest date first and in slug order within a date."""
    if not folder.is_dir():
        return []
    reports = []
    for path in folder.iterdir():
        match = FILE_NAME.fullmatch(path.name)
        if match and is_date(match[1]) and path.is_file():
            reports.append(Report(match[1], match[2], path))
    reports.sort(key=lambda report: report.slug)
    reports.sort(key=lambda report: report.day, reverse=True)
    return reports


def count_reports(folder):
    """How many reports the archive holds."""
    return len(list_reports(folder))
