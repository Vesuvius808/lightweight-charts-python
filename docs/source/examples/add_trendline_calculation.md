# Example: Custom TrendLine Statistics on Hover

This example demonstrates how to add custom statistical calculations that appear
in a hover window when a TrendLine is drawn on the chart. The calculations can optionally
access the underlying data using start and end indices.

## Basic Example
```python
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
    return data

# Basic calculator function (price per bar) - only uses price_range and bar_count
def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f}"

if __name__ == '__main__':
    chart = Chart(toolbox=True)
    chart.legend(visible=True)
    
    # Add basic calculation
    chart.toolbox.add_trendline_calculation("Price/Bar", price_per_bar)
    
    sample_df = get_sample_data()
    chart.set(sample_df)
    chart.show(block=True)
```

## Advanced Example with Data Access
```python
import pandas as pd
import numpy as np
from lightweight_charts import Chart

def calculate_trendline_stats(price_range, bar_count, start_index, end_index):
    """
    Advanced calculator function that uses start_index and end_index to access
    the underlying data and perform calculations.
    
    Args:
        price_range (float): The price range of the trendline
        bar_count (int): Number of bars in the trendline
        start_index (int): Starting index of the trendline in the data
        end_index (int): Ending index of the trendline in the data
    """
    # Access the chart's data using the indices
    data = chart.data  # This is the DataFrame you set with chart.set()
    
    # Get the data slice for the trendline period
    period_data = data.iloc[start_index:end_index+1]
    
    # Calculate various statistics
    avg_volume = period_data['volume'].mean()
    price_volatility = period_data['high'].max() - period_data['low'].min()
    volume_trend = period_data['volume'].iloc[-1] - period_data['volume'].iloc[0]
    
    return f"""
    Avg Volume: {avg_volume:.0f}
    Volatility: {price_volatility:.2f}
    Volume Change: {volume_trend:+.0f}
    """

if __name__ == '__main__':
    chart = Chart(toolbox=True)
    chart.legend(visible=True)
    
    # Add advanced calculation
    chart.toolbox.add_trendline_calculation("Trend Stats", calculate_trendline_stats)
    
    # Load your data
    data = get_sample_data()  # Your data loading function
    chart.set(data)
    chart.show(block=True)
```

## Expected Behavior

When you run either script, a chart window will appear:
1. Use the toolbox (e.g., Alt+T or the toolbox icon if visible) to draw a TrendLine
2. Hover your mouse cursor over the TrendLine
3. An information box will appear near your cursor showing:
   - Basic stats (Price Range and Bars)
   - Your custom calculations

## Notes

- The calculator function can be defined in two ways:
  1. Basic (2 parameters):
     ```python
     def basic_calc(price_range, bar_count):
         return f"Result: {price_range / bar_count:.2f}"
     ```
  2. Advanced (4 parameters):
     ```python
     def advanced_calc(price_range, bar_count, start_index, end_index):
         # Access underlying data using indices
         return f"Result: {some_calculation}"
     ```

- The function will automatically detect which version you're using based on the number of parameters
- You can use `start_index` and `end_index` to access any data you've loaded into the chart
- The indices are zero-based and correspond to the position in your data array
- Make sure to handle edge cases (e.g., when indices are out of bounds)
- The function should return a string that will be displayed in the hover window

## Tips

1. You can mix basic and advanced calculations:
```python
# Basic calculation
def simple_calc(price_range, bar_count):
    return f"Simple: {price_range / bar_count:.2f}"

# Advanced calculation
def complex_calc(price_range, bar_count, start_index, end_index):
    data = chart.data.iloc[start_index:end_index+1]
    return f"Complex: {data['volume'].mean():.0f}"

chart.toolbox.add_trendline_calculation("Simple", simple_calc)
chart.toolbox.add_trendline_calculation("Complex", complex_calc)
```

2. You can access any data series you've added to the chart:
```python
def calculate_custom_stats(price_range, bar_count, start_index, end_index):
    data = chart.data
    custom_series = data['your_custom_column']
    period_data = custom_series.iloc[start_index:end_index+1]
    return f"Custom Stat: {period_data.mean():.2f}"
```

3. Error handling is important:
```python
def safe_calculation(price_range, bar_count, start_index=None, end_index=None):
    try:
        if start_index is not None and end_index is not None:
            # Advanced calculation
            data = chart.data.iloc[start_index:end_index+1]
            return f"Advanced: {data['volume'].mean():.0f}"
        else:
            # Basic calculation
            return f"Basic: {price_range / bar_count:.2f}"
    except Exception as e:
        return f"Error: {str(e)}"
```

