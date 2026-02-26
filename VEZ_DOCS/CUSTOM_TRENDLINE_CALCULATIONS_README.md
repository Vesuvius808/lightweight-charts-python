# Custom Trendline Calculations Guide

This guide explains how to create custom calculations for trendlines, zigzag lines, and AB trendlines in the Vez Charts system.

## Table of Contents
1. [Overview](#overview)
2. [Trendline Calculations](#trendline-calculations)
3. [Zigzag (ABC Trendline) Calculations](#zigzag-abc-trendline-calculations)
4. [AB Trendline Calculations](#ab-trendline-calculations)
5. [Practical Examples](#practical-examples)
6. [Debugging Tips](#debugging-tips)
7. [API Reference](#api-reference)

## Overview

The charting system allows you to add custom calculations that appear in hover tooltips when users interact with drawings. There are three types of drawings that support custom calculations:

1. **Trendlines** - Single line segments
2. **Zigzag Lines** - Multi-segment ABC patterns (also called ABC trendlines)
3. **AB Trendlines** - Similar to zigzag but with different drawing behavior

Each type receives different data structures, which are explained in detail below.

## Trendline Calculations

### Data Structure
Trendline calculations receive data about a single line segment. Your function can use one of two signatures:

**Option 1: Basic (2 parameters)**
```python
def trendline_calc(price_range: float, bar_count: int) -> str:
    """
    price_range: Absolute price difference between start and end points (always positive)
    bar_count: Number of bars between start and end points
    Returns: String to display in hover tooltip
    """
    if bar_count > 0:
        return f"Price/Bar: {price_range/bar_count:.2f}"
    return "N/A"
```

**Option 2: Extended (4 parameters)**
```python
def trendline_calc_extended(price_range: float, bar_count: int, 
                           start_index: int, end_index: int) -> str:
    """
    price_range: Absolute price difference between start and end points
    bar_count: Number of bars between points
    start_index: Logical index of start bar
    end_index: Logical index of end bar
    Returns: String to display
    """
    slope = price_range / bar_count if bar_count > 0 else 0
    direction = "Up" if end_index > start_index else "Down"
    return f"Slope: {slope:.2f}, Direction: {direction}"
```

### Adding to Chart
```python
# Basic 2-parameter function
chart.add_trendline_calculation("Price/Bar", trendline_calc)

# Extended 4-parameter function  
chart.add_trendline_calculation("Slope & Direction", trendline_calc_extended)
```

## Zigzag (ABC Trendline) Calculations

### Data Structure
Zigzag calculations receive a **list of segments**, where each segment represents one wave (A, B, C, or optionally D).

```python
def zigzag_calc(segments_data: list) -> str:
    """
    segments_data: List of segment dictionaries, each containing:
        - price_range (float): Absolute price difference
        - bar_count (int): Number of bars in segment
        - start_index (int): Logical index of start bar
        - end_index (int): Logical index of end bar
    
    Returns: String to display in hover tooltip
    """
    # Example: Calculate total statistics
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    total_range = sum(seg['price_range'] for seg in segments_data)
    
    return f"Total Bars: {total_bars}, Total Range: {total_range:.2f}"
```

### Segment Information
- **Segment 0**: Wave A (first movement)
- **Segment 1**: Wave B (correction)
- **Segment 2**: Wave C (final movement)
- **Segment 3**: Wave D (optional extension)

### Adding to Chart
```python
chart.add_zigzag_calculation("Wave Analysis", zigzag_calc)
```

## AB Trendline Calculations

### Data Structure
AB Trendline calculations use the **exact same data structure** as zigzag calculations:

```python
def ab_trendline_calc(segments_data: list) -> str:
    """
    Same signature as zigzag calculations.
    segments_data: List of segment dictionaries
    """
    # Your calculations here
    return "AB Trendline Result"
```

### Adding to Chart
```python
chart.add_ab_trendline_calculation("AB Analysis", ab_trendline_calc)
```

## Practical Examples

### Example 1: Fibonacci Retracement Calculator
```python
def fibonacci_levels(price_range: float, bar_count: int) -> str:
    """Calculate Fibonacci retracement levels for a trendline."""
    levels = {
        '23.6%': price_range * 0.236,
        '38.2%': price_range * 0.382,
        '50.0%': price_range * 0.500,
        '61.8%': price_range * 0.618,
        '78.6%': price_range * 0.786
    }
    return ", ".join([f"{k}:{v:.1f}" for k, v in levels.items()])

chart.add_trendline_calculation("Fib Levels", fibonacci_levels)
```

### Example 2: Wave Ratio Calculator (Zigzag)
```python
def wave_ratios(segments_data: list) -> str:
    """Calculate ratios between zigzag waves."""
    if len(segments_data) < 2:
        return "Need at least 2 waves"
    
    ratios = []
    wave_labels = ['A', 'B', 'C', 'D']
    
    for i in range(len(segments_data) - 1):
        wave1 = segments_data[i]
        wave2 = segments_data[i + 1]
        
        if wave1['price_range'] > 0:
            ratio = wave2['price_range'] / wave1['price_range']
            label1 = wave_labels[i] if i < len(wave_labels) else str(i+1)
            label2 = wave_labels[i+1] if i+1 < len(wave_labels) else str(i+2)
            ratios.append(f"{label2}/{label1}: {ratio:.2f}")
    
    return ", ".join(ratios) if ratios else "No ratios"

chart.add_zigzag_calculation("Wave Ratios", wave_ratios)
```

### Example 3: Momentum Calculator
```python
def calculate_momentum(segments_data: list) -> str:
    """Calculate price momentum per bar for each wave."""
    momentums = []
    wave_labels = ['A', 'B', 'C', 'D']
    
    for i, seg in enumerate(segments_data):
        if seg['bar_count'] > 0:
            momentum = seg['price_range'] / seg['bar_count']
            label = wave_labels[i] if i < len(wave_labels) else f"Wave{i+1}"
            
            # Determine direction based on logical indices
            if seg['end_index'] > seg['start_index']:
                direction = "↑"  # Up
            else:
                direction = "↓"  # Down
            
            momentums.append(f"{label}: {direction}{abs(momentum):.2f}/bar")
    
    return ", ".join(momentums) if momentums else "No momentum data"

# Can be used for both zigzag and AB trendlines
chart.add_zigzag_calculation("Momentum", calculate_momentum)
chart.add_ab_trendline_calculation("Momentum", calculate_momentum)
```

### Example 4: Time-Based Analysis
```python
def time_analysis(price_range: float, bar_count: int, 
                  start_index: int, end_index: int) -> str:
    """Analyze time characteristics of a trendline."""
    duration = abs(end_index - start_index)
    speed = price_range / duration if duration > 0 else 0
    
    return f"Duration: {duration} bars, Speed: {speed:.2f}/bar"

chart.add_trendline_calculation("Time Analysis", time_analysis)
```

## Debugging Tips

### 1. Print Raw Data
```python
def debug_zigzag_data(segments_data: list) -> str:
    """Debug function to print raw zigzag data."""
    print("\n=== ZIGZAG DEBUG ===")
    print(f"Number of segments: {len(segments_data)}")
    
    for i, segment in enumerate(segments_data):
        print(f"\nSegment {i+1}:")
        for key, value in segment.items():
            print(f"  {key}: {value}")
    
    # Always return something for display
    return f"Segments: {len(segments_data)}"

chart.add_zigzag_calculation("Debug", debug_zigzag_data)
```

### 2. Error Handling
```python
def safe_calculation(segments_data: list) -> str:
    """Calculation with error handling."""
    try:
        # Your calculations here
        total = sum(seg['price_range'] for seg in segments_data)
        return f"Total: {total:.2f}"
    except Exception as e:
        print(f"Calculation error: {e}")
        return "Error in calculation"
```

### 3. Check Data Types
```python
def type_checker(data) -> str:
    """Check what type of data you're receiving."""
    print(f"Data type: {type(data)}")
    
    if isinstance(data, list):
        print(f"List length: {len(data)}")
        if data and isinstance(data[0], dict):
            print(f"Dict keys: {data[0].keys()}")
    
    return "Type check complete"
```

## API Reference

### BaseChart Methods

```python
class BaseChart:
    # ... other methods ...
    
    def add_trendline_calculation(self, label: str, func: callable):
        """
        Add custom calculation for trendlines.
        
        Args:
            label: Display name in hover tooltip
            func: Function with 2 or 4 parameters:
                  - func(price_range, bar_count)
                  - func(price_range, bar_count, start_index, end_index)
        """
    
    def add_zigzag_calculation(self, label: str, func: callable):
        """
        Add custom calculation for zigzag (ABC trendlines).
        
        Args:
            label: Display name in hover tooltip
            func: Function that receives list of segment dictionaries
        """
    
    def add_ab_trendline_calculation(self, label: str, func: callable):
        """
        Add custom calculation for AB trendlines.
        
        Args:
            label: Display name in hover tooltip
            func: Function that receives list of segment dictionaries
                  (same signature as zigzag calculations)
        """
```

### Data Structure Reference

#### Trendline Data (2-parameter version)
```python
# Function receives:
price_range  # float: Absolute price difference (always positive)
bar_count    # int: Number of bars between points
```

#### Trendline Data (4-parameter version)
```python
# Function receives:
price_range  # float: Absolute price difference
bar_count    # int: Number of bars
start_index  # int: Logical index of start bar
end_index    # int: Logical index of end bar
```

#### Zigzag/AB Trendline Data
```python
# Function receives list of:
[
    {
        'price_range': float,    # Absolute price difference for segment
        'bar_count': int,        # Bars in segment
        'start_index': int,      # Start bar index
        'end_index': int         # End bar index
    },
    # ... more segments for waves B, C, D
]
```

## Best Practices

1. **Always handle division by zero** when calculating ratios or averages
2. **Use descriptive labels** that make sense in the hover tooltip context
3. **Keep calculations efficient** - they run on every hover event
4. **Format numbers appropriately** - use `:.2f` for prices, `:.0f` for counts
5. **Test with different drawing scenarios** - try different wave counts and directions

## Common Use Cases

### Technical Analysis
- Fibonacci retracements and extensions
- Wave relationships (Elliott Wave)
- Support/resistance levels
- Trend strength indicators

### Risk Management
- Risk-reward ratios
- Position sizing calculations
- Stop-loss distances

### Statistical Analysis
- Average true range (ATR) based calculations
- Volatility measurements
- Correlation with other indicators

## Troubleshooting

### Problem: Function not being called
**Solution**: Check that you're using the correct function signature for the drawing type.

### Problem: Getting "Error!" in display
**Solution**: Add try-catch blocks and print error messages to console for debugging.

### Problem: Calculations seem incorrect
**Solution**: Use debug functions to print raw data and verify what you're receiving.

### Problem: Performance issues
**Solution**: Optimize calculations, avoid heavy computations in hover handlers.

---

## Quick Start Template

```python
from base_chart import BaseChart

# 1. Create your calculation functions
def simple_trendline(price_range, bar_count):
    return f"Slope: {price_range/bar_count:.2f}" if bar_count > 0 else "N/A"

def zigzag_analysis(segments_data):
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    return f"Total Bars: {total_bars}"

# 2. Create chart
chart = BaseChart(title="My Chart", max_rows=10000, initial_tf="1h")

# 3. Add calculations
chart.add_trendline_calculation("Slope", simple_trendline)
chart.add_zigzag_calculation("Bars Count", zigzag_analysis)

# 4. Show chart
chart.show()
```

This guide should help you create powerful custom calculations for all types of trendline drawings in the Vez Charts system.