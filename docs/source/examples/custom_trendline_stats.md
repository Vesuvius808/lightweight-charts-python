# Example: Custom TrendLine Statistics on Hover

This example demonstrates how to add custom statistical calculations that appear
in a hover window when a TrendLine is drawn on the chart.

## Code

```python
import pandas as pd
from lightweight_charts import Chart
import datetime

# Sample data function
def get_sample_data():
    data = pd.DataFrame({
        'time': pd.to_datetime([
            datetime.datetime(2023, 1, 1, 9, 30),
            datetime.datetime(2023, 1, 1, 9, 31),
            datetime.datetime(2023, 1, 1, 9, 32),
            datetime.datetime(2023, 1, 1, 9, 33),
            datetime.datetime(2023, 1, 1, 9, 34),
            datetime.datetime(2023, 1, 1, 9, 35),
        ]),
        'open': [100, 101, 102, 100, 103, 104],
        'high': [102, 103, 103, 102, 105, 106],
        'low': [99, 100, 100, 99, 100, 102],
        'close': [101, 102, 100, 101, 104, 105],
        'volume': [1000, 1200, 1100, 1300, 900, 1500]
    })
    return data

# Custom calculator functions
def calculate_price_per_bar(price_range: float, bar_count: int) -> str:
    if bar_count == 0:
        return "N/A (0 bars)"
    value = price_range / bar_count
    return f"{value:.2f} $/bar"

def get_trend_summary(price_range: float, bar_count: int) -> str:
    return f"Trend over {bar_count} bars, moved {price_range:.2f}"

if __name__ == '__main__':
    chart = Chart(toolbox=True, inner_width=1.0, inner_height=1.0)
    chart.legend(visible=True)

    chart.toolbox.add_trendline_calculation("Price/Bar", calculate_price_per_bar)
    chart.toolbox.add_trendline_calculation("Summary", get_trend_summary)

    # Example: Add a calculation that might fail to test error handling
    def faulty_calculation(price_range, bar_count):
        # This will cause a ZeroDivisionError if bar_count is 0, 
        # or if we manufactured an error like (bar_count - bar_count)
        if bar_count == 0: # Handle explicitly to avoid direct crash in simple case
             return "Error: 0 bars!"
        try:
            # Simulate a calculation that might fail for other reasons
            # return price_range / (bar_count - bar_count) # Original faulty example
            if bar_count % 2 == 0: # Example of a conditional error
                raise ValueError("Calculation failed for even bar count!")
            return f"Ratio: {price_range/bar_count:.2f}"
        except Exception as e:
            # The library itself will catch this and display "Error!"
            # This internal try/except is just for more complex functions
            print(f"Internal error in faulty_calculation: {e}") # Log for debugging
            raise # Re-raise to let the toolbox handler catch it
            
    chart.toolbox.add_trendline_calculation("Conditional Calc", faulty_calculation)

    sample_df = get_sample_data()
    chart.set(sample_df)

    print("Chart is ready. Draw a trendline and hover over it.")
    print("You should see 'Price Range' and 'Bars', followed by your custom stats.")
    print("The 'Conditional Calc' might show an error or a value depending on bar count.")
    chart.show(block=True)
```

## Expected Behavior

When you run this script, a chart window will appear.
1. Use the toolbox (e.g., Alt+T or the toolbox icon if visible) to draw a TrendLine.
2. Hover your mouse cursor over the TrendLine.
3. An information box should appear near your cursor.
    * Initially, it will show "Price Range" and "Bars".
    * Shortly after, your custom stats "Price/Bar" and "Summary" should appear below a dashed line, with their calculated values.
    * The "Conditional Calc" will show a calculated value or "Error!" depending on the number of bars in your trendline and how the `faulty_calculation` is implemented (the example above shows a conditional error and how internal errors in the calculator are handled).

Check the Python console for any error messages printed by your custom functions or by the library itself (e.g., if a custom function fails repeatedly). 