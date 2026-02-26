import json
import inspect


class ToolBox:
    def __init__(self, chart):
        self.run_script = chart.run_script
        self.id = chart.id
        self._save_under = None
        self.drawings = {}
        self.trendline_custom_stat_calculators = []
        self.zigzag_custom_stat_calculators = []
        self.ab_trendline_custom_stat_calculators = []
        chart.win.handlers[f'save_drawings{self.id}'] = self._save_drawings
        chart.win.handlers[f'calculate_trendline_custom_stats_{self.id}'] = self._handle_calculate_trendline_custom_stats
        chart.win.handlers[f'calculate_zigzag_custom_stats_{self.id}'] = self._handle_calculate_zigzag_custom_stats
        chart.win.handlers[f'calculate_ab_trendline_custom_stats_{self.id}'] = self._handle_calculate_ab_trendline_custom_stats
        chart.win.handlers[f'log_{self.id}'] = self._handle_log
        self.run_script(f'{self.id}.createToolBox()')

    def _handle_log(self, msg: str):
        print(f"[JS]: {msg}")

    def save_drawings_under(self, widget: 'Widget'):
        """
        Drawings made on charts will be saved under the widget given. eg `chart.toolbox.save_drawings_under(chart.topbar['symbol'])`.
        """
        self._save_under = widget

    def add_trendline_calculation(self, label: str, calculator_function: callable):
        """
        Adds a custom calculation to be displayed in the TrendLine stats hover window.

        Args:
            label (str): The label for the calculated stat (e.g., "Volume Delta").
            calculator_function (callable): A Python function that takes two arguments:
                                            `price_range` (float) and `bar_count` (int),
                                            and returns a string or number to be displayed.
        """
        if not callable(calculator_function):
            raise ValueError("calculator_function must be callable.")
        self.trendline_custom_stat_calculators.append({'label': label, 'func': calculator_function})

    def _handle_calculate_trendline_custom_stats(self, data_str: str):
        try:
            parts = data_str.split('---')
            if len(parts) != 4:
                error_message = f"Expected 4 parts (priceRange, barCount, startIndex, endIndex) in data_str, got {len(parts)}. data_str: {data_str}"
                print(f"Error in _handle_calculate_trendline_custom_stats: {error_message}")
                # Properly escape for JS: Create JSON string then escape that string for JS single quotes
                error_payload = json.dumps([{"label": "Data Error", "value": "Python: Invalid data format"}])
                escaped_payload = error_payload.replace('\\', '\\\\').replace("'", "\\'")
                self.run_script(f"{self.id}.toolBox.receiveTrendlineCustomStats('{escaped_payload}')")
                return

            price_range = float(parts[0])
            bar_count = int(parts[1])
            start_index = int(parts[2])
            end_index = int(parts[3])

            results = []
            for item in self.trendline_custom_stat_calculators:
                label = item['label']
                func = item['func']
                try:
                    sig = inspect.signature(func)
                    num_params = len(sig.parameters)

                    if num_params == 2:
                        value = func(price_range, bar_count)
                    elif num_params == 4:
                        value = func(price_range, bar_count, start_index, end_index)
                    else:
                        print(f"Error: Custom calculator '{label}' for trendline has an unsupported number of parameters: {num_params}. Expected 2 or 4.")
                        value = "Error: Invalid func signature"
                    
                    results.append({"label": str(label), "value": str(value)})
                except Exception as e:
                    print(f"Error executing custom trendline stat calculator for '{label}': {e}")
                    results.append({"label": str(label), "value": "Error!"})
            
            json_results = json.dumps(results)
            escaped_json_results = json_results.replace('\\', '\\\\').replace("'", "\\'")
            
            self.run_script(f"{self.id}.toolBox.receiveTrendlineCustomStats('{escaped_json_results}')")
        except Exception as e:
            print(f"Critical error in _handle_calculate_trendline_custom_stats: {e}")
            error_payload = json.dumps([{"label": "Error", "value": "Python processing error"}])
            escaped_error_payload = error_payload.replace('\\', '\\\\').replace("'", "\\'")
            self.run_script(f"{self.id}.toolBox.receiveTrendlineCustomStats('{escaped_error_payload}')")

    def add_zigzag_calculation(self, label: str, calculator_function: callable):
        """
        Adds a custom calculation to be displayed in the Zigzag stats hover window.

        Args:
            label (str): The label for the calculated stat.
            calculator_function (callable): A Python function that receives a list of segment data.
                                            Each segment is a dict with:
                                            `price_range` (float), `bar_count` (int), `start_index` (int), `end_index` (int).
                                            It should return a string or number to be displayed.
        """
        if not callable(calculator_function):
            raise ValueError("calculator_function must be callable.")
        self.zigzag_custom_stat_calculators.append({'label': label, 'func': calculator_function})

    def _handle_calculate_zigzag_custom_stats(self, data_str: str):
        try:
            # data_str is expected to be "seg1_data~seg2_data~..."
            # where seg_data is "priceRange---barCount---startIndex---endIndex"
            
            segments_str = data_str.split('~')
            segments_data = []
            
            for seg_str in segments_str:
                parts = seg_str.split('---')
                if len(parts) != 4:
                    continue # Skip invalid segments or handle error
                
                segments_data.append({
                    'price_range': float(parts[0]),
                    'bar_count': int(parts[1]),
                    'start_index': int(parts[2]),
                    'end_index': int(parts[3])
                })

            results = []
            for item in self.zigzag_custom_stat_calculators:
                label = item['label']
                func = item['func']
                try:
                    # Zigzag calculator receives the list of segments
                    value = func(segments_data)
                    results.append({"label": str(label), "value": str(value)})
                except Exception as e:
                    print(f"Error executing custom zigzag stat calculator for '{label}': {e}")
                    results.append({"label": str(label), "value": "Error!"})
            
            json_results = json.dumps(results)
            escaped_json_results = json_results.replace('\\', '\\\\').replace("'", "\\'")
            
            self.run_script(f"{self.id}.toolBox.receiveZigzagCustomStats('{escaped_json_results}')")
        except Exception as e:
            print(f"Critical error in _handle_calculate_zigzag_custom_stats: {e}")
            error_payload = json.dumps([{"label": "Error", "value": "Python processing error"}])
            escaped_error_payload = error_payload.replace('\\', '\\\\').replace("'", "\\'")
            self.run_script(f"{self.id}.toolBox.receiveZigzagCustomStats('{escaped_error_payload}')")

    def add_ab_trendline_calculation(self, label: str, calculator_function: callable):
        """
        Adds a custom calculation to be displayed in the AB Trendline stats hover window.

        Args:
            label (str): The label for the calculated stat.
            calculator_function (callable): A Python function that receives a list of segment data.
                                            Each segment is a dict with:
                                            `price_range` (float), `bar_count` (int), `start_index` (int), `end_index` (int).
                                            It should return a string or number to be displayed.
        """
        if not callable(calculator_function):
            raise ValueError("calculator_function must be callable.")
        self.ab_trendline_custom_stat_calculators.append({'label': label, 'func': calculator_function})

    def _handle_calculate_ab_trendline_custom_stats(self, data_str: str):
        try:
            # data_str is expected to be "seg1_data~seg2_data~..."
            # where seg_data is "priceRange---barCount---startIndex---endIndex"
            
            segments_str = data_str.split('~')
            segments_data = []
            
            for seg_str in segments_str:
                parts = seg_str.split('---')
                if len(parts) != 4:
                    continue # Skip invalid segments or handle error
                
                segments_data.append({
                    'price_range': float(parts[0]),
                    'bar_count': int(parts[1]),
                    'start_index': int(parts[2]),
                    'end_index': int(parts[3])
                })

            results = []
            for item in self.ab_trendline_custom_stat_calculators:
                label = item['label']
                func = item['func']
                try:
                    # AB Trendline calculator receives the list of segments
                    value = func(segments_data)
                    results.append({"label": str(label), "value": str(value)})
                except Exception as e:
                    print(f"Error executing custom ab trendline stat calculator for '{label}': {e}")
                    results.append({"label": str(label), "value": "Error!"})
            
            json_results = json.dumps(results)
            escaped_json_results = json_results.replace('\\', '\\\\').replace("'", "\\'")
            
            self.run_script(f"{self.id}.toolBox.receiveABTrendLineCustomStats('{escaped_json_results}')")
        except Exception as e:
            print(f"Critical error in _handle_calculate_ab_trendline_custom_stats: {e}")
            error_payload = json.dumps([{"label": "Error", "value": "Python processing error"}])
            escaped_error_payload = error_payload.replace('\\', '\\\\').replace("'", "\\'")
            self.run_script(f"{self.id}.toolBox.receiveABTrendLineCustomStats('{escaped_error_payload}')")

    def load_drawings(self, tag: str):
        """
        Loads and displays the drawings on the chart stored under the tag given.
        """
        if not self.drawings.get(tag):
            return
        self.run_script(f'if ({self.id}.toolBox) {self.id}.toolBox.loadDrawings({json.dumps(self.drawings[tag])})')

    def import_drawings(self, file_path):
        """
        Imports a list of drawings stored at the given file path.
        """
        with open(file_path, 'r') as f:
            json_data = json.load(f)
            self.drawings = json_data

    def export_drawings(self, file_path):
        """
        Exports the current list of drawings to the given file path.
        """
        with open(file_path, 'w+') as f:
            json.dump(self.drawings, f, indent=4)

    def _save_drawings(self, drawings):
        if not self._save_under:
            return
        self.drawings[self._save_under.value] = json.loads(drawings)
