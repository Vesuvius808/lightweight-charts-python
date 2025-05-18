import {
    IChartApi,
    ISeriesApi,
    Logical,
    MouseEventParams,
    SeriesType,
} from 'lightweight-charts';
import { Drawing } from './drawing';
import { HorizontalLine } from '../horizontal-line/horizontal-line';


export class DrawingTool {
    private _chart: IChartApi;
    private _series: ISeriesApi<SeriesType>;
    private _finishDrawingCallback: Function | null = null;
    private _handlerId: string;

    private _drawings: Drawing[] = [];
    private _activeDrawing: Drawing | null = null;
    private _selectedDrawing: Drawing | null = null;
    private _isDrawing: boolean = false;
    private _drawingType: (new (...args: any[]) => Drawing) | null = null;

    constructor(chart: IChartApi, series: ISeriesApi<SeriesType>, finishDrawingCallback: Function | null = null, handlerId: string) {
        this._chart = chart;
        this._series = series;
        this._finishDrawingCallback = finishDrawingCallback;
        this._handlerId = handlerId;

        this._chart.subscribeClick(this._clickHandler);
        this._chart.subscribeCrosshairMove(this._moveHandler);
    }

    private _clickHandler = (param: MouseEventParams) => this._onClick(param);
    private _moveHandler = (param: MouseEventParams) => this._onMouseMove(param);

    beginDrawing(DrawingType: new (...args: any[]) => Drawing) {
        this._drawingType = DrawingType;
        this._isDrawing = true;
    }

    stopDrawing() {
        this._isDrawing = false;
        this._activeDrawing = null;
    }

    get drawings() {
        return this._drawings;
    }

    get selectedDrawing() {
        return this._selectedDrawing;
    }

    addNewDrawing(drawing: Drawing) {
        this._series.attachPrimitive(drawing);
        this._drawings.push(drawing);
    }

    delete(d: Drawing | null) {
        if (d == null) return;
        const idx = this._drawings.indexOf(d);
        if (idx == -1) return;
        this._drawings.splice(idx, 1)
        if (this._selectedDrawing === d) {
            this._selectedDrawing = null;
        }
        d.detach();
    }

    clearDrawings() {
        for (const d of this._drawings) d.detach();
        this._drawings = [];
    }

    repositionOnTime() {
        for (const drawing of this.drawings) {
            const newPoints = []
            for (const point of drawing.points) {
                if (!point) {
                    newPoints.push(point);
                    continue;
                }
                const logical = point.time ? this._chart.timeScale()
                    .coordinateToLogical(
                        this._chart.timeScale().timeToCoordinate(point.time) || 0
                    ) : point.logical;
                newPoints.push({
                    time: point.time,
                    logical: logical as Logical,
                    price: point.price,
                })
            }
            drawing.updatePoints(...newPoints);
        }
    }

    private _onClick(param: MouseEventParams) {
        if (this._isDrawing) {
            const point = Drawing._eventToPoint(param, this._series);
            if (!point) return;

            if (this._activeDrawing == null) {
                if (this._drawingType == null) return;

                if (this._drawingType === HorizontalLine || this._drawingType.name === 'VerticalLine' ) {
                    this._activeDrawing = new this._drawingType(this._handlerId, point, {});
                } else {
                    this._activeDrawing = new this._drawingType(this._handlerId, point, point, {});
                }
                
                this._series.attachPrimitive(this._activeDrawing);
                if (this._drawingType == HorizontalLine) this._onClick(param);
            }
            else {
                this._drawings.push(this._activeDrawing);
                this.stopDrawing();

                if (!this._finishDrawingCallback) return;
                this._finishDrawingCallback();
            }
        } else {
            if (Drawing.hoveredObject) {
                if (this._selectedDrawing && this._selectedDrawing !== Drawing.hoveredObject) {
                    this._selectedDrawing.setSelected(false);
                }
                this._selectedDrawing = Drawing.hoveredObject;
                this._selectedDrawing.setSelected(true);
            } else {
                if (this._selectedDrawing) {
                    this._selectedDrawing.setSelected(false);
                    this._selectedDrawing = null;
                }
            }
        }
    }

    private _onMouseMove(param: MouseEventParams) {
        if (!param) return;

        for (const t of this._drawings) t._handleHoverInteraction(param);

        if (!this._isDrawing || !this._activeDrawing) return;

        const point = Drawing._eventToPoint(param, this._series);
        if (!point) return;
        this._activeDrawing.updatePoints(null, point);
        // this._activeDrawing.setSecondPoint(point);
    }
}