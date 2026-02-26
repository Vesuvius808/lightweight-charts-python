# Drawing Deletion Feature Documentation

## Overview

The drawing deletion feature provides a comprehensive system for managing and removing technical analysis drawings from charts. This addresses a critical gap in the previous implementation where drawings could be created but not easily deleted, enabling professional chart management workflows.

## Key Features

### 1. Centralized Drawing Tracking
- **Automatic registration**: All drawings are automatically tracked when created
- **Type-aware storage**: Maintains drawing objects with their properties
- **Reference management**: Keeps track of drawing IDs and JavaScript references

### 2. Multiple Deletion Methods
- **Individual deletion**: Remove specific drawings by reference
- **Bulk deletion**: Clear all drawings with a single command
- **Selective removal**: Delete drawings by type or criteria

### 3. Drawing Information System
- **Listing functionality**: View all tracked drawings
- **Detailed information**: Access drawing properties and metadata
- **Debug capabilities**: Inspect drawing state and references

### 4. Integration with Existing Features
- **Works with drawing shortcuts**: Compatible with crosshair-based drawing
- **Preserves timeframe switching**: Drawings persist across timeframe changes
- **Toolbox integration**: Works with existing drawing tools

## Quick Start

### Basic Deletion Usage

```python
from lightweight_charts import Chart

# Create chart with toolbox
chart = Chart(toolbox=True)

# Create some drawings
hline = chart.horizontal_line(price=45000, text="Resistance")
vline = chart.vertical_line(time="2024-01-15 10:00:00", text="Event")

# Delete individual drawing
chart.remove_drawing(hline)

# Clear all drawings
chart.clear_drawings()

# List tracked drawings
drawings = chart.list_drawings()
print(f"Tracked drawings: {len(drawings)}")
```

### Complete Workflow Example

```python
import pandas as pd
from lightweight_charts import Chart

def trading_session():
    chart = Chart(toolbox=True, title="Trading Session")
    
    # Load data
    df = pd.read_csv("data.csv")
    chart.set(df)
    
    # Enable drawing shortcuts
    chart.enable_drawing_shortcuts()
    
    # Trading workflow
    def mark_levels():
        """Mark support and resistance levels"""
        # These will be automatically tracked
        chart.draw_horizontal_line(text="Support")
        chart.draw_horizontal_line(text="Resistance")
    
    def cleanup_old_drawings():
        """Remove drawings from previous analysis"""
        print(f"Clearing {len(chart.list_drawings())} drawings...")
        chart.clear_drawings()
    
    def analyze_new_setup():
        """Fresh analysis with clean chart"""
        cleanup_old_drawings()
        mark_levels()
        # ... additional analysis
    
    # Hotkeys for drawing management
    chart.hotkey(None, "c", lambda *_: chart.clear_drawings())
    chart.hotkey(None, "l", lambda *_: print(f"Drawings: {len(chart.list_drawings())}"))
    
    chart.show(block=True)
```

## API Reference

### `clear_drawings()`
Removes all drawings from the chart.

**Returns:** None

**Example:**
```python
# Remove all drawings
chart.clear_drawings()

# With confirmation
if chart.list_drawings():
    print(f"Clearing {len(chart.list_drawings())} drawings")
    chart.clear_drawings()
```

### `remove_drawing(drawing)`
Removes a specific drawing from the chart.

**Parameters:**
- `drawing`: The drawing object to remove (returned from drawing creation methods)

**Returns:** None

**Example:**
```python
# Create and later remove a drawing
hline = chart.horizontal_line(price=45000, text="Temp Level")
# ... analysis complete
chart.remove_drawing(hline)
```

### `list_drawings()`
Returns a list of all tracked drawing objects.

**Returns:** List of drawing objects

