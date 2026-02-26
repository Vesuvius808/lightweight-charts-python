# Drawing Shortcuts Feature Documentation

## Overview

The drawing shortcuts feature enables rapid creation of technical analysis drawings (horizontal lines, vertical lines, ray lines) using keyboard shortcuts at the current crosshair position. This eliminates the need for point-and-click drawing, significantly improving workflow efficiency for traders and analysts.

## Key Features

### 1. Crosshair-Based Drawing
- **Automatic positioning**: Drawings are placed at the current crosshair position
- **No manual clicking**: Eliminates the need for precise mouse clicks
- **Real-time creation**: Instant drawing creation while keeping hands on keyboard

### 2. Keyboard Shortcuts
- **h**: Create horizontal line at crosshair price
- **v**: Create vertical line at crosshair time  
- **r**: Create ray line at crosshair position
- **c**: Clear all drawings (requires tracking implementation)
- **?**: Display help message

### 3. Smart Default Styling
- **Automatic labeling**: Lines include descriptive text (e.g., "H: 45000.50")
- **Consistent styling**: Professional default colors and line styles
- **Customizable**: All drawing parameters can be overridden

## Quick Start

### Basic Usage

```python
from lightweight_charts import Chart

# Create chart with toolbox
chart = Chart(toolbox=True)

# Enable drawing shortcuts
chart.enable_drawing_shortcuts()

# Or use individual convenience methods
line = chart.draw_horizontal_line()  # Uses crosshair price
line = chart.draw_vertical_line()    # Uses crosshair time
line = chart.draw_ray_line()         # Uses crosshair position
```

### Complete Example

```python
import pandas as pd
from lightweight_charts import Chart

def main():
    # Create chart
    chart = Chart(toolbox=True, title="Drawing Shortcuts Demo")
    
    # Load data
    df = pd.read_csv("data.csv")
    df = df.rename(columns={"timestamp": "time"})
    df["time"] = pd.to_datetime(df["time"])
    chart.set(df)
    
    # Enable drawing shortcuts
    chart.enable_drawing_shortcuts()
    
    # Add help hotkey
    def print_help():
        print("\nDrawing Shortcuts:")
        print("h - Horizontal line at crosshair price")
        print("v - Vertical line at crosshair time")
        print("r - Ray line at crosshair position")
        print("? - This help message")
    
    chart.hotkey(None, "?", lambda *_: print_help())
    
    # Show chart
    print("Move crosshair to desired position and press h, v, or r to create drawings")
    chart.show(block=True)

if __name__ == "__main__":
    main()
```

## API Reference

### `enable_drawing_shortcuts(enabled: bool = True)`

Enables or disables drawing shortcut hotkeys.

**Parameters:**
- `enabled`: Whether to enable drawing shortcuts (default: True)

**Shortcuts enabled:**
- `h`: Horizontal line at crosshair price
- `v`: Vertical line at crosshair time
- `r`: Ray line at crosshair position
- `c`: Clear all drawings (placeholder)

### Convenience Methods

#### `draw_horizontal_line(price: NUM = None, **kwargs)`

Draws a horizontal line. If price is not provided, uses current crosshair price.

**Parameters:**
- `price`: Price level for horizontal line (optional)
- `**kwargs`: Additional arguments for `horizontal_line()` method

**Example:**
```python
# Use crosshair price
line1 = chart.draw_horizontal_line()

# Custom price with styling
line2 = chart.draw_horizontal_line(
    price=45000,
    color="#FF0000",
    width=3,
    style="dashed",
    text="Resistance"
)
```

#### `draw_vertical_line(time: TIME = None, **kwargs)`

Draws a vertical line. If time is not provided, uses current crosshair time.

**Parameters:**
- `time`: Time for vertical line (optional)
- `**kwargs`: Additional arguments for `vertical_line()` method

**Example:**
```python
# Use crosshair time
line1 = chart.draw_vertical_line()

# Custom time with styling
line2 = chart.draw_vertical_line(
    time="2024-01-15 14:30:00",
    color="#00FF00",
    width=2,
    style="dotted",
    text="News Event"
)
```

#### `draw_ray_line(start_time: TIME = None, value: NUM = None, **kwargs)`

Draws a ray line. If parameters are not provided, uses current crosshair position.

**Parameters:**
- `start_time`: Start time for ray line (optional)
- `value`: Price value for ray line (optional)
- `**kwargs`: Additional arguments for `ray_line()` method

**Example:**
```python
# Use crosshair position
line1 = chart.draw_ray_line()

# Custom position with styling
line2 = chart.draw_ray_line(
    start_time="2024-01-15 10:00:00",
    value=44500,
    color="#0000FF",
    width=3,
    style="large_dashed",
    text="Trend"
)
```

## Integration with Timeframe Switching

The drawing shortcuts work seamlessly with the timeframe switching feature:

```python
def switch_timeframe(tf_key):
    """Switch timeframe while preserving drawings."""
    # Get current crosshair position
    crosshair_time, crosshair_price = chart.get_crosshair_position()
    
    # Switch timeframe (automatically preserves view)
    chart.set(new_data, keep_drawings=True)
    
    # Drawings remain on chart
    # New drawings can be added with shortcuts
```

## Workflow Examples

### 1. Technical Analysis Session

```python
# Analyst workflow:
# 1. Navigate to chart area of interest
# 2. Press 'h' to mark support/resistance levels
# 3. Press 'v' to mark important time events
# 4. Press 'r' to draw trend lines
# 5. Switch timeframes with 1-4 keys
# 6. Repeat analysis on different timeframes
```

### 2. Trading Setup

```python
# Trader workflow:
# 1. Identify trade setup on higher timeframe
# 2. Mark key levels with 'h'
# 3. Switch to lower timeframe with hotkey
# 4. Mark entry/exit levels
# 5. All drawings persist across timeframes
```

