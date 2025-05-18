import {
    MouseEventParams,
    Time,
    UTCTimestamp,
    BusinessDay,
    IChartApi,
    ISeriesApi
} from 'lightweight-charts';


import { TrendLinePaneView } from './pane-view';
import { Point } from '../drawing/data-source';
import { InteractionState } from '../drawing/drawing';
import { DrawingOptions } from '../drawing/options';
import { TwoPointDrawing } from '../drawing/two-point-drawing';
import { TrendLineInfoBox } from './trend-line-infobox';
import { Drawing } from '../drawing/drawing';


export class TrendLine extends TwoPointDrawing {
    _type = "TrendLine"
    private static _infoBox: TrendLineInfoBox | null = null;

    constructor(
        p1: Point,
        p2: Point,
        options?: Partial<DrawingOptions>
    ) {
        super(p1, p2, options)
        this._paneViews = [new TrendLinePaneView(this)];
    }

    private static _ensureInfoBox(chartApi: IChartApi): TrendLineInfoBox {
        if (!TrendLine._infoBox) {
            const chartElement = chartApi.chartElement();
            const container = chartElement.parentElement || document.body;
            TrendLine._infoBox = new TrendLineInfoBox(container);
        }
        return TrendLine._infoBox;
    }

    private _formatDuration(ms: number): string {
        if (ms < 0) ms = 0;
        let seconds = Math.floor(ms / 1000);
        let minutes = Math.floor(seconds / 60);
        let hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        seconds %= 60;
        minutes %= 60;
        hours %= 24;

        let parts: string[] = [];
        if (days > 0) parts.push(`${days}d`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0) parts.push(`${minutes}m`);
        if (parts.length === 0 && seconds >= 0) parts.push(`${seconds}s`);
        
        return parts.join(', ') || '0s';
    }

    _moveToState(state: InteractionState) {
        switch(state) {

            case InteractionState.NONE:
                document.body.style.cursor = "default";
                this._hovered = false;
                this.requestUpdate();
                this._unsubscribe("mousedown", this._handleMouseDownInteraction);
                break;

            case InteractionState.HOVERING:
                document.body.style.cursor = "pointer";
                this._hovered = true;
                this.requestUpdate();
                this._subscribe("mousedown", this._handleMouseDownInteraction);
                this._unsubscribe("mouseup", this._handleMouseDownInteraction);
                this.chart.applyOptions({handleScroll: true});
                break;

            case InteractionState.DRAGGINGP1:
            case InteractionState.DRAGGINGP2:
            case InteractionState.DRAGGING:
                document.body.style.cursor = "grabbing";
                this._subscribe("mouseup", this._handleMouseUpInteraction);
                this.chart.applyOptions({handleScroll: false});
                break;
        }
        this._state = state;
    }


     _onDrag(diff: any) {
        if (this._state == InteractionState.DRAGGING || this._state == InteractionState.DRAGGINGP1) {
            this._addDiffToPoint(this.p1, diff.logical, diff.price);
        }
        if (this._state == InteractionState.DRAGGING || this._state == InteractionState.DRAGGINGP2) {
            this._addDiffToPoint(this.p2, diff.logical, diff.price);
        }
    }

    protected _onMouseDown() {
        this._startDragPoint = null;
        const hoverPoint = this._latestHoverPoint;
        if (!hoverPoint) return;
        const p1  = this._paneViews[0]._p1;
        const p2  = this._paneViews[0]._p2;

        if (!p1.x || !p2.x || !p1.y || !p2.y) return this._moveToState(InteractionState.DRAGGING);

        const tolerance = 10;
        if (Math.abs(hoverPoint.x-p1.x) < tolerance && Math.abs(hoverPoint.y-p1.y) < tolerance) {
            this._moveToState(InteractionState.DRAGGINGP1)
        }
        else if (Math.abs(hoverPoint.x-p2.x) < tolerance && Math.abs(hoverPoint.y-p2.y) < tolerance) {
            this._moveToState(InteractionState.DRAGGINGP2)
        }
        else {
            this._moveToState(InteractionState.DRAGGING);
        }
    }

    protected _mouseIsOverDrawing(param: MouseEventParams, tolerance = 4) {

        if (!param.point) return false;;

        const x1 = this._paneViews[0]._p1.x;
        const y1 = this._paneViews[0]._p1.y;
        const x2 = this._paneViews[0]._p2.x;
        const y2 = this._paneViews[0]._p2.y;
        if (!x1 || !x2 || !y1 || !y2 ) return false;

        const mouseX = param.point.x;
        const mouseY = param.point.y;

        if (mouseX <= Math.min(x1, x2) - tolerance ||
            mouseX >= Math.max(x1, x2) + tolerance) {
            return false;
        }

        const distance = Math.abs((y2 - y1) * mouseX - (x2 - x1) * mouseY + x2 * y1 - y2 * x1
        ) / Math.sqrt((y2 - y1) ** 2 + (x2 - x1) ** 2);

        return distance <= tolerance
    }

    _handleHoverInteraction(param: MouseEventParams) {
        super._handleHoverInteraction(param);

        if (!this.chart) {
            return;
        }
        const infoBox = TrendLine._ensureInfoBox(this.chart);

        if (Drawing.hoveredObject === this) {
            const p1 = this.p1;
            const p2 = this.p2;
            if (!p1 || !p2) {
                infoBox.hide();
                return;
            }

            const priceFormatter = this.series.priceFormatter();
            const priceRange = Math.abs(p2.price - p1.price);
            
            let timeRangeStr = 'N/A';
            let numBars = 'N/A';

            if (typeof p1.time === 'number' && typeof p2.time === 'number') {
                const timeDiffMs = Math.abs(p2.time - p1.time) * 1000;
                timeRangeStr = this._formatDuration(timeDiffMs);
            }
            if (p1.logical !== null && p2.logical !== null && p1.logical !== undefined && p2.logical !== undefined) {
                numBars = Math.abs(p2.logical - p1.logical).toString();
            }
            
            const p1TimeStr = typeof p1.time === 'number' ? new Date(p1.time * 1000).toLocaleString() : 'N/A';
            const p2TimeStr = typeof p2.time === 'number' ? new Date(p2.time * 1000).toLocaleString() : 'N/A';

            const content = `
                <div style="padding: 5px;">
                    <strong>Trend Line Stats</strong><br>
                    <hr style="border-color: rgb(80,80,80); margin-top: 3px; margin-bottom: 5px;">
                    Start Time: ${p1TimeStr}<br>
                    End Time: ${p2TimeStr}<br>
                    Start Price: ${priceFormatter.format(p1.price)}<br>
                    End Price: ${priceFormatter.format(p2.price)}<br>
                    <hr style="border-color: rgb(80,80,80); margin-top: 5px; margin-bottom: 3px;">
                    Price Range: ${priceFormatter.format(priceRange)}<br>
                    Time Range: ${timeRangeStr}<br>
                    Bars: ${numBars}
                </div>
            `;
            
            infoBox.setContent(content);
            
            let posX = 0;
            let posY = 0;
            if (param.sourceEvent) {
                posX = param.sourceEvent.clientX;
                posY = param.sourceEvent.clientY;
            } else if (param.point) {
                const chartElementRect = this.chart.chartElement().getBoundingClientRect();
                posX = chartElementRect.left + param.point.x;
                posY = chartElementRect.top + param.point.y;
            }
            infoBox.setPosition(posX, posY);
            infoBox.show();

        } else {
            if (Drawing.lastHoveredObject === this && infoBox.isVisible()) {
                infoBox.hide();
            }
        }
    }
}