**Example:**
```python
# Get all drawings
drawings = chart.list_drawings()

# Filter by type
horizontal_lines = [d for d in drawings if hasattr(d, 'price')]
print(f"Horizontal lines: {len(horizontal_lines)}")

# Access drawing properties
for drawing in drawings:
    if hasattr(drawing, 'text'):
        print(f"Drawing: {drawing.text}")
```

### `_list_drawings_info()` (Internal)
Displays detailed information about all tracked drawings. Useful for debugging.

**Example output:**
```
Tracked Drawings (3 total):
--------------------------------------------------
1. HorizontalLine: id=window.abc123def
   Price: 45000.50
2. VerticalLine: id=window.ghi456jkl
   Time: 2024-01-15 10:00:00
3. RayLine: id=window.mno789pqr
   Value: 44500.75
```

## Drawing Management Patterns

### 1. Session-Based Management

```python
class TradingSession:
    def __init__(self, chart):
        self.chart = chart
        self.session_drawings = []
    
    def add_drawing(self, drawing):
        """Add drawing to session tracking"""
        self.session_drawings.append(drawing)
    
    def clear_session(self):
        """Clear all drawings from current session"""
        for drawing in self.session_drawings:
            self.chart.remove_drawing(drawing)
        self.session_drawings.clear()
    
    def save_important_levels(self):
        """Keep important levels, remove temporary ones"""
        important = [d for d in self.session_drawings 
                    if hasattr(d, 'text') and 'important' in d.text.lower()]
        
        for drawing in self.session_drawings:
            if drawing not in important:
                self.chart.remove_drawing(drawing)
        
        self.session_drawings = important
```

### 2. Type-Specific Management

```python
def manage_drawings_by_type(chart):
    """Organize drawings by type for selective deletion"""
    drawings = chart.list_drawings()
    
    # Categorize drawings
    horizontals = [d for d in drawings if type(d).__name__ == 'HorizontalLine']
    verticals = [d for d in drawings if type(d).__name__ == 'VerticalLine']
    rays = [d for d in drawings if type(d).__name__ == 'RayLine']
    
    # Selective deletion
    def clear_horizontals():
        for hline in horizontals:
            chart.remove_drawing(hline)
    
    def clear_verticals():
        for vline in verticals:
            chart.remove_drawing(vline)
    
    return {
        'horizontals': horizontals,
        'verticals': verticals,
        'rays': rays,
        'clear_horizontals': clear_horizontals,
        'clear_verticals': clear_verticals
    }
```

### 3. Automated Cleanup

```python
import time

class DrawingAutoCleanup:
    def __init__(self, chart, max_age_seconds=3600):
        self.chart = chart
        self.max_age = max_age_seconds
        self.drawing_timestamps = {}
    
    def track_new_drawing(self, drawing):
        """Track when a drawing was created"""
        self.drawing_timestamps[drawing.id] = time.time()
    
    def cleanup_old_drawings(self):
        """Remove drawings older than max_age"""
        current_time = time.time()
        old_drawings = []
        
        for drawing in self.chart.list_drawings():
            if drawing.id in self.drawing_timestamps:
                age = current_time - self.drawing_timestamps[drawing.id]
                if age > self.max_age:
                    old_drawings.append(drawing)
        
        for drawing in old_drawings:
            self.chart.remove_drawing(drawing)
            del self.drawing_timestamps[drawing.id]
        
        return len(old_drawings)
```

## Integration Examples

### With Timeframe Switching

```python
def switch_timeframe_with_cleanup(chart, new_data, keep_important=True):
    """
    Switch timeframes with intelligent drawing management.
    
    Args:
        keep_important: Whether to keep drawings marked as important
    """
    # Get current drawings
    current_drawings = chart.list_drawings()
    
    # Filter drawings to keep
    if keep_important:
        drawings_to_keep = [
            d for d in current_drawings 
            if hasattr(d, 'text') and 'important' in d.text.lower()
        ]
        drawings_to_remove = [
            d for d in current_drawings 
            if d not in drawings_to_keep
        ]
    else:
        drawings_to_remove = current_drawings
        drawings_to_keep = []
    
    # Remove temporary drawings
    for drawing in drawings_to_remove:
        chart.remove_drawing(drawing)
    
    # Switch timeframe
    chart.set(new_data, keep_drawings=True)
    
    return len(drawings_to_keep), len(drawings_to_remove)
```

