"""Text of a daily sales report."""


def format_amount(cents):
    return f"${cents // 100}.{cents % 100:02d}"


def build_report(sales):
    """One line per product, in name order, then the total."""
    quantities = {}
    amounts = {}
    for product, quantity, amount in sales:
        quantities[product] = quantities.get(product, 0) + quantity
        amounts[product] = amounts.get(product, 0) + amount
    lines = [f"{product}: {quantities[product]} sold, {format_amount(amounts[product])}" for product in sorted(amounts)]
    lines.append(f"Total: {format_amount(sum(amounts.values()))}")
    return "\n".join(lines) + "\n"
