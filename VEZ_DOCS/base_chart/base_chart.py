"""
BaseChart with view preservation like debug.py.
Handles chart setup, timeframe switching with crosshair/view preservation.
"""
import pandas as pd
from lightweight_charts import Chart


class BaseChart:
    """
    Base chart class with view preservation when switching timeframes.
    Similar to debug.py but encapsulated in a class.
    """
    
    def __init__(self, title="Chart", max_rows=10000, initial_tf="1h"):
        """
        Initialize the chart with view preservation.
        
        Args:
            title: Chart title
            max_rows: Maximum number of rows to load per timeframe
            initial_tf: Initial timeframe to display
        """
        self.max_rows = max_rows
        self.initial_tf = initial_tf
        self.timeframes = {}
        
        # Initialize chart
        self.chart = Chart(
            toolbox=True,
            inner_width=1.0,
            inner_height=1.0,
            series_type="bar",
            title=title
        )
        
        # Setup chart styling
        self._setup_chart_style()
        
        # Load timeframes
        self._load_timeframes()
        
        # Setup crosshair tracking
        self._setup_crosshair_tracking()
        
        # Setup hotkeys
        self._setup_hotkeys()
        
        # Set initial timeframe
        self.set_timeframe(initial_tf, preserve_view=False)
        
        print(f"BaseChart initialized with {initial_tf} timeframe")
    
    def _setup_chart_style(self):
        """Setup chart visual styling."""
        self.chart.bar_style(
            up_color="rgba(0, 150, 0, 0.8)",
            down_color="rgba(150, 0, 0, 0.8)",
            open_visible=True,
            thin_bars=False
        )
        
        self.chart.legend(visible=True)
        self.chart.grid(vert_enabled=False, horz_enabled=False)
        self.chart.price_line(label_visible=False, line_visible=False)
        
        self.chart.layout(
            background_color="#ffffff",
            text_color="#000000"
        )
    
    def _load_timeframes(self):
        """Load all timeframe data."""
        for tf in ["1m", "5m", "15m", "1h"]:
            try:
                # Try from current directory
                df = pd.read_csv(f"Tests/BTC/{tf}.csv").tail(self.max_rows)
                print(f"Loaded {tf} data from: Tests/BTC/{tf}.csv")
            except FileNotFoundError:
                # Try from parent directory
                df = pd.read_csv(f"../Tests/BTC/{tf}.csv").tail(self.max_rows)
                print(f"Loaded {tf} data from: ../Tests/BTC/{tf}.csv")
            
            df = df.rename(columns={"timestamp": "time"})
            df["time"] = pd.to_datetime(df["time"])
            df = df.sort_values("time")
            self.timeframes[tf] = df
            
            if self.max_rows > 0:
                print(f"  Loaded last {min(self.max_rows, len(df))} rows")
            else:
                print(f"  Loaded all {len(df)} rows")
    
    def _setup_crosshair_tracking(self):
        """Setup crosshair movement tracking."""
        def on_crosshair_move(chart, time, price):
            """Callback for crosshair movement."""
            self.chart._last_crosshair_time = time
            self.chart._last_crosshair_price = price
        
        # Subscribe to crosshair movement
        self.chart.events.crosshair_move += on_crosshair_move
        
        # Initialize crosshair tracking
        self.chart._last_crosshair_time = None
        self.chart._last_crosshair_price = None
    
    def _setup_hotkeys(self):
        """Setup hotkeys for timeframe switching with view preservation."""
        # Timeframe switching with view preservation
        self.chart.hotkey(None, "1", lambda *_: self.set_timeframe("1m", preserve_view=True))
        self.chart.hotkey(None, "2", lambda *_: self.set_timeframe("5m", preserve_view=True))
        self.chart.hotkey(None, "3", lambda *_: self.set_timeframe("15m", preserve_view=True))
        self.chart.hotkey(None, "4", lambda *_: self.set_timeframe("1h", preserve_view=True))
        
        # Drawing shortcuts
        self._setup_drawing_shortcuts()
        
        # Help hotkey
        self.chart.hotkey(None, "?", lambda *_: self.print_help())
    
    def _setup_drawing_shortcuts(self):
        """Setup drawing creation shortcuts like debug.py."""
        # Horizontal line shortcut (h)
        self.chart.hotkey(None, 'h', lambda *_: self.create_horizontal_at_crosshair())
        # Vertical line shortcut (v)
        self.chart.hotkey(None, 'v', lambda *_: self.create_vertical_at_crosshair())
        # Ray line shortcut (r)
        self.chart.hotkey(None, 'r', lambda *_: self.create_ray_at_crosshair())
        # Clear drawings shortcut (c)
        self.chart.hotkey(None, 'c', lambda *_: self.clear_all_drawings())
        # List drawings shortcut (l)
        self.chart.hotkey(None, 'l', lambda *_: self.list_drawings_info())
        
        print("Drawing shortcuts enabled:")
        print("  h - Horizontal line at crosshair price")
        print("  v - Vertical line at crosshair time")
        print("  r - Ray line at crosshair position")
        print("  c - Clear all drawings")
        print("  l - List all drawings")
        
        # Add test drawing hotkey (F2) to avoid toolbox conflict
        self.chart.hotkey(None, "F2", lambda *_: self.create_test_drawings())

    def get_view_info(self):
        """
        Get information about the current view: center time and visible bar count.
        Returns (center_time, visible_bars_count).
        """
        try:
            script = f'''
            (function() {{
                const range = {self.chart.id}.chart.timeScale().getVisibleLogicalRange();
                if (!range) return null;

                const centerIndex = (range.from + range.to) / 2;
                const visibleBars = Math.abs(range.to - range.from);

                let centerData = null;
                const floorIndex = Math.floor(centerIndex);

                centerData = {self.chart.id}.series.dataByIndex(floorIndex);

                if (!centerData || !centerData.time) {{
                    for (let offset = 1; offset <= 10; offset++) {{
                        centerData = {self.chart.id}.series.dataByIndex(Math.max(0, floorIndex - offset));
                        if (centerData && centerData.time) break;

                        centerData = {self.chart.id}.series.dataByIndex(floorIndex + offset);
                        if (centerData && centerData.time) break;
                    }}
                }}

                if (centerData && centerData.time) {{
                    return {{
                        time: centerData.time,
                        visibleBars: visibleBars
                    }};
                }}
                return null;
            }})()
            '''
            result = self.chart.win.run_script_and_get(script)

            if result and result != 'null':
                if isinstance(result, str):
                    import json
                    data = json.loads(result)
                else:
                    data = result

                if data and 'time' in data:
                    time_val = data['time']
                    visible_bars = data.get('visibleBars')

                    if isinstance(time_val, (int, float)):
                        if time_val < 10000000000:
                            time_val *= 1000
                        center_time = pd.to_datetime(time_val, unit='ms')
                    else:
                        center_time = pd.to_datetime(time_val)

                    return center_time, visible_bars
        except Exception as e:
            print(f"Error getting view info: {e}")
            return None, None
    
    def is_within_range(self, target_time, df):
        """
        Check if target_time is within the range of the dataframe.
        """
        if target_time is None:
            return False

        if isinstance(target_time, (int, float)):
            target_time = pd.to_datetime(target_time, unit='s')

        min_time = df["time"].min()
        max_time = df["time"].max()

        return min_time <= target_time <= max_time
    
    def set_timeframe(self, tf_key, preserve_view=True):
        """
        Switch to a new timeframe with optional view preservation.
        
        Args:
            tf_key: Timeframe key ("1m", "5m", "15m", "1h")
            preserve_view: Whether to preserve the current view
        """
        if tf_key not in self.timeframes:
            print(f"Unknown timeframe: {tf_key}")
            return
        
        if not preserve_view:
            # Simple switch without view preservation
            df = self.timeframes[tf_key]
            self.chart.set(df, keep_drawings=True)
            print(f"Switched to {tf_key} (no view preservation)")
            return
        
        # Get current view info
        center_time, visible_bars = self.get_view_info()
        
        # Get crosshair position
        crosshair_time, crosshair_price = self.chart.get_crosshair_position()
        
        # Get new timeframe data
        df = self.timeframes[tf_key]
        
        # Set new data
        self.chart.set(df, keep_drawings=True)
        
        # Try to preserve crosshair position first
        if crosshair_time is not None and crosshair_price is not None:
            if not self.is_within_range(crosshair_time, df):
                print(f"Crosshair position out of range for {tf_key} data")
            else:
                try:
                    new_times = df["time"]
                    target_idx = (new_times - pd.to_datetime(crosshair_time, unit='s')).abs().argmin()
                    target_time = new_times.iloc[target_idx]

                    self.chart.set_crosshair_position(target_time, crosshair_price)

                    if visible_bars is not None and visible_bars > 0:
                        bars_to_show = int(visible_bars)
                    else:
                        bars_to_show = 144

                    half_bars = bars_to_show // 2
                    start_idx = max(0, target_idx - half_bars)
                    end_idx = min(len(df) - 1, target_idx + half_bars)

                    if end_idx - start_idx + 1 < bars_to_show:
                        if start_idx == 0:
                            end_idx = min(len(df) - 1, bars_to_show - 1)
                        elif end_idx == len(df) - 1:
                            start_idx = max(0, len(df) - bars_to_show)

                    start_time = new_times.iloc[start_idx]
                    end_time = new_times.iloc[end_idx]

                    if start_time < end_time:
                        self.chart.set_visible_range(start_time, end_time)
                        print(f"Switched to {tf_key}, showing {bars_to_show} bars with crosshair at {target_time}")
                        return
                except Exception as e:
                    print(f"Error preserving crosshair position: {e}")
        
        # Fall back to center time preservation
        if center_time is not None and pd.notna(center_time):
            if not self.is_within_range(center_time, df):
                print(f"Center time out of range for {tf_key} data, fitting to content")
                self.chart.fit()
                print(f"Switched to {tf_key}, fit to content")
                return

            new_times = df["time"]
            target_idx = (new_times - center_time).abs().argmin()

            if visible_bars is not None and visible_bars > 0:
                bars_to_show = int(visible_bars)
            else:
                bars_to_show = 144

            half_bars = bars_to_show // 2
            start_idx = max(0, target_idx - half_bars)
            end_idx = min(len(df) - 1, target_idx + half_bars)

            if end_idx - start_idx + 1 < bars_to_show:
                if start_idx == 0:
                    end_idx = min(len(df) - 1, bars_to_show - 1)
                elif end_idx == len(df) - 1:
                    start_idx = max(0, len(df) - bars_to_show)

            start_time = new_times.iloc[start_idx]
            end_time = new_times.iloc[end_idx]

            if start_time < end_time:
                try:
                    self.chart.set_visible_range(start_time, end_time)
                    print(f"Switched to {tf_key}, showing {bars_to_show} bars centered on {center_time}")
                    return
                except Exception as e:
                    print(f"Error setting visible range: {e}")
        
        # Final fallback: fit to content
        self.chart.fit()
        print(f"Switched to {tf_key}, fit to content")
    
    def add_trendline_calculation(self, label, func):
        """Add trendline calculation to toolbox."""
        self.chart.toolbox.add_trendline_calculation(label, func)
    
    def add_zigzag_calculation(self, label, func):
        """Add zigzag calculation to toolbox."""
        self.chart.toolbox.add_zigzag_calculation(label, func)
    
    def add_ab_trendline_calculation(self, label, func):
        """Add AB trendline calculation to toolbox."""
        self.chart.toolbox.add_ab_trendline_calculation(label, func)
    
    # Drawing methods like debug.py
    def create_horizontal_at_crosshair(self):
        """Create horizontal line at current crosshair price."""
        crosshair_time, crosshair_price = self.chart.get_crosshair_position()
        if crosshair_price is not None:
            line = self.chart.horizontal_line(
                price=crosshair_price,
                color='rgb(122, 146, 202)',
                text=f'H: {crosshair_price:.2f}'
            )
            print(f"Created horizontal line at price: {crosshair_price}")
            return line
        else:
            print("No crosshair position available. Move crosshair first.")
            return None
    
    def create_vertical_at_crosshair(self):
        """Create vertical line at current crosshair time."""
        crosshair_time, crosshair_price = self.chart.get_crosshair_position()
        if crosshair_time is not None:
            # Convert timestamp to datetime if needed
            if isinstance(crosshair_time, (int, float)):
                crosshair_time = pd.to_datetime(crosshair_time, unit='s')

            line = self.chart.vertical_line(
                time=crosshair_time,
                color='#1E80F0',
                text='V'
            )
            print(f"Created vertical line at time: {crosshair_time}")
            return line
        else:
            print("No crosshair position available. Move crosshair first.")
            return None
    
    def create_ray_at_crosshair(self):
        """Create ray line starting at current crosshair position."""
        crosshair_time, crosshair_price = self.chart.get_crosshair_position()
        if crosshair_time is not None and crosshair_price is not None:
            # Convert timestamp to datetime if needed
            if isinstance(crosshair_time, (int, float)):
                crosshair_time = pd.to_datetime(crosshair_time, unit='s')

            line = self.chart.ray_line(
                start_time=crosshair_time,
                value=crosshair_price,
                color='#1E80F0',
                text='R'
            )
            print(f"Created ray line at position: time={crosshair_time}, price={crosshair_price}")
            return line
        else:
            print("No crosshair position available. Move crosshair first.")
            return None
    
    def clear_all_drawings(self):
        """Clear all drawings from the chart."""
        print("Clearing all drawings...")
        self.chart.clear_drawings()
        print("All drawings cleared.")
    
    def list_drawings_info(self):
        """List information about all tracked drawings."""
        print("\n" + "="*50)
        print("TRACKED DRAWINGS INFORMATION")
        print("="*50)

        # Use the internal method to list drawings
        if hasattr(self.chart, '_list_drawings_info'):
            self.chart._list_drawings_info()
        else:
            print("Drawing info method not available")

        print("="*50)
    
    def print_help(self):
        """Print help message."""
        print("\n" + "="*60)
        print("CHART HOTKEYS")
        print("="*60)
        print("1-4 - Switch timeframes (with view preservation)")
        print("h   - Create horizontal line at crosshair price")
        print("v   - Create vertical line at crosshair time")
        print("r   - Create ray line at crosshair position")
        print("c   - Clear all drawings")
        print("l   - List all drawings")
        print("F2  - Create test drawings")
        print("?   - This help message")
        print("\nVIEW PRESERVATION:")
        print("• When switching timeframes, the chart will try to:")
        print("  1. Keep crosshair at same position")
        print("  2. Keep same zoom level (number of visible bars)")
        print("  3. Center on previous view if crosshair not available")
        print("\nHOW TO USE:")
        print("1. Move crosshair to desired position")
        print("2. Press h, v, or r to create drawing")
        print("3. Use 1-4 to switch timeframes (preserves view)")
        print("4. Use c to clear or l to list drawings")
        print("="*60 + "\n")
    
    def create_test_drawings(self):
        """Create test drawings for demonstration like debug.py."""
        print("\nCreating test drawings...")

        # Create a few sample drawings
        hline = self.chart.horizontal_line(
            price=self.timeframes["1h"]['close'].mean(),
            color="#FF0000",
            width=2,
            style="solid",
            text="Test H Line"
        )

        # Get middle time for vertical line
        mid_idx = len(self.timeframes["1h"]) // 2
        mid_time = self.timeframes["1h"].iloc[mid_idx]['time']

        vline = self.chart.vertical_line(
            time=mid_time,
            color="#00FF00",
            width=2,
            style="dashed",
            text="Test V Line"
        )

        print(f"Created 2 test drawings")
        print("Use 'c' to clear or 'l' to list drawings")
    
    def show(self):
        """Display the chart."""
        self.print_help()
        print("Chart loading...")
        self.chart.show(block=True)