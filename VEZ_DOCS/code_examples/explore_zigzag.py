"""
Test script to explore zigzag data schema and understand how to access raw drawing objects.
"""
from base_chart import BaseChart
import json

def price_per_bar(price_range, bar_count):
    if bar_count == 0:
        return "N/A (0 bars)"
    return f"{price_range / bar_count:.2f}"

def calculate_zigzag_stat(segments_data):
    """Example zigzag calculation function that also prints raw data."""
    print("\n" + "="*60)
    print("INSIDE calculate_zigzag_stat FUNCTION:")
    print("="*60)
    print(f"Received segments_data type: {type(segments_data)}")
    print(f"Number of segments: {len(segments_data)}")
    
    for i, segment in enumerate(segments_data):
        print(f"\nSegment {i+1}:")
        print(f"  Type: {type(segment)}")
        print(f"  Keys: {segment.keys()}")
        print(f"  Price range: {segment['price_range']}")
        print(f"  Bar count: {segment['bar_count']}")
        print(f"  Start index: {segment['start_index']}")
        print(f"  End index: {segment['end_index']}")
    
    total_bars = sum(seg['bar_count'] for seg in segments_data)
    print(f"\nTotal Bars: {total_bars}")
    print("="*60 + "\n")
    
    return f"Total Bars: {total_bars}"

def calculate_custom_stat(price_range: float, bar_count: int, start_index: int, end_index: int) -> str:
    return f"Range: {price_range:.2f}, Bars: {bar_count}"

def explore_drawings(chart):
    """Explore the drawings stored in the chart."""
    print("\n" + "="*60)
    print("EXPLORING DRAWINGS:")
    print("="*60)
    
    # Try to access drawings through the chart
    if hasattr(chart.chart, 'list_drawings'):
        drawings = chart.chart.list_drawings()
        print(f"Number of drawings: {len(drawings)}")
        
        for i, drawing in enumerate(drawings):
            print(f"\nDrawing {i+1}:")
            print(f"  Type: {type(drawing).__name__}")
            print(f"  ID: {drawing.id if hasattr(drawing, 'id') else 'No id'}")
            
            # Try to access points if available
            if hasattr(drawing, 'points'):
                print(f"  Points: {drawing.points}")
            elif hasattr(drawing, '_points'):
                print(f"  _Points: {drawing._points}")
            
            # Try to get more attributes
            attrs = [attr for attr in dir(drawing) if not attr.startswith('_')]
            print(f"  Public attributes: {attrs[:10]}...")  # Show first 10
            
    else:
        print("No list_drawings method found on chart")
        
        # Try alternative access
        if hasattr(chart.chart, '_drawings'):
            drawings = chart.chart._drawings
            print(f"Found _drawings attribute with {len(drawings)} drawings")
            for i, drawing in enumerate(drawings):
                print(f"  Drawing {i+1}: {type(drawing).__name__}")

def print_raw_zigzag_data(data_str):
    """Print raw zigzag data as received from JavaScript."""
    print("\n" + "="*60)
    print("RAW ZIGZAG DATA FROM JS:")
    print("="*60)
    print(f"Raw data string: {data_str}")
    
    # Parse the data string
    segments_str = data_str.split('~')
    print(f"Number of segments (split by '~'): {len(segments_str)}")
    
    for i, seg_str in enumerate(segments_str):
        print(f"\nSegment {i+1} raw string: {seg_str}")
        parts = seg_str.split('---')
        print(f"  Parts (split by '---'): {parts}")
        print(f"  Number of parts: {len(parts)}")
        
        if len(parts) == 4:
            try:
                price_range = float(parts[0])
                bar_count = int(parts[1])
                start_index = int(parts[2])
                end_index = int(parts[3])
                print(f"  Parsed: price_range={price_range}, bar_count={bar_count}, start_index={start_index}, end_index={end_index}")
            except ValueError as e:
                print(f"  Parse error: {e}")

def main():
    print("="*80)
    print("ZIGZAG DATA SCHEMA EXPLORATION")
    print("="*80)
    print("\nThis script will help understand the zigzag data schema.")
    print("Create a zigzag drawing (z key) and hover over it to see data flow.")
    print("\nPress 'l' in the chart window to list all drawings.")
    print("="*80)

    # Create chart
    chart = BaseChart(
        title="Zigzag Data Exploration",
        max_rows=10000,
        initial_tf="1h"
    )

    # Add toolbox calculations
    chart.add_trendline_calculation("Price/Bar", price_per_bar)
    chart.add_zigzag_calculation("Total Bars", calculate_zigzag_stat)
    chart.add_ab_trendline_calculation("Custom Stat", calculate_custom_stat)

    # Add a custom handler to intercept raw data
    original_handler = chart.chart.toolbox._handle_calculate_zigzag_custom_stats
    
    def intercept_zigzag_data(data_str):
        print_raw_zigzag_data(data_str)
        # Call the original handler and return its result
        return original_handler(data_str)
    
    # Store the original handler
    chart.chart.toolbox._original_zigzag_handler = original_handler
    # Replace the handler
    chart.chart.toolbox._handle_calculate_zigzag_custom_stats = intercept_zigzag_data

    # Show help for exploring drawings
    print("\n" + "="*80)
    print("EXPLORATION INSTRUCTIONS:")
    print("="*80)
    print("1. The chart will open shortly.")
    print("2. Press 'z' to start drawing a zigzag (ABC trendline).")
    print("3. Click to place points A, B, C (and optionally D).")
    print("4. Double-click near the last point to finish.")
    print("5. Hover over the zigzag to see data in console.")
    print("6. Press 'l' in chart window to list all drawings.")
    print("7. Close chart window to continue exploration.")
    print("="*80 + "\n")

    # Show the chart
    chart.show()

    # After chart is closed, explore drawings
    explore_drawings(chart)

    print("\n" + "="*80)
    print("EXPLORATION COMPLETE")
    print("="*80)

if __name__ == "__main__":
    main()