# Vez_Charts - Simplified Chart Infrastructure

This folder contains a simplified chart infrastructure that handles all the setup so you can focus on indicator calculations.

## Files

### 1. `base_chart.py`
The core `BaseChart` class that handles all chart infrastructure:
- Chart creation and styling
- Timeframe loading (1m, 5m, 15m, 1h)
- Crosshair tracking
- Drawing shortcuts (h, v, r, c, l)
- Hotkeys (1-4 for timeframes, ? for help)
- View preservation when switching timeframes

### 2. `simplest_example.py` (20 lines!)
The absolute simplest example. Just creates a chart and adds one trendline calculation.

### 3. `quick_trendline_test.py`
Similar to the original `test.py` but using `BaseChart` for automatic setup.

### 4. `simple_trendline_example.py`
More detailed example with trendline analysis functions.

## How to Use

### Basic Usage
```python
from base_chart import BaseChart

# Create chart - everything is set up automatically
chart = BaseChart(
    title="My Chart",
    max_rows=10000,
    initial_tf="1h"
)

# Add your indicator calculations
def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A"
    return f"{price_range / bar_count:.4f}"

chart.chart.toolbox.add_trendline_calculation("Price/Bar", price_per_bar)

# Show the chart
chart.show()
```

### Available Hotkeys
- **1-4**: Switch timeframes (1m, 5m, 15m, 1h)
- **h**: Create horizontal line at crosshair
- **v**: Create vertical line at crosshair  
- **r**: Create ray line at crosshair
- **c**: Clear all drawings
- **l**: List drawings
- **?**: Help

### Toolbox Calculations
Add your indicator functions to the chart toolbox:
```python
# Trendline calculation
chart.chart.toolbox.add_trendline_calculation("Label", your_function)

# ZigZag calculation  
chart.chart.toolbox.add_zigzag_calculation("Label", your_function)

# AB Trendline calculation
chart.chart.toolbox.add_ab_trendline_calculation("Label", your_function)
```

### Function Signatures
```python
# Trendline function: price_range, bar_count
def trendline_func(price_range: float, bar_count: int) -> str:
    return f"Result: {price_range / bar_count:.2f}"

# ZigZag function: segments_data (list of dicts)
def zigzag_func(segments_data: list) -> str:
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    return f"Total Bars: {total_bars}"

# AB Trendline function: price_range, bar_count, start_index, end_index
def ab_trendline_func(price_range: float, bar_count: int, 
                      start_index: int, end_index: int) -> str:
    return f"Range: {price_range:.2f}, Bars: {bar_count}"
```

## Running the Examples

```bash
# Run the simplest example
cd Vez_Charts/vez_charts
python simplest_example.py

# Run the quick test
python quick_trendline_test.py

# Run the detailed example
python simple_trendline_example.py
```

## Focus on Indicators

With `BaseChart`, you don't need to worry about:
- Chart initialization and styling
- Loading CSV files
- Setting up hotkeys
- Managing crosshair events
- Timeframe switching logic
- View preservation

Just create your chart, add your indicator functions, and focus on writing calculation logic!

## Extending BaseChart

You can create your own chart class that inherits from `BaseChart`:

```python
from base_chart import BaseChart

class MyIndicatorChart(BaseChart):
    def __init__(self, title="My Chart", max_rows=10000, initial_tf="1h"):
        super().__init__(title=title, max_rows=max_rows, initial_tf=initial_tf)
        
        # Add your custom indicator setup here
        self.setup_my_indicators()
    
    def setup_my_indicators(self):
        # Add your indicator calculations
        pass
    
    def custom_analysis(self):
        # Write your custom analysis logic
        pass
```

## Data Location

The chart automatically loads data from `Tests/BTC/{timeframe}.csv`. Make sure these files exist:
- `Tests/BTC/1m.csv`
- `Tests/BTC/5m.csv`  
- `Tests/BTC/15m.csv`
- `Tests/BTC/1h.csv`
