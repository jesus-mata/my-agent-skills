"""Pricing of a single stay."""

from dataclasses import dataclass

from .clock import split_by_day, started_hours, stay_minutes
from .rates import DAILY_CAP, hourly_rate

GRACE_MINUTES = 15
MAX_STAY_MINUTES = 7 * 24 * 60


@dataclass(frozen=True)
class Quote:
    minutes: int
    hours: int
    amount: int
    capped_days: int = 0


def quote(entry, exit):
    """Price the stay from entry to exit, in cents."""
    minutes = stay_minutes(entry, exit)
    if minutes > MAX_STAY_MINUTES:
        raise ValueError("stay too long")
    if minutes <= GRACE_MINUTES:
        return Quote(minutes=minutes, hours=0, amount=0)
    hours = 0
    amount = 0
    capped_days = 0
    for day, day_minutes in split_by_day(entry, exit):
        day_hours = started_hours(day_minutes)
        charge = day_hours * hourly_rate(day)
        if charge > DAILY_CAP:
            charge = DAILY_CAP
            capped_days += 1
        hours += day_hours
        amount += charge
    return Quote(minutes=minutes, hours=hours, amount=amount, capped_days=capped_days)
