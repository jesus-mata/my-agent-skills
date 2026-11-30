"""Pricing of a single stay."""

from dataclasses import dataclass

from .clock import split_by_day, started_hours, stay_minutes
from .rates import hourly_rate


@dataclass(frozen=True)
class Quote:
    minutes: int
    hours: int
    amount: int


def quote(entry, exit):
    """Price the stay from entry to exit, in cents."""
    minutes = stay_minutes(entry, exit)
    hours = 0
    amount = 0
    for day, day_minutes in split_by_day(entry, exit):
        day_hours = started_hours(day_minutes)
        hours += day_hours
        amount += day_hours * hourly_rate(day)
    return Quote(minutes=minutes, hours=hours, amount=amount)
