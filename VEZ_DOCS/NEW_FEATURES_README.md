# New Features: Crosshair Tracking & Timeframe Switching

## Overview

This document describes the new crosshair tracking and enhanced timeframe switching features added to the lightweight-charts-python library. These features enable precise view preservation when switching between different timeframe charts.

## Features Added

### 1. Crosshair Position Tracking
- **Real-time crosshair movement tracking** via events
- **Get current crosshair position** programmatically
- **Set crosshair position** to specific coordinates
- **Clear crosshair** from chart

### 2. Enhanced Timeframe Switching
- **Intelligent view preservation** when switching timeframes
- **Crosshair position preservation** (highest priority)
- **View center preservation** with zoom level maintenance
- **Bounds checking** to prevent out-of-range errors
- **Graceful fallback system** when preservation isn't possible

## Quick Start

### Crosshair Tracking

```python
from lightweight_charts import Chart

# Create chart
chart = Chart()

# Subscribe to crosshair movement
def on_crosshair_move(chart, time, price):
    print(f"Crosshair at time: {time}, price: {price}")

chart.events.crosshair_move += on_crosshair_move

# Get current position
time, price = chart.get_crosshair_position()

# Set crosshair position
chart.set_crosshair_position(target_time, target_price)

# Clear crosshair
chart.clear_crosshair_position()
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

def switch_timeframe(tf_key):
    """Switch timeframe with intelligent view preservation."""
    # Get current crosshair position
    crosshair_time, crosshair_price = chart.get_crosshair_position()
    
    # Get new data
    df = timeframes[tf_key]
    chart.set(df, keep_drawings=False)
    
    # Try to preserve crosshair position
    if crosshair_time is not None and crosshair_price is not None:
        # Check if within range
        if is_within_range(crosshair_time, df):
            # Find closest timestamp and set crosshair
            new_times = df["time"]
            target_idx = (new_times - pd.to_datetime(crosshair_time, unit='s')).abs().argmin()
            target_time = new_times.iloc[target_idx]
            chart.set_crosshair_position(target_time, crosshair_price)
            # Adjust view around crosshair
            adjust_view_around_position(df, target_idx)
            return
    
    # Fallback: fit to content
    chart.fit()

# Hotkey setup
chart.hotkey(None, "1", lambda *_: switch_timeframe("1m"))
chart.hotkey(None, "2", lambda *_: switch_timeframe("5m"))
chart.hotkey(None, "3", lambda *_: switch_timeframe("15m"))
chart.hotkey(None, "4", lambda *_: switch_timeframe("1h"))

chart.show(block=True)
```

## API Reference

### New Methods

#### `get_crosshair_position()`
Returns current crosshair position as `(time, price)` tuple.

```python
time, price = chart.get_crosshair_position()
# Returns: (float timestamp, float price) or (None, None)
```

#### `set_crosshair_position(time, price)`
Sets crosshair to specified coordinates.

```python
chart.set_crosshair_position(time, price)
# time: datetime, timestamp, or string
# price: float or int
```

#### `clear_crosshair_position()`
Removes crosshair from chart.

```python
chart.clear_crosshair_position()
```

### New Event

#### `crosshair_move`
Event triggered when crosshair moves.

```python
def callback(chart, time, price):
    # time: float timestamp in seconds
    # price: float price value
    pass

chart.events.crosshair_move += callback
```

## Complete Example

See `Tests/debug.py` for a complete implementation featuring:

1. **Crosshair tracking** with event subscription
2. **View information gathering** (center time, visible bars)
3. **Bounds checking** for position validation
4. **Three-level preservation strategy**:
   - Crosshair position preservation (priority 1)
   - View center preservation (priority 2)
   - Fit to content (fallback)
5. **Hotkey integration** for seamless timeframe switching
6. **Error handling** with informative messages

## Key Benefits

### 1. No More "Jumping Charts"
When switching timeframes, the chart no longer resets to show all data. Instead, it maintains:
- The user's current focus area
- Crosshair position (if available)
- Zoom level (number of visible bars)

