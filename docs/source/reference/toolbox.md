# `ToolBox`

`````{py:class} ToolBox

The Toolbox allows for trendlines, ray lines and horizontal lines to be drawn and edited directly on the chart.

It can be used within any Chart object, and is enabled by setting the `toolbox` parameter to `True` upon Chart declaration.

The following hotkeys can also be used when the Toolbox is enabled:

| Key Cmd            | Action  |
|---                 |---        |
| `alt T`             |  Trendline |
| `alt H`           |  Horizontal Line |
| `alt R`             |  Ray Line  |
| `⌘ Z` or `ctrl Z`  |  Undo |

Right-clicking on a drawing will open a context menu, allowing for color selection, style selection and deletion.
Additionally, you can extend the information displayed when hovering over TrendLines by adding custom Python-based statistical calculations.
___



````{py:method} save_drawings_under(widget: Widget)

Saves drawings under a specific `topbar` text widget. For example:

```python
chart.toolbox.save_drawings_under(chart.topbar['symbol'])
```

````
___



```{py:method} load_drawings(tag: str)

Loads and displays drawings stored under the tag given.
```
___



```{py:method} import_drawings(file_path: str)

Imports the drawings stored at the JSON file given in `file_path`.

```
___



```{py:method} export_drawings(file_path: str)

Exports all currently saved drawings to the JSON file given in `file_path`.

```
___



```{py:method} add_trendline_calculation(label: str, calculator_function: callable)

Adds a custom calculation to be displayed in the TrendLine stats hover window
when a TrendLine is hovered over.

The `calculator_function` must be a Python callable that accepts two arguments:
`price_range` (float) and `bar_count` (int), and it should return a
string or number to be displayed.

**Arguments:**

*   `label` (str): The label for the calculated stat (e.g., "Volume Delta").
*   `calculator_function` (callable): The Python function to execute.

**Example:**

```python
def calculate_price_per_bar(price_range: float, bar_count: int) -> str:
    if bar_count == 0:
        return "N/A"
    value = price_range / bar_count
    return f"{value:.2f} price/bar"

chart.toolbox.add_trendline_calculation("Avg Price/Bar", calculate_price_per_bar)
```

````

`````