### With Drawing Shortcuts

```python
def enhanced_drawing_shortcuts(chart):
    """Drawing shortcuts with deletion capabilities"""
    
    # Enable standard shortcuts
    chart.enable_drawing_shortcuts()
    
    # Enhanced deletion shortcuts
    chart.hotkey("ctrl", "c", lambda *_: chart.clear_drawings())
    chart.hotkey("ctrl", "d", lambda *_: delete_last_drawing(chart))
    chart.hotkey("ctrl", "l", lambda *_: list_drawing_stats(chart))
    
    def delete_last_drawing(chart):
        """Delete the most recently created drawing"""
        drawings = chart.list_drawings()
        if drawings:
            last_drawing = drawings[-1]
            chart.remove_drawing(last_drawing)
            print(f"Deleted: {type(last_drawing).__name__}")
    
    def list_drawing_stats(chart):
        """Show statistics about drawings"""
        drawings = chart.list_drawings()
        print(f"\nDrawing Statistics:")
        print(f"Total: {len(drawings)}")
        
        # Count by type
        from collections import Counter
        types = Counter(type(d).__name__ for d in drawings)
        for dtype, count in types.items():
            print(f"  {dtype}: {count}")
```

## Best Practices

### 1. Regular Cleanup
```python
# Clean up drawings periodically
import threading

def setup_auto_cleanup(chart, interval_minutes=5):
    def cleanup_task():
        drawings = chart.list_drawings()
        if len(drawings) > 20:  # Limit total drawings
            # Remove oldest drawings
            for drawing in drawings[:10]:
                chart.remove_drawing(drawing)
    
    # Run cleanup every interval
    threading.Timer(interval_minutes * 60, setup_auto_cleanup, [chart]).start()
```

### 2. Drawing Naming Conventions
```python
# Use consistent naming for better management
def create_named_drawing(chart, drawing_type, name, **kwargs):
    """Create drawing with consistent naming"""
    if drawing_type == 'horizontal':
        drawing = chart.horizontal_line(text=f"{name}: {kwargs.get('price')}", **kwargs)
    elif drawing_type == 'vertical':
        drawing = chart.vertical_line(text=f"{name}: {kwargs.get('time')}", **kwargs)
    
    # Add custom attribute for easier filtering
    drawing._name = name
    return drawing

# Later, filter by name
important_drawings = [d for d in chart.list_drawings() 
                     if hasattr(d, '_name') and 'support' in d._name.lower()]
```

### 3. Memory Management
```python
# Prevent memory leaks with proper cleanup
class DrawingManager:
    def __init__(self, chart):
        self.chart = chart
        self.drawing_references = weakref.WeakSet()
    
    def create_drawing(self, *args, **kwargs):
        """Create drawing with weak reference tracking"""
        drawing = self.chart.horizontal_line(*args, **kwargs)
        self.drawing_references.add(drawing)
        return drawing
    
    def cleanup_unreferenced(self):
        """Remove drawings that are no longer referenced in Python"""
        current_drawings = set(self.chart.list_drawings())
        referenced = set(self.drawing_references)
        
        # Find drawings that exist on chart but not in our references
        to_remove = current_drawings - referenced
        
        for drawing in to_remove:
            self.chart.remove_drawing(drawing)
```

## Troubleshooting

### Issue: Drawing not being tracked
**Solution:** Ensure drawing is created through chart methods after tracking is initialized:
```python
# Correct - will be tracked
chart = Chart(toolbox=True)
drawing = chart.horizontal_line(price=45000)

# Check tracking
print(f"Tracked: {drawing in chart.list_drawings()}")
```

