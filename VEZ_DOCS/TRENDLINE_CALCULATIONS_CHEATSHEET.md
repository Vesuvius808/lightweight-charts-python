# Trendline Calculations Cheat Sheet

## Quick Reference

### 1. Trendline (Single Segment)
```python
# Option A: 2 parameters
def trendline_simple(price_range: float, bar_count: int) -> str:
    return f"Slope: {price_range/bar_count:.2f}" if bar_count > 0 else "N/A"

# Option B: 4 parameters  
def trendline_extended(price_range: float, bar_count: int, 
                      start_index: int, end_index: int) -> str:
    slope = price_range / bar_count if bar_count > 0 else 0
    return f"Slope: {slope:.2f}, Bars: {bar_count}"
```

### 2. Zigzag (ABC Trendline) - Multiple Segments
```python
def zigzag_calc(segments_data: list) -> str:
    """
    segments_data: List of dictionaries, each with:
        price_range (float)  # Absolute price difference
        bar_count (int)      # Bars in segment  
        start_index (int)    # Start bar index
        end_index (int)      # End bar index
    """
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    return f"Total Bars: {total_bars}"
```

### 3. AB Trendline - Same as Zigzag
```python
# Uses EXACT SAME signature as zigzag
def ab_trendline_calc(segments_data: list) -> str:
    return zigzag_calc(segments_data)  # Same data structure
```

## Adding to Chart
```python
chart.add_trendline_calculation("Label", trendline_simple)
chart.add_zigzag_calculation("Label", zigzag_calc)
chart.add_ab_trendline_calculation("Label", ab_trendline_calc)
```

## Common Calculations

### Fibonacci Levels (Trendline)
```python
def fib_levels(price_range: float, bar_count: int) -> str:
    levels = {
        '23.6%': price_range * 0.236,
        '38.2%': price_range * 0.382,
        '50.0%': price_range * 0.500,
        '61.8%': price_range * 0.618,
        '78.6%': price_range * 0.786
    }
    return ", ".join([f"{k}:{v:.1f}" for k, v in levels.items()])
```

### Wave Ratios (Zigzag/AB)
```python
def wave_ratios(segments_data: list) -> str:
    if len(segments_data) < 2:
        return "Need 2+ waves"
    
    ratios = []
    for i in range(len(segments_data) - 1):
        wave1 = segments_data[i]
        wave2 = segments_data[i + 1]
        if wave1['price_range'] > 0:
            ratio = wave2['price_range'] / wave1['price_range']
            ratios.append(f"Wave{i+2}/{i+1}: {ratio:.2f}")
    
    return ", ".join(ratios)
```

### Momentum per Bar
```python
def momentum(segments_data: list) -> str:
    results = []
    wave_labels = ['A', 'B', 'C', 'D']
    
    for i, seg in enumerate(segments_data):
        if seg['bar_count'] > 0:
            mom = seg['price_range'] / seg['bar_count']
            label = wave_labels[i] if i < 4 else f"W{i+1}"
            direction = "↑" if seg['end_index'] > seg['start_index'] else "↓"
            results.append(f"{label}: {direction}{abs(mom):.2f}/bar")
    
    return ", ".join(results)
```

### Time Analysis (Trendline)
```python
def time_analysis(price_range, bar_count, start_index, end_index):
    duration = abs(end_index - start_index)
    speed = price_range / duration if duration > 0 else 0
    return f"Duration: {duration} bars, Speed: {speed:.2f}/bar"
```

## Debugging Functions

### Print Raw Data
```python
def debug_data(data) -> str:
    print(f"\n=== DEBUG ===")
    print(f"Type: {type(data)}")
    
    if isinstance(data, list):
        print(f"List length: {len(data)}")
        for i, item in enumerate(data):
            if isinstance(item, dict):
                print(f"Item {i}: {item}")
            else:
                print(f"Item {i}: {item}")
    else:
        print(f"Value: {data}")
    
    return "Debug complete"
```

### Error-Safe Calculation
```python
def safe_calc(segments_data: list) -> str:
    try:
        total = sum(seg['price_range'] for seg in segments_data)
        return f"Total: {total:.2f}"
    except Exception as e:
        print(f"Error: {e}")
        return "Calculation error"
```

## Data Structure Quick Look

### Trendline (2 params)
```
price_range: 150.50  # float, always positive
bar_count:   10      # int
```

### Trendline (4 params)
```
price_range:  150.50  # float
bar_count:    10      # int  
start_index:  100     # int (bar index)
end_index:    110     # int (bar index)
```

### Zigzag/AB Trendline
```
segments_data = [
    {  # Wave A
        'price_range': 150.50,
        'bar_count': 10,
        'start_index': 100,
        'end_index': 110
    },
    {  # Wave B
        'price_range': 75.25,
        'bar_count': 5,
        'start_index': 110,
        'end_index': 115
    },
    {  # Wave C
        'price_range': 225.75,
        'bar_count': 15,
        'start_index': 115,
        'end_index': 130
    }
]
```

## Best Practices

1. **Always check bar_count > 0** before division
2. **Format numbers**: Use `:.2f` for prices, `:.0f` for counts
3. **Keep it simple**: Calculations run on every hover
4. **Use descriptive labels**: "Price/Bar" not "calc1"
5. **Test edge cases**: Empty segments, zero bars, single waves

## Common Errors & Fixes

| Error | Likely Cause | Fix |
|-------|-------------|-----|
| "Error!" in display | Exception in function | Add try-catch block |
| Function not called | Wrong signature | Check parameter count |
| Wrong calculations | Misunderstanding data | Use debug function |
| Division by zero | bar_count = 0 | Add `if bar_count > 0` |

## Example Complete Script
```python
from base_chart import BaseChart

# Define calculations
def slope_calc(price_range, bar_count):
    return f"{price_range/bar_count:.2f}/bar" if bar_count > 0 else "N/A"

def wave_stats(segments_data):
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    avg_bars = total_bars / len(segments_data) if segments_data else 0
    return f"Avg: {avg_bars:.1f} bars/wave"

# Create and configure chart
chart = BaseChart(title="Analysis", max_rows=10000, initial_tf="1h")
chart.add_trendline_calculation("Slope", slope_calc)
chart.add_zigzag_calculation("Wave Stats", wave_stats)

# Show chart
chart.show()
```

## Quick Tips

- **Trendline**: Single segment, 2 or 4 params
- **Zigzag**: Multiple segments (A,B,C,D), list of dicts
- **AB Trendline**: Same as zigzag
- **price_range**: Always positive (absolute value)
- **bar_count**: Integer number of bars
- **start/end_index**: Logical bar indices (not timestamps)
- **Hover triggers**: Calculations run on mouse hover

## Need Help?
1. Use debug function to see raw data
2. Check function signature matches drawing type
3. Verify calculations handle edge cases
4. Test with simple drawings first