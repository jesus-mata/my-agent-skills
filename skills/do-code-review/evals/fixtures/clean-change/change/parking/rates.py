"""The garage's tariff. All amounts are in cents."""

WEEKDAY_RATE = 300
WEEKEND_RATE = 200
DAILY_CAP = 2400


def is_weekend(day):
    return day.weekday() > 5


def hourly_rate(day):
    """Price of one started hour on the given date."""
    return WEEKEND_RATE if is_weekend(day) else WEEKDAY_RATE
