import pandas as pd
from lightweight_charts import Chart
import datetime

# Sample data - replace with your actual data source if needed
def get_sample_data():
    data = pd.DataFrame({
        'time': pd.to_datetime([
            datetime.datetime(2023, 1, 1, 9, 30),
            datetime.datetime(2023, 1, 1, 9, 31),
            datetime.datetime(2023, 1, 1, 9, 32),
            datetime.datetime(2023, 1, 1, 9, 33),
            datetime.datetime(2023, 1, 1, 9, 34),
            datetime.datetime(2023, 1, 1, 9, 35),
            datetime.datetime(2023, 1, 1, 9, 36),
            datetime.datetime(2023, 1, 1, 9, 37),
            datetime.datetime(2023, 1, 1, 9, 38),
            datetime.datetime(2023, 1, 1, 9, 39),
        ]),
        'open': [100, 101, 102, 100, 103, 104, 105, 103, 102, 104],
        'high': [102, 103, 103, 102, 105, 106, 107, 105, 104, 106],
        'low': [99, 100, 100, 99, 100, 102, 103, 102, 101, 102],
        'close': [101, 102, 100, 101, 104, 105, 103, 102, 104, 105],
        'volume': [1000, 1200, 1100, 1300, 900, 1500, 1400, 1600, 800, 1700]
    })
    # Ensure 'time' is suitable for lightweight-charts (datetime objects or epoch seconds)
    # If your actual data has epoch seconds, you might not need pd.to_datetime if it's already numeric seconds.
    return data

# Custom calculator functions
def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f} $/bar"

def bar_message(price_range, bar_count):
    return f"{bar_count} bars span {price_range:.2f}"

if __name__ == '__main__':
    chart = Chart(toolbox=True, inner_width=1.0, inner_height=1.0) # Use full window
    chart.legend(visible=True)

    # Add custom trendline calculations
    chart.toolbox.add_trendline_calculation("Price/Bar", price_per_bar)
    chart.toolbox.add_trendline_calculation("Summary", bar_message)
    
    # Example: Add a calculation that might fail to test error handling
    def faulty_calculation(price_range, bar_count):
        return price_range / (bar_count - bar_count) # Division by zero
    chart.toolbox.add_trendline_calculation("Faulty Calc", faulty_calculation)

    sample_df = get_sample_data()
    chart.set(sample_df)

    print("Test Script: Chart is ready. Please draw a trendline and hover over it.")
    print("Check for:")
    print("  1. Base stats (Price Range, Bars) appearing quickly.")
    print("  2. Custom stats (Price/Bar, Summary, Faulty Calc) appearing below a separator.")
    print("  3. 'Faulty Calc' should show 'Error!'.")
    print("  4. Console (Python and Browser) for any errors.")

    chart.show(block=True)

    print("Test Script: Chart window closed.")
