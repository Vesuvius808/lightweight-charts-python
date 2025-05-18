from lightweight_charts import Chart
import pandas as pd
import os

# Ensure the script is looking for lightweight_charts in the parent directory
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))


if __name__ == '__main__':
    # Create a chart instance with series_type='bar'
    # Assuming the windowing system works correctly in this environment.
    # If issues arise, 'debug=True' can be helpful.
    chart = Chart(series_type='bar', title="Bar Chart Test")

    # Sample OHLC data
    data = {
        'time': pd.to_datetime(['2023-01-01', '2023-01-02', '2023-01-03', '2023-01-04', '2023-01-05', 
                                '2023-01-06', '2023-01-07', '2023-01-08', '2023-01-09', '2023-01-10']),
        'open': [10, 12, 11, 13, 14, 15, 13, 14, 16, 15],
        'high': [13, 14, 12, 15, 16, 17, 14, 16, 17, 16],
        'low':  [9,  10, 10.5, 12, 13, 12.5, 12, 13.5, 15, 14],
        'close':[12, 11, 10.5, 14.5,15, 13, 13.5, 15.5, 15, 14.5],
        'volume': [1000, 1200, 800, 1500, 1100, 1300, 900, 1400, 1600, 1000]
    }
    df = pd.DataFrame(data)

    # Set the data for the chart
    chart.set(df)

    # Style the bars (optional, but good to test the new method)
    chart.bar_style(up_color='rgba(0, 150, 0, 0.8)', down_color='rgba(200, 0, 0, 0.8)', open_visible=True, thin_bars=False)
    
    # Add a legend
    chart.legend(visible=True)

    print("Showing chart... Please close the chart window to continue.")
    # Show the chart
    # The `block=True` argument will keep the script running until the chart window is closed.
    chart.show(block=True)

    print("Chart closed.")