### Issue: delete() method not working
**Solution:** Verify the drawing JavaScript object exists:
```python
# Test deletion
try:
    drawing.delete()
    print("Deletion command sent")
except Exception as e:
    print(f"Deletion error: {e}")
    # Fallback: force removal from tracking
    if hasattr(chart, '_drawings') and drawing in chart._drawings:
        chart._drawings.remove(drawing)
```

### Issue: Drawings reappear after timeframe switch
**Solution:** Use `keep_drawings=False` or manage drawings manually:
```python
# Option 1: Don't keep drawings
chart.set(new_data, keep_drawings=False)

# Option 2: Manual management
drawings_to_keep = filter_important_drawings(chart.list_drawings())
chart.set(new_data, keep_drawings=True)
# Recreate important drawings if needed
```

### Issue: Performance with many drawings
**Solution:** Implement drawing limits and batch operations:
```python
def optimize_drawing_performance(chart, max_drawings=50):
    """Limit total drawings for performance"""
    drawings = chart.list_drawings()
    if len(drawings) > max_drawings:
        # Remove oldest drawings (assuming list is in creation order)
        for drawing in drawings[:len(drawings) - max_drawings]:
            chart.remove_drawing(drawing)
```

## Advanced Usage

### Custom Drawing Collections
```python
class DrawingCollection:
    """Manage related drawings as a group"""
    def __init__(self, chart, name):
        self.chart = chart
        self.name = name
        self.drawings = []
    
    def add_fibonacci_levels(self, price_high, price_low):
        """Add Fibonacci retracement levels"""
        levels = [0.236, 0.382, 0.5, 0.618, 0.786]
        price_range = price_high - price_low
        
        for level in levels:
            price = price_high - (price_range * level)
            drawing = self.chart.horizontal_line(
                price=price,
                text=f"Fib {level}: {price:.2f}",
                color=self.get_fib_color(level),
                style='dashed'
            )
            self.drawings.append(drawing)
    
    def remove_all(self):
        """Remove all drawings in collection"""
        for drawing in self.drawings:
            self.chart.remove_drawing(drawing)
        self.drawings.clear()
```

### Drawing Persistence
```python
import json

class DrawingPersistence:
    """Save and restore drawings"""
    def __init__(self, chart):
        self.chart = chart
    
    def save_drawings(self, filename):
        """Save drawing state to file"""
        drawings_data = []
        for drawing in self.chart.list_drawings():
            data = {
                'type': type(drawing).__name__,
                'id': drawing.id,
                'properties': self.extract_properties(drawing)
            }
            drawings_data.append(data)
        
        with open(filename, 'w') as f:
            json.dump(drawings_data, f)
    
    def restore_drawings(self, filename):
        """Restore drawings from file"""
        with open(filename, 'r') as f:
            drawings_data = json.load(f)
        
        for data in drawings_data:
            if data['type'] == 'HorizontalLine':
                drawing = self.chart.horizontal_line(**data['properties'])
                # Restore additional state if needed
```

## Conclusion

The drawing deletion feature transforms the charting library into a professional-grade tool by addressing the critical need for drawing management. Key benefits include:

1. **Complete lifecycle management**: Create, track, and delete drawings
2. **Professional workflows**: Support for complex trading and analysis sessions
3. **Resource management**: Prevent memory issues and performance degradation
4. **Integration ready**: Works seamlessly with existing features

The implementation provides both simple APIs for common use cases and extensible patterns for advanced requirements, making it suitable for everything from quick analysis sessions to enterprise trading applications.

## See Also

- `Tests/test_drawing_deletion.py` - Comprehensive test script
- `drawing_shortcuts_documentation.md` - Related drawing creation features
- `crosshair_timeframe_documentation.md` - Integration with view preservation
- `lightweight_charts/abstract.py` - Implementation source code