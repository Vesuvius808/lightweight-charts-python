import pandas as pd
from lightweight_charts import Chart
import datetime


# Custom calculator functions
def price_per_bar(price_range, bar_count): ####!
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f}" ###!

def calculate_custom_stat(price_range: float, bar_count: int, start_index: int, end_index: int) -> str:
    # Get the data from the DataFrame
    current_ath = df.loc[start_index:end_index+1, 'ath_count'].max()
    return f"Current ATH: {current_ath:.2f}"


if __name__ == '__main__':
    chart = Chart(toolbox=True, inner_width=1.0, inner_height=1.0) # Use full window
    chart.legend(visible=True)
    df=pd.read_csv('testing_folder/ath_btc_1h_data.csv')
    chart.set(df)

    # Add custom trendline calculations
    chart.toolbox.add_trendline_calculation("Price/Bar", price_per_bar) ###!
    
    # Add the calculation to the chart
    chart.toolbox.add_trendline_calculation("Custom Stat", calculate_custom_stat)

    chart.show(block=True)

