import {
    MouseEventParams,
    IChartApi,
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

    public static getInfoBoxInstance(): TrendLineInfoBox | null {
        return TrendLine._infoBox;
    }

    private static _ensureInfoBox(chartApi: IChartApi): TrendLineInfoBox {
        if (!TrendLine._infoBox) {
            const chartElement = chartApi.chartElement();
            const container = chartElement.parentElement || document.body;
            TrendLine._infoBox = new TrendLineInfoBox(container);
        }
        return TrendLine._infoBox;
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
                this._unsubscribe("mouseup", this._handleMouseUpInteraction);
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

    detach() {
        if (TrendLine._infoBox && TrendLine._infoBox.isVisible()) {
            TrendLine._infoBox.hide();
        }
        super.detach();
    }

    _handleHoverInteraction(param: MouseEventParams) {
        super._handleHoverInteraction(param);

        if (!this.chart || !this.drawingTool || !this.drawingTool.toolBox) {
            const infoBoxInstance = TrendLine.getInfoBoxInstance();
            if (infoBoxInstance?.isVisible()) {
                infoBoxInstance.hide();
            }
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
            let numBars = 0;
            let startIndex = 0;
            let endIndex = 0;

            if (p1.logical !== null && p2.logical !== null && p1.logical !== undefined && p2.logical !== undefined) {
                numBars = Math.abs(p2.logical - p1.logical);
                startIndex = p1.logical;
                endIndex = p2.logical;
            }
            
            const baseContent = `
                <div style="padding: 5px;">
                    <strong>Trend Line</strong><br>
                    <hr style="border-color: rgb(80,80,80); margin-top: 3px; margin-bottom: 5px;">
                    Price Range: ${priceFormatter.format(priceRange)}<br>
                    Bars: ${numBars}
                </div>
            `;
            infoBox.setBaseContent(baseContent);
            infoBox.updateCustomStats('');
            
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

            this.drawingTool.toolBox.requestTrendlineCustomStats(priceRange, numBars, startIndex, endIndex);

        } else {
            if (Drawing.lastHoveredObject === this && infoBox.isVisible()) {
                infoBox.hide();
            }
        }
    }
}