### 2. Professional User Experience
- Smooth transitions between timeframes
- Context preservation during analysis
- Predictable behavior for users

### 3. Robust Error Handling
- Automatic bounds checking
- Graceful fallbacks when preservation isn't possible
- Informative console messages

### 4. Easy Integration
- Works with existing chart code
- Simple API design
- No complex configuration needed

## Implementation Details

### How It Works

1. **Before switching timeframes**:
   - Capture current crosshair position
   - Calculate visible range center
   - Count visible bars (zoom level)

2. **During switch**:
   - Load new timeframe data
   - Map previous positions to new data
   - Validate positions are within range

3. **After switch**:
   - Set crosshair position (if preserved)
   - Adjust visible range around target
   - Maintain zoom level

### Preservation Priority

The system tries preservation methods in this order:

1. **Crosshair Position**: Most precise, preserves exact user focus
2. **View Center**: Good alternative, maintains general view area
3. **Fit to Content**: Fallback when positions are out of range

## Best Practices

### 1. Always Check Bounds
```python
def is_within_range(target_time, df):
    """Check if timestamp is within dataframe range."""
    if target_time is None:
        return False
    target_dt = pd.to_datetime(target_time, unit='s')
    return df["time"].min() <= target_dt <= df["time"].max()
```

### 2. Provide User Feedback
```python
if not is_within_range(crosshair_time, new_data):
    print(f"Position out of range, fitting to content")
    chart.fit()
```

### 3. Store Crosshair Positions
```python
# In crosshair move callback
chart._last_crosshair = (time, price)

# When switching timeframes
if hasattr(chart, '_last_crosshair'):
    time, price = chart._last_crosshair
```

### 4. Handle Edge Cases
- Beginning/end of dataset
- Missing data in certain timeframes
- Very old timestamps
- Invalid coordinate conversions

## Common Use Cases

### 1. Multi-Timeframe Analysis
Analyze the same price action across different timeframes while maintaining focus on specific events.

### 2. Chart Synchronization
Keep multiple charts (e.g., price and indicators) synchronized when switching timeframes.

### 3. Historical Analysis
Navigate through historical data while switching timeframes without losing your place.

### 4. Trading Systems
Build trading interfaces where users need to switch timeframes frequently during analysis.

## Troubleshooting

### Issue: Crosshair position is always None
**Solution**: Move the crosshair first, or set an initial position with `set_crosshair_position()`.

### Issue: Chart jumps when switching to 1m timeframe
**Solution**: This happens when the target position is outside the 1m data range. The system now detects this and falls back appropriately.

### Issue: Performance issues
**Solution**: For large datasets, consider:
- Limiting data to last N bars
- Caching timeframe data
- Debouncing rapid timeframe switches

### Issue: Crosshair doesn't appear
**Solution**: Ensure the chart is fully loaded and has data before setting crosshair position.

## Migration from Old Code

If you were using custom JavaScript for crosshair tracking:

**Before:**
```python
# Complex JavaScript injection
script = f"{chart.id}.chart.subscribeCrosshairMove(...)"
chart.run_script(script)
```

**After:**
```python
# Simple event subscription
chart.events.crosshair_move += handler
```

## See Also

- `lightweight_charts/abstract.py` - Implementation of new methods
- `lightweight_charts/util.py` - Crosshair event emitter
- `Tests/debug.py` - Complete working example
- `crosshair_timeframe_documentation.md` - Detailed technical documentation

## Conclusion

The new crosshair tracking and timeframe switching features transform the library from a simple charting tool into a professional-grade analysis platform. By maintaining user context during interactive operations, these features significantly improve the workflow for traders, analysts, and data scientists working with time-series data.

The implementation is designed to be:
- **Intuitive**: Simple API that's easy to understand
- **Robust**: Handles edge cases gracefully
- **Performant**: Efficient position mapping and validation
- **Extensible**: Can be adapted for various use cases

Start using these features today to create more professional and user-friendly charting applications!