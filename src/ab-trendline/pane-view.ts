import { DrawingPaneView, ViewPoint } from '../drawing/pane-view';
import { ABTrendLine } from './ab-trendline';
import { ABTrendLinePaneRenderer } from './pane-renderer';
import { Point } from '../drawing/data-source';

export class ABTrendLinePaneView extends DrawingPaneView {
    _source: ABTrendLine;
    _viewPoints: ViewPoint[] = [];

    constructor(source: ABTrendLine) {
        super(source);
        this._source = source;
    }

    update() {
        const series = this._source.series;
        this._viewPoints = [];

        for (const point of this._source.points) {
            if (!point) {
                this._viewPoints.push({ x: null, y: null });
                continue;
            }
            const y = series.priceToCoordinate(point.price);
            const x = this._getX(point);
            this._viewPoints.push({ x, y });
        }
    }

    renderer() {
        return new ABTrendLinePaneRenderer(
            this._viewPoints,
            this._source._options,
            this._source.hovered,
        );
    }

    _getX(p: Point) {
        const timeScale = this._source.chart.timeScale();
        return timeScale.logicalToCoordinate(p.logical);
    }
}