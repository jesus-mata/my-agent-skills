"""Time arithmetic for stays. Times are naive local datetimes."""

import math
from datetime import timedelta


def stay_minutes(entry, exit):
    """Minutes from entry to exit, counting a started minute as a whole one."""
    if exit < entry:
        raise ValueError("exit is before entry")
    return math.ceil((exit - entry).total_seconds() / 60)


def split_by_day(entry, exit):
    """List (date, minutes) for each calendar day the stay touches, in order."""
    days = []
    start = entry
    while start < exit:
        midnight = start.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
        end = min(midnight, exit)
        days.append((start.date(), stay_minutes(start, end)))
        start = end
    return days


def started_hours(minutes):
    """Number of hours begun in the given number of minutes."""
    return -(-minutes // 60)
