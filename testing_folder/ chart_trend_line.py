import pandas as pd
from lightweight_charts import Chart
import datetime

# Sample data
def get_sample_data():
    data = pd.DataFrame({
        'time': pd.to_datetime([
            datetime.datetime(2023, 1, 1, 9, 30),
            datetime.datetime(2023, 1, 1, 9, 31),
            datetime.datetime(2023, 1, 1, 9, 32),
            datetime.datetime(2023, 1, 1, 9, 33),
            datetime.datetime(2023, 1, 1, 9, 34),
        ]),
        'open': [100, 101, 102, 100, 103],
        'high': [102, 103, 103, 102, 105],
        'low': [99, 100, 100, 99, 100],
        'close': [101, 102, 100, 101, 104],
        'volume': [1000, 1200, 1100, 1300, 900]
    })
    return data

# Custom calculator function
def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f}"

if __name__ == '__main__':
    chart = Chart(toolbox=True)
    chart.legend(visible=True)
    
    # Add custom calculation
    chart.toolbox.add_trendline_calculation("Price/Bar", price_per_bar)
    
    # Load data
    df = get_sample_data()
    chart.set(df)
    
    # Create a trendline programmatically
    chart.trend_line(
        start_time=df['time'].iloc[0],
        start_value=df['close'].iloc[0],
        end_time=df['time'].iloc[-1],
        end_value=df['close'].iloc[-1],
        line_color='#1E80F0',
        width=2
    )
    
    chart.show(block=True)