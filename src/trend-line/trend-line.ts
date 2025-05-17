import {
    MouseEventParams,
} from 'lightweight-charts';


import { TrendLinePaneView } from './pane-view';
import { Point } from '../drawing/data-source';
import { InteractionState } from '../drawing/drawing';
import { DrawingOptions } from '../drawing/options';
import { TwoPointDrawing } from '../drawing/two-point-drawing';

// Helper function to format time difference (in seconds)
function formatTimeDifference(diffSeconds: number): string {
    if (diffSeconds < 60) return `${Math.round(diffSeconds)}s`;
    const diffMinutes = diffSeconds / 60;
    if (diffMinutes < 60) return `${Math.round(diffMinutes)}m`;
    const diffHours = diffMinutes / 60;
    if (diffHours < 24) return `${Math.round(diffHours)}h`;
    const diffDays = diffHours / 24;
    return `${diffDays.toFixed(1)}d`;
}

export class TrendLine extends TwoPointDrawing {
    _type = "TrendLine"
    private static _statsTooltip: HTMLDivElement | null = null;

    constructor(
        p1: Point,
        p2: Point,
        options?: Partial<DrawingOptions>
    ) {
        super(p1, p2, options)
        this._paneViews = [new TrendLinePaneView(this)];
        this._initStatsTooltip();
    }

    private _initStatsTooltip(): void {
        if (TrendLine._statsTooltip) return;

        TrendLine._statsTooltip = document.createElement('div');
        TrendLine._statsTooltip.style.position = 'absolute';
        TrendLine._statsTooltip.style.display = 'none';
        TrendLine._statsTooltip.style.backgroundColor = 'rgba(30, 30, 30, 0.85)';
        TrendLine._statsTooltip.style.color = 'white';
        TrendLine._statsTooltip.style.padding = '5px 8px';
        TrendLine._statsTooltip.style.fontSize = '12px';
        TrendLine._statsTooltip.style.border = '1px solid #555';
        TrendLine._statsTooltip.style.borderRadius = '4px';
        TrendLine._statsTooltip.style.pointerEvents = 'none'; // Important so it doesn't interfere with mouse events on chart
        TrendLine._statsTooltip.style.zIndex = '1001'; // Ensure it's above chart elements but potentially below custom context menus
        
        // Append to the chart's container element for better scoping
        const chartContainer = this.chart.chartElement();
        chartContainer.appendChild(TrendLine._statsTooltip);
    }

    private _updateAndShowTooltip(): void {
        if (!TrendLine._statsTooltip || !this.p1 || !this.p2 || !this._latestHoverPoint) return;

        const p1 = this.p1;
        const p2 = this.p2;

        // Price difference
        const priceDiff = Math.abs(p2.price - p1.price);
        const seriesMinMove = this.series.options().priceFormat.minMove; // Get minMove from series options
        let pricePrecision = 0;
        if (seriesMinMove < 1) {
            pricePrecision = Math.ceil(Math.log10(1 / seriesMinMove));
        }

        // Time difference
        // Assuming p1.time and p2.time are UTCTimestamps (numbers)
        let timeDiffStr = 'N/A';
        if (typeof p1.time === 'number' && typeof p2.time === 'number') {
            const timeDiffSeconds = Math.abs(p2.time - p1.time);
            timeDiffStr = formatTimeDifference(timeDiffSeconds);
        } else {
            // Handle BusinessDay string dates if necessary (more complex)
            // For now, we'll assume timestamps. If BusinessDay, we might need a date parsing library or more logic.
            // Example: const date1 = new Date(p1.time as string); const date2 = new Date(p2.time as string);
            // const diffTime = Math.abs(date2.getTime() - date1.getTime());
            // const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            // timeDiffStr = `${diffDays} day(s)`;
            console.warn("TrendLine time points are not numbers, time difference calculation might be inaccurate or N/A.");
        }
        

        TrendLine._statsTooltip.innerHTML = `
            Price Range: ${priceDiff.toFixed(pricePrecision)}<br>
            Time Range: ${timeDiffStr}
        `;

        // Positioning near the mouse cursor
        // _latestHoverPoint is from the Drawing class, gives clientX/Y relative to viewport
        const chartContainerRect = this.chart.chartElement().getBoundingClientRect();
        const tooltipX = (this._latestHoverPoint.x - chartContainerRect.left + 15); // 15px offset from cursor
        const tooltipY = (this._latestHoverPoint.y - chartContainerRect.top + 15);

        TrendLine._statsTooltip.style.left = `${tooltipX}px`;
        TrendLine._statsTooltip.style.top = `${tooltipY}px`;
        TrendLine._statsTooltip.style.display = 'block';
    }

    private _hideTooltip(): void {
        if (TrendLine._statsTooltip) {
            TrendLine._statsTooltip.style.display = 'none';
        }
    }

    _moveToState(state: InteractionState) {
        const previousState = this._state;
        this._state = state; // Set current state first

        switch(state) {
            case InteractionState.NONE:
                if (previousState === InteractionState.HOVERING) { // Only hide if it was previously hovering
                    this._hideTooltip();
                }
                document.body.style.cursor = "default";
                this._hovered = false;
                this.requestUpdate();
                this._unsubscribe("mousedown", this._handleMouseDownInteraction);
                break;

            case InteractionState.HOVERING:
                this._updateAndShowTooltip();
                document.body.style.cursor = "pointer";
                this._hovered = true;
                this.requestUpdate();
                this._subscribe("mousedown", this._handleMouseDownInteraction);
                this._unsubscribe("mouseup", this._handleMouseUpInteraction); // Note: original had _handleMouseDownInteraction here, assuming typo
                this.chart.applyOptions({handleScroll: true});
                break;

            case InteractionState.DRAGGINGP1:
            case InteractionState.DRAGGINGP2:
            case InteractionState.DRAGGING:
                this._hideTooltip(); // Hide tooltip when dragging starts
                document.body.style.cursor = "grabbing";
                this._subscribe("mouseup", this._handleMouseUpInteraction);
                this.chart.applyOptions({handleScroll: false});
                break;
            default:
                 // If moving to any other state from hovering, ensure tooltip is hidden.
                if (previousState === InteractionState.HOVERING) {
                    this._hideTooltip();
                }
                break;
        }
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
}
