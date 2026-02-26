"""
Simple test to understand zigzag data schema and access raw drawing objects.
"""
from base_chart import BaseChart
import json

def print_zigzag_data(segments_data):
    """Print zigzag data in a clear format."""
    print("\n" + "="*60)
    print("ZIGZAG DATA SCHEMA:")
    print("="*60)
    print(f"Number of segments: {len(segments_data)}")
    print(f"Type of segments_data: {type(segments_data)}")
    
    for i, segment in enumerate(segments_data):
        print(f"\nSegment {i+1} (Wave {'ABC'[i] if i < 3 else 'D'}):")
        print(f"  Type: {type(segment)}")
        print(f"  Keys: {list(segment.keys())}")
        print(f"  Price range: {segment['price_range']:.2f}")
        print(f"  Bar count: {segment['bar_count']}")
        print(f"  Start index: {segment['start_index']}")
        print(f"  End index: {segment['end_index']}")
        
        # Calculate additional metrics
        price_per_bar = segment['price_range'] / segment['bar_count'] if segment['bar_count'] > 0 else 0
        print(f"  Price per bar: {price_per_bar:.2f}")
        
        # Calculate direction
        direction = "Up" if segment['end_index'] > segment['start_index'] else "Down"
        print(f"  Direction: {direction}")
    
    # Calculate overall metrics
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    total_price_range = sum(abs(seg['price_range']) for seg in segments_data)
    avg_price_per_bar = total_price_range / total_bars if total_bars > 0 else 0
    
    print(f"\nOVERALL STATISTICS:")
    print(f"  Total bars: {total_bars}")
    print(f"  Total price range: {total_price_range:.2f}")
    print(f"  Average price per bar: {avg_price_per_bar:.2f}")
    print("="*60)
    
    return f"Total Bars: {total_bars}"

def explore_drawing_objects(chart):
    """Explore the drawing objects stored in the chart."""
    print("\n" + "="*60)
    print("EXPLORING DRAWING OBJECTS:")
    print("="*60)
    
    # Method 1: Use list_drawings() if available
    if hasattr(chart.chart, 'list_drawings'):
        drawings = chart.chart.list_drawings()
        print(f"Found {len(drawings)} drawings via list_drawings()")
        
        for i, drawing in enumerate(drawings):
            print(f"\nDrawing {i+1}:")
            print(f"  Type: {type(drawing).__name__}")
            print(f"  ID: {getattr(drawing, 'id', 'No id')}")
            
            # Check for zigzag-specific attributes
            if hasattr(drawing, '_type'):
                print(f"  Drawing type: {drawing._type}")
            
            # Try to access points
            if hasattr(drawing, 'points'):
                points = drawing.points
                print(f"  Points attribute found: {len(points) if points else 0} points")
                if points:
                    for j, point in enumerate(points):
                        if point:
                            print(f"    Point {j}: time={getattr(point, 'time', 'N/A')}, "
                                  f"price={getattr(point, 'price', 'N/A')}, "
                                  f"logical={getattr(point, 'logical', 'N/A')}")
            
            # List all attributes (excluding private ones)
            attrs = [attr for attr in dir(drawing) if not attr.startswith('__')]
            print(f"  All attributes ({len(attrs)} total):")
            for attr in attrs[:15]:  # Show first 15
                try:
                    value = getattr(drawing, attr)
                    if not callable(value):
                        print(f"    {attr}: {type(value).__name__}")
                except:
                    print(f"    {attr}: <error accessing>")
    
    # Method 2: Direct access to _drawings
    elif hasattr(chart.chart, '_drawings'):
        drawings = chart.chart._drawings
        print(f"Found {len(drawings)} drawings via _drawings attribute")
        
        for i, drawing in enumerate(drawings):
            print(f"  Drawing {i+1}: {type(drawing).__name__} (id: {getattr(drawing, 'id', 'No id')})")
    
    else:
        print("No drawing storage found")
    
    print("="*60)

def create_test_zigzag_calculations():
    """Create example zigzag calculation functions."""
    
    def calculate_wave_ratios(segments_data):
        """Calculate ratios between waves (common in Elliott Wave analysis)."""
        if len(segments_data) < 2:
            return "Need at least 2 waves"
        
        ratios = []
        for i in range(len(segments_data) - 1):
            wave1 = segments_data[i]
            wave2 = segments_data[i + 1]
            
            # Calculate ratio of wave2 to wave1 (price range)
            if abs(wave1['price_range']) > 0:
                ratio = abs(wave2['price_range']) / abs(wave1['price_range'])
                ratios.append(f"Wave{i+2}/Wave{i+1}: {ratio:.2f}")
        
        return ", ".join(ratios) if ratios else "No ratios"
    
    def calculate_fibonacci_levels(segments_data):
        """Calculate Fibonacci retracement levels for waves."""
        if len(segments_data) < 1:
            return "No waves"
        
        # Use first wave for Fibonacci levels
        wave = segments_data[0]
        price_range = abs(wave['price_range'])
        
        levels = {
            '0.236': price_range * 0.236,
            '0.382': price_range * 0.382,
            '0.500': price_range * 0.500,
            '0.618': price_range * 0.618,
            '0.786': price_range * 0.786
        }
        
        return f"Fib levels: {', '.join([f'{k}:{v:.1f}' for k, v in levels.items()])}"
    
    def calculate_momentum(segments_data):
        """Calculate momentum (price change per bar)."""
        if not segments_data:
            return "No segments"
        
        momentums = []
        for i, seg in enumerate(segments_data):
            if seg['bar_count'] > 0:
                momentum = seg['price_range'] / seg['bar_count']
                direction = "↑" if momentum > 0 else "↓"
                momentums.append(f"Wave{'ABC'[i] if i < 3 else 'D'}: {direction}{abs(momentum):.2f}/bar")
        
        return ", ".join(momentums)
    
    return {
        "Wave Ratios": calculate_wave_ratios,
        "Fibonacci Levels": calculate_fibonacci_levels,
        "Momentum": calculate_momentum
    }

def main():
    print("="*80)
    print("SIMPLE ZIGZAG DATA SCHEMA TEST")
    print("="*80)
    print("\nThis test will help you understand:")
    print("1. The data schema of zigzag drawings")
    print("2. How to access drawing objects")
    print("3. How to create custom calculations")
    print("="*80)
    
    # Create chart
    chart = BaseChart(
        title="Zigzag Schema Test",
        max_rows=5000,
        initial_tf="15m"  # Use 15m for faster testing
    )
    
    # Add the main zigzag calculation (with detailed printing)
    chart.add_zigzag_calculation("Schema Info", print_zigzag_data)
    
    # Add example calculations
    example_calcs = create_test_zigzag_calculations()
    for label, func in example_calcs.items():
        chart.add_zigzag_calculation(label, func)
    
    # Add a simple trendline calculation for comparison
    def simple_trendline_calc(price_range, bar_count):
        return f"Slope: {price_range/bar_count:.2f}" if bar_count > 0 else "N/A"
    
    chart.add_trendline_calculation("Slope", simple_trendline_calc)
    
    print("\n" + "="*80)
    print("TEST INSTRUCTIONS:")
    print("="*80)
    print("1. Chart will open shortly")
    print("2. Press 'z' to draw a zigzag (ABC trendline)")
    print("3. Click to place points A, B, C (optionally D)")
    print("4. Double-click near last point to finish")
    print("5. Hover over zigzag to see data in console")
    print("6. Press 'l' in chart to list drawings")
    print("7. Close chart window when done")
    print("="*80 + "\n")
    
    # Show chart
    chart.show()
    
    # After chart closes, explore drawing objects
    explore_drawing_objects(chart)
    
    print("\n" + "="*80)
    print("DATA SCHEMA SUMMARY:")
    print("="*80)
    print("""
ZIGZAG DATA SCHEMA:
-------------------
When you create a zigzag drawing and hover over it, your calculation function
receives a list of segments. Each segment is a dictionary with:

{
    'price_range': float,    # Absolute price difference (always positive)
    'bar_count': int,        # Number of bars between points
    'start_index': int,      # Logical index of start point
    'end_index': int         # Logical index of end point
}

EXAMPLE USAGE:
--------------
def my_zigzag_calc(segments_data):
    # segments_data is a list of the above dictionaries
    # Example: Calculate total price movement
    total_movement = sum(seg['price_range'] for seg in segments_data)
    return f"Total: {total_movement:.2f}"

# Add to chart:
chart.add_zigzag_calculation("My Calc", my_zigzag_calc)

ACCESSING DRAWING OBJECTS:
--------------------------
After the chart closes, you can access drawings via:
1. chart.chart.list_drawings() - returns list of drawing objects
2. chart.chart._drawings - direct access to internal list

Each drawing object has:
- id: Unique identifier
- points: List of point objects (may contain time, price, logical)
- _type: Drawing type ("Zigzag" for zigzag drawings)
""")
    print("="*80)

if __name__ == "__main__":
    main()