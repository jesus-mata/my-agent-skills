"""Text printed on the pay station's receipt."""


def format_amount(cents):
    return f"${cents // 100}.{cents % 100}"


def format_receipt(q):
    """Two lines: the time parked and the amount due."""
    hours, minutes = divmod(q.minutes, 60)
    return f"Parked {hours}h {minutes:02d}m\nAmount due {format_amount(q.amount)}"
