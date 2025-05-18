import json


class ToolBox:
    def __init__(self, chart):
        self.run_script = chart.run_script
        self.id = chart.id
        self._save_under = None
        self.drawings = {}
        self.trendline_custom_stat_calculators = []
        chart.win.handlers[f'save_drawings{self.id}'] = self._save_drawings
        chart.win.handlers[f'calculate_trendline_custom_stats_{self.id}'] = self._handle_calculate_trendline_custom_stats
        self.run_script(f'{self.id}.createToolBox()')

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
            # data_str is expected to be "priceRange---barCount"
            parts = data_str.split('---') # Use a different delimiter here
            if len(parts) != 2:
                raise ValueError(f"Expected 2 parts in data_str, got {len(parts)}. data_str: {data_str}")
            price_range = float(parts[0])
            bar_count = int(parts[1])

            results = []
            for item in self.trendline_custom_stat_calculators:
                label = item['label']
                func = item['func']
                try:
                    value = func(price_range, bar_count)
                    results.append({"label": str(label), "value": str(value)})
                except Exception as e:
                    print(f"Error executing custom trendline stat calculator for '{label}': {e}")
                    results.append({"label": str(label), "value": "Error!"})
            
            json_results = json.dumps(results)
            escaped_json_results = json_results.replace('\\', '\\\\').replace("'", "\\'")
            
            self.run_script(f'{self.id}.toolBox.receiveTrendlineCustomStats(\'{escaped_json_results}\')')
        except Exception as e:
            print(f"Error in _handle_calculate_trendline_custom_stats: {e}")
            self.run_script(f'{self.id}.toolBox.receiveTrendlineCustomStats(\'[{{"label": "Error", "value": "Python processing error"}}]\')')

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
