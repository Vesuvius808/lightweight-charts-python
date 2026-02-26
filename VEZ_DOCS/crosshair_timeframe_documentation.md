# Crosshair and Timeframe Switching Features Documentation

## Overview

This document describes the new crosshair tracking and enhanced timeframe switching features added to the lightweight-charts-python library. These features enable precise view preservation when switching between different timeframe charts, including crosshair position tracking.

## Table of Contents

1. [Crosshair Position Tracking](#crosshair-position-tracking)
2. [Enhanced Timeframe Switching](#enhanced-timeframe-switching)
3. [API Reference](#api-reference)
4. [Usage Examples](#usage-examples)
5. [Implementation Details](#implementation-details)
6. [Best Practices](#best-practices)

## Crosshair Position Tracking

### Introduction

The library now provides comprehensive crosshair position tracking, allowing you to:
- Subscribe to crosshair movement events
- Get the current crosshair position
- Set the crosshair position programmatically
- Clear the crosshair position

### Key Features

1. **Real-time tracking**: Crosshair movement is tracked in real-time
2. **Event-driven architecture**: Subscribe to crosshair move events
3. **Programmatic control**: Set and clear crosshair position via API
4. **Internal state management**: Crosshair position is maintained internally

### Events

#### `crosshair_move` Event

The `crosshair_move` event is triggered whenever the crosshair position changes on the chart.

```python
def on_crosshair_move(chart, time, price):
    print(f"Crosshair moved to time: {time}, price: {price}")

# Subscribe to crosshair movement
chart.events.crosshair_move += on_crosshair_move
```

**Parameters:**
- `chart`: The chart instance
- `time`: Timestamp of the crosshair position (in seconds since epoch)
- `price`: Price value at the crosshair position

**Note:** The event fires continuously as the crosshair moves, not just when it stops.

## Enhanced Timeframe Switching

### Introduction

The enhanced timeframe switching system preserves the user's view context when switching between different timeframes (e.g., 1m, 5m, 15m, 1h). This prevents the "jumping frantically" issue that occurs when charts reset to show all data.

### Preservation Strategies

The system implements three levels of view preservation:

1. **Crosshair Position Preservation** (Highest priority)
   - Preserves the exact crosshair position if available and within range
   - Most precise method for maintaining user focus

2. **View Center Preservation** (Fallback)
   - Preserves the center of the visible range
   - Maintains zoom level (number of visible bars)

3. **Fit to Content** (Final fallback)
   - Shows all data when preservation isn't possible
   - Used when target positions are out of range

### Key Features

1. **Intelligent fallback system**: Automatically chooses the best preservation method
2. **Bounds checking**: Verifies positions are within data range before preservation
3. **Zoom level maintenance**: Preserves the number of visible bars
4. **Error resilience**: Graceful handling of edge cases

## API Reference

### New Methods

#### `get_crosshair_position()`

Returns the current crosshair position.

```python
time, price = chart.get_crosshair_position()
```

**Returns:**
- Tuple `(time, price)` or `(None, None)` if no crosshair position is available
- `time`: Timestamp in seconds since epoch (float or None)
- `price`: Price value (float or None)

#### `set_crosshair_position(time, price)`

Sets the crosshair position to the specified coordinates.

```python
chart.set_crosshair_position(target_time, target_price)
```

**Parameters:**
- `time`: Time coordinate (datetime, timestamp, or string)
- `price`: Price coordinate (float or int)

**Supported time formats:**
- `datetime` objects
- Unix timestamps (seconds or milliseconds)
- ISO format strings
- Pandas Timestamp objects

#### `clear_crosshair_position()`

Clears the crosshair from the chart.

```python
chart.clear_crosshair_position()
```

### Enhanced Events

#### `crosshair_move` Event Emitter

Accessible via `chart.events.crosshair_move`.

```python
# Subscribe
chart.events.crosshair_move += callback_function

# The callback function signature:
def callback_function(chart, time, price):
    # time: float timestamp in seconds
    # price: float price value
    pass
```

## Usage Examples

### Basic Crosshair Tracking

```python
import pandas as pd
from lightweight_charts import Chart

# Create chart
chart = Chart()

# Load data
df = pd.read_csv('data.csv')
chart.set(df)

# Crosshair move callback
def on_crosshair_move(chart, time, price):
    print(f"Crosshair: time={time}, price={price}")
    # Store for later use
    chart._last_crosshair = (time, price)

# Subscribe to crosshair movement
chart.events.crosshair_move += on_crosshair_move

# Get current position
current_time, current_price = chart.get_crosshair_position()

# Set crosshair position
chart.set_crosshair_position(some_time, some_price)

chart.show(block=True)
```

### Timeframe Switching with Preservation

```python
import pandas as pd
from lightweight_charts import Chart

# Load multiple timeframe data
timeframes = {
    "1m": pd.read_csv('1m.csv'),
    "5m": pd.read_csv('5m.csv'),
    "15m": pd.read_csv('15m.csv'),
    "1h": pd.read_csv('1h.csv'),
}

chart = Chart()

def is_within_range(target_time, df):
    """Check if target_time is within dataframe range."""
    if target_time is None:
        return False
    target_time = pd.to_datetime(target_time, unit='s')
    return df["time"].min() <= target_time <= df["time"].max()

def switch_timeframe(tf_key):
    """Switch timeframe with view preservation."""
    # Get current view info
    crosshair_time, crosshair_price = chart.get_crosshair_position()
    
    # Get new data
    df = timeframes[tf_key]
    
    # Set new data
    chart.set(df, keep_drawings=False)
    
    # Try crosshair preservation first
    if crosshair_time is not None and crosshair_price is not None:
        if is_within_range(crosshair_time, df):
            # Find closest timestamp
            new_times = df["time"]
            target_idx = (new_times - pd.to_datetime(crosshair_time, unit='s')).abs().argmin()
            target_time = new_times.iloc[target_idx]
            
            # Set crosshair and adjust view
            chart.set_crosshair_position(target_time, crosshair_price)
            # ... adjust visible range around crosshair
            return
    
    # Fallback: fit to content
    chart.fit()

# Hotkeys for timeframe switching
chart.hotkey(None, "1", lambda *_: switch_timeframe("1m"))
chart.hotkey(None, "2", lambda *_: switch_timeframe("5m"))
chart.hotkey(None, "3", lambda *_: switch_timeframe("15m"))
chart.hotkey(None, "4", lambda *_: switch_timeframe("1h"))

chart.show(block=True)
```

### Complete Implementation Example

See `Tests/debug.py` for a complete implementation with:
- Crosshair tracking
- View center preservation
- Bounds checking
- Graceful fallbacks
- Hotkey integration

## Implementation Details

### Internal Architecture

#### Crosshair Tracking

1. **Event Subscription**: Uses Lightweight Charts' `subscribeCrosshairMove()` JavaScript API
2. **Position Storage**: Maintains `_crosshair_time` and `_crosshair_price` attributes
3. **Coordinate Conversion**: Converts between pixel coordinates and time/price values

#### Timeframe Switching

1. **View Information Gathering**: Uses `getVisibleLogicalRange()` and `dataByIndex()` methods
2. **Position Mapping**: Maps positions between different timeframe datasets
3. **Range Validation**: Checks if target positions are within data bounds
4. **View Adjustment**: Sets visible range with `setVisibleRange()`

### JavaScript Integration

The implementation leverages these Lightweight Charts JavaScript APIs:

```javascript
// Crosshair events
chart.subscribeCrosshairMove(handler)
chart.setCrosshairPosition(price, time, series)
chart.clearCrosshairPosition()

// View information
chart.timeScale().getVisibleLogicalRange()
chart.timeScale().coordinateToTime(x)
series.coordinateToPrice(y)
series.dataByIndex(index)
```

### Data Flow

1. **Crosshair Movement** → JavaScript event → Python callback → Internal state update
2. **Timeframe Switch** → Get current state → Find matching position → Set new state
3. **View Preservation** → Calculate target range → Validate bounds → Apply new view

## Best Practices

### 1. Crosshair Usage

- **Subscribe early**: Attach crosshair move handlers before showing the chart
- **Store positions**: Keep crosshair positions for later use in callbacks
- **Handle null values**: Check for `None` when getting crosshair positions
- **Rate limiting**: Consider throttling if crosshair move events fire too frequently

### 2. Timeframe Switching

- **Bounds checking**: Always verify positions are within data range
- **Fallback strategy**: Implement multiple preservation methods
- **User feedback**: Provide messages when preservation isn't possible
- **Performance**: Pre-calculate or cache timeframe data when possible

### 3. Error Handling

```python
def safe_timeframe_switch(tf_key):
    try:
        switch_timeframe(tf_key)
    except Exception as e:
        print(f"Error switching to {tf_key}: {e}")
        # Fallback to basic fit
        chart.fit()
```

### 4. Memory Management

- **Clean up events**: Unsubscribe from events when no longer needed
- **Clear references**: Remove stored positions when switching contexts
- **Garbage collection**: Allow Python to clean up unused chart instances

## Common Issues and Solutions

### Issue: Crosshair position is None
**Solution**: Ensure crosshair has been moved at least once, or set an initial position.

### Issue: Position out of range when switching timeframes
**Solution**: Implement bounds checking and fallback strategies as shown in examples.

### Issue: Performance issues with frequent timeframe switches
**Solution**: Cache timeframe data, implement debouncing, or limit switch frequency.

### Issue: Crosshair doesn't appear after setting position
**Solution**: Ensure the chart is fully loaded and data is set before manipulating crosshair.

## Migration Guide

### From Previous Versions

If you were previously using custom JavaScript injection for crosshair tracking:

1. **Remove custom JavaScript**: Replace with `chart.events.crosshair_move`
2. **Update position getting**: Use `chart.get_crosshair_position()` instead of custom scripts
3. **Simplify setting**: Use `chart.set_crosshair_position()` instead of manual coordinate conversion

### Code Comparison

**Before (Custom JavaScript):**
```python
script = f'''
{chart.id}.chart.subscribeCrosshairMove((param) => {{
    // Custom tracking logic
}})
'''
chart.run_script(script)
```

**After (Native API):**
```python
chart.events.crosshair_move += on_crosshair_move
```

## Conclusion

The new crosshair and timeframe switching features provide:

1. **Native crosshair tracking** without custom JavaScript
2. **Intelligent view preservation** when switching timeframes
3. **Robust error handling** for edge cases
4. **Clean API design** that integrates seamlessly with existing features

These features significantly improve the user experience by maintaining context during interactive chart operations, making the library more suitable for professional trading applications and data analysis tools.

For complete working examples, refer to:
- `Tests/debug.py` - Complete implementation with all features
- Library source code in `lightweight_charts/abstract.py` and `lightweight_charts/util.py`