### 3. Educational Content Creation

```python
# Educator workflow:
# 1. Record screen while analyzing chart
# 2. Use keyboard shortcuts to draw annotations
# 3. No mouse movement distractions
# 4. Professional-looking drawings appear instantly
```

## Best Practices

### 1. Enable Early
Enable drawing shortcuts immediately after creating the chart:

```python
chart = Chart(toolbox=True)
chart.enable_drawing_shortcuts()  # Do this early
# ... other setup
chart.show(block=True)
```

### 2. Provide User Feedback
```python
def create_horizontal_with_feedback():
    try:
        line = chart.draw_horizontal_line()
        print(f"Created horizontal line at {line.price}")
    except ValueError as e:
        print(f"Error: {e}. Move crosshair first.")
```

### 3. Combine with Other Features
```python
# Combine with timeframe switching
chart.hotkey(None, "1", lambda *_: switch_timeframe("1m"))
chart.hotkey(None, "2", lambda *_: switch_timeframe("5m"))
chart.hotkey(None, "h", lambda *_: chart.draw_horizontal_line())
chart.hotkey(None, "v", lambda *_: chart.draw_vertical_line())
```

### 4. Custom Shortcut Configuration
```python
# Create custom shortcut scheme
def setup_custom_shortcuts():
    # Horizontal line on Ctrl+H
    chart.hotkey("ctrl", "h", lambda *_: chart.draw_horizontal_line())
    
    # Vertical line on Ctrl+V  
    chart.hotkey("ctrl", "v", lambda *_: chart.draw_vertical_line())
    
    # Ray line on Ctrl+R
    chart.hotkey("ctrl", "r", lambda *_: chart.draw_ray_line())
```

## Common Use Cases

### 1. Support and Resistance Levels
```python
# Quickly mark price levels
def mark_support_resistance():
    # Move crosshair to support level, press 'h'
    # Move crosshair to resistance level, press 'h'
    # Add labels for clarity
    chart.draw_horizontal_line(text="Support")
    chart.draw_horizontal_line(text="Resistance")
```

### 2. Time-Based Analysis
```python
# Mark important time events
def mark_time_events():
    # Market open/close
    # News events
    # Economic data releases
    chart.draw_vertical_line(text="Market Open")
    chart.draw_vertical_line(text="FOMC")
```

### 3. Trend Analysis
```python
# Draw trend lines
def analyze_trends():
    # Swing highs/lows
    # Channel lines
    # Fibonacci extensions
    chart.draw_ray_line(text="Uptrend")
    chart.draw_ray_line(text="Downtrend")
```

## Troubleshooting

### Issue: "No crosshair position available"
**Solution:** Move the crosshair on the chart first, or provide explicit coordinates:
```python
# Provide explicit price/time
chart.draw_horizontal_line(price=45000)
chart.draw_vertical_line(time="2024-01-15 10:00:00")
```

### Issue: Drawings don't appear
**Solution:** Ensure toolbox is enabled and chart is fully loaded:
```python
chart = Chart(toolbox=True)  # Toolbox required for drawings
```

### Issue: Shortcuts conflict with other hotkeys
**Solution:** Use modifier keys or reconfigure shortcuts:
```python
# Use Ctrl/Shift modifiers
chart.hotkey("ctrl", "h", lambda *_: chart.draw_horizontal_line())
chart.hotkey("shift", "v", lambda *_: chart.draw_vertical_line())
```

### Issue: Drawings lost when switching timeframes
**Solution:** Use `keep_drawings=True` parameter:
```python
chart.set(new_data, keep_drawings=True)
```

## Performance Considerations

### 1. Drawing Count
- Large numbers of drawings may impact performance
- Consider clearing old drawings periodically
- Use meaningful labels to avoid clutter

### 2. Real-time Updates
- Drawings update in real-time with chart
- No performance impact for typical use cases
- Optimized for trading workflow

### 3. Memory Usage
- Each drawing maintains minimal state
- Efficient JavaScript implementation
- Suitable for long analysis sessions

## Future Enhancements

### Planned Features:
1. **Drawing tracking system** for proper cleanup
2. **Custom shortcut configuration** interface
3. **Drawing templates** for common patterns
4. **Multi-point drawings** (trend lines, channels)
5. **Drawing groups** for organized management

### Community Requests:
- Fibonacci drawing tools
- Pattern recognition drawings
- Measurement tools
- Annotation text boxes

## Conclusion

The drawing shortcuts feature transforms the charting experience from a mouse-intensive process to a keyboard-efficient workflow. By enabling instant drawing creation at the crosshair position, analysts and traders can:

1. **Work faster** - No more precise mouse clicking
2. **Maintain focus** - Keep eyes on price action
3. **Improve accuracy** - Exact crosshair positioning
4. **Enhance workflow** - Seamless timeframe switching

This feature is particularly valuable for:
- **Day traders** needing rapid annotation
- **Technical analysts** marking multiple levels
- **Educators** creating clean chart examples
- **Researchers** documenting price patterns

The implementation balances ease of use with flexibility, providing sensible defaults while allowing complete customization when needed.

## See Also

- `Tests/debug.py` - Complete implementation with timeframe switching
- `Tests/test_drawing_shortcuts.py` - Dedicated test script
- `crosshair_timeframe_documentation.md` - Related crosshair features
- `lightweight_charts/abstract.py` - Implementation source code

## Getting Help

For issues or feature requests:
1. Check the troubleshooting section above
2. Review example code in test scripts
3. Examine the implementation source
4. Document your use case for enhancement requests

The drawing shortcuts feature represents a significant step toward professional-grade charting tools, enabling efficient technical analysis workflows for all users.