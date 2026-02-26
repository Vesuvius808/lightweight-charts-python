"""
Test for BaseChart with view preservation - matches debug.py functionality.
This should work exactly like debug.py with all drawing shortcuts and view preservation.
"""
from base_chart import BaseChart


def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f}"


def calculate_zigzag_stat(segments_data):
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    return f"Total Bars: {total_bars}"


def calculate_custom_stat(price_range: float, bar_count: int, start_index: int, end_index: int) -> str:
    return f"Range: {price_range:.2f}, Bars: {bar_count}"


def main():
    print("="*60)
    print("DEBUG.PY FUNCTIONALITY TEST")
    print("="*60)
    print("\nThis should work exactly like debug.py with all features:")
    print("• View preservation when switching timeframes")
    print("• Drawing shortcuts (h, v, r, c, l, t)")
    print("• Toolbox calculations")
    print("• Crosshair tracking")
    print("="*60)

    # Create chart with view preservation - matches debug.py settings
    chart = BaseChart(
        title="Debug Chart",  # Same title as debug.py
        max_rows=10000,       # Same as debug.py
        initial_tf="1h"       # Same as debug.py
    )

    # Add toolbox calculations (same as debug.py would have)
    chart.add_trendline_calculation("Price/Bar", price_per_bar)
    chart.add_zigzag_calculation("Total Bars", calculate_zigzag_stat)
    chart.add_ab_trendline_calculation("Custom Stat", calculate_custom_stat)

    # Show the chart - this will print help and show chart like debug.py
    chart.show()


if __name__ == "__main__":
    main()
