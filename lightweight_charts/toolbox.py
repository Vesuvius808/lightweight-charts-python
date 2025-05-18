import json


class ToolBox:
    def __init__(self, chart):
        self.run_script = chart.run_script
        self.id = chart.id
        self._save_under = None
        self.drawings = {}
        self._custom_trendline_stats_calculators = []

        chart.win.handlers[f'save_drawings{self.id}'] = self._save_drawings
        chart.win.handlers[f'request_trendline_custom_stats_{self.id}'] = self._handle_request_trendline_custom_stats
        
        self.run_script(f'{self.id}.createToolBox()')

    def add_trendline_stats_calculator(self, label: str, calculator_func: callable):
        """
        Registers a custom function to calculate and display stats for a trendline on hover.

        Args:
            label (str): The label to display for the calculated stat.
            calculator_func (callable): A function that accepts 
                                      (start_time, start_price, start_logical, 
                                       end_time, end_price, end_logical,
                                       price_range, bar_count) 
                                      and returns the calculated value (e.g., a string or number).
                                      price_range is the absolute difference between start and end price.
                                      bar_count is the number of bars spanned (abs(end_logical - start_logical)), or -1 if not applicable.
        """
        if not isinstance(label, str):
            raise ValueError("Label must be a string.")
        if not callable(calculator_func):
            raise ValueError("calculator_func must be a callable function.")
        
        self._custom_trendline_stats_calculators.append({
            'label': label,
            'func': calculator_func
        })

    def _handle_request_trendline_custom_stats(self, points_json_str: str):
        try:
            points_and_stats = json.loads(points_json_str)
            if not (isinstance(points_and_stats, list) and len(points_and_stats) == 8):
                # print(f"Invalid points_and_stats data received: {points_json_str}") # Optional: for debugging
                return

            p1_time, p1_price, p1_logical, \
            p2_time, p2_price, p2_logical, \
            price_range, bar_count = points_and_stats
            
            # bar_count might be -1 if not applicable, convert to None or handle as is in user func
            if bar_count == -1:
                bar_count = None 

            results_to_send = []
            for calculator in self._custom_trendline_stats_calculators:
                try:
                    value = calculator['func'](p1_time, p1_price, p1_logical, 
                                               p2_time, p2_price, p2_logical, 
                                               price_range, bar_count)
                    results_to_send.append({'label': calculator['label'], 'value': str(value)})
                except Exception as e:
                    # print(f"Error executing custom calculator '{calculator['label']}': {e}") # Optional: for debugging
                    results_to_send.append({'label': calculator['label'], 'value': 'Error!'})
            
            if results_to_send:
                # Call a JS function on the specific chart's ToolBox instance
                js_command = f"if (window['{self.id}'] && window['{self.id}'].toolBox) {{ window['{self.id}'].toolBox.displayTrendlineCustomStats({json.dumps(results_to_send)}); }}"
                self.run_script(js_command)

        except Exception as e:
            # print(f"Error in _handle_request_trendline_custom_stats: {e}") # Optional: for debugging
            pass # Avoid crashing the handler

    def save_drawings_under(self, widget: 'Widget'):
        """
        Drawings made on charts will be saved under the widget given. eg `chart.toolbox.save_drawings_under(chart.topbar['symbol'])`.
        """
        self._save_under = widget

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
