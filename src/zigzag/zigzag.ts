import {
    MouseEventParams,
    IChartApi,
} from 'lightweight-charts';

import { ZigzagPaneView } from './pane-view';
import { Point } from '../drawing/data-source';
import { InteractionState, Drawing } from '../drawing/drawing';
import { DrawingOptions } from '../drawing/options';
import { ZigzagInfoBox } from './zigzag-infobox';

export class Zigzag extends Drawing {
    _type = "Zigzag";
    private static _infoBox: ZigzagInfoBox | null = null;
    protected _hovered: boolean = false;

    constructor(
        p1: Point,
        p2: Point,
        options?: Partial<DrawingOptions>
    ) {
        super(options);
        this.points.push(p1);
        this.points.push(p2);
        this._paneViews = [new ZigzagPaneView(this)];
    }

    get hovered() { return this._hovered; }

    public static getInfoBoxInstance(): ZigzagInfoBox | null {
        return Zigzag._infoBox;
    }

    private static _ensureInfoBox(chartApi: IChartApi): ZigzagInfoBox {
        if (!Zigzag._infoBox) {
            const chartElement = chartApi.chartElement();
            const container = chartElement.parentElement || document.body;
            Zigzag._infoBox = new ZigzagInfoBox(container);
        }
        return Zigzag._infoBox;
    }

    public onNextPoint(point: Point | null): boolean {
        if (!point) return false;

        // Max points reached (A-B-C-D)
        if (this.points.length >= 4) {
            return true;
        }

        // Check for double click (finish)
        // If the new point is very close to the last fixed point
        const lastFixedIndex = this.points.length - 2;
        if (lastFixedIndex >= 0) {
            const lastFixed = this.points[lastFixedIndex];
            // Check if logical index is same (or very close)
            // We use a small threshold for logical index (bars)
            if (lastFixed && Math.abs(point.logical - lastFixed.logical) < 0.5) {
                // Remove the last point (which was the moving point)
                this.points.pop();
                return true;
            }
        }

        // Add new point for next segment
        this.points.push({ ...point } as Point);
        return false;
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

            case InteractionState.DRAGGING:
            case InteractionState.DRAGGINGP1:
            case InteractionState.DRAGGINGP2:
            case InteractionState.DRAGGINGP3:
            case InteractionState.DRAGGINGP4:
                document.body.style.cursor = "grabbing";
                this._subscribe("mouseup", this._handleMouseUpInteraction);
                this.chart.applyOptions({handleScroll: false});
                break;
        }
        this._state = state;
    }

    _onDrag(diff: any) {
        if (this._state === InteractionState.DRAGGING && this._startDragPoint) {
            // Drag whole shape
             for (const p of this.points) {
                if (p) this._addDiffToPoint(p, diff.logical, diff.price);
            }
        } 
        
        if (this._state === InteractionState.DRAGGINGP1) this._addDiffToPoint(this.points[0], diff.logical, diff.price);
        if (this._state === InteractionState.DRAGGINGP2) this._addDiffToPoint(this.points[1], diff.logical, diff.price);
        if (this._state === InteractionState.DRAGGINGP3) this._addDiffToPoint(this.points[2], diff.logical, diff.price);
        if (this._state === InteractionState.DRAGGINGP4) this._addDiffToPoint(this.points[3], diff.logical, diff.price);
    }

    protected _onMouseDown() {
        this._startDragPoint = null;
        const hoverPoint = this._latestHoverPoint;
        if (!hoverPoint) return;

        const tolerance = 10;
        let found = false;
        
        const series = this.series;
        
        for (let i = 0; i < this.points.length; i++) {
            const p = this.points[i];
            if (!p) continue;
            
            const x = this.chart.timeScale().logicalToCoordinate(p.logical);
            const y = series.priceToCoordinate(p.price);
            
            if (x === null || y === null) continue;
            
            if (Math.abs(hoverPoint.x - x) < tolerance && Math.abs(hoverPoint.y - y) < tolerance) {
                if (i === 0) this._moveToState(InteractionState.DRAGGINGP1);
                else if (i === 1) this._moveToState(InteractionState.DRAGGINGP2);
                else if (i === 2) this._moveToState(InteractionState.DRAGGINGP3);
                else if (i === 3) this._moveToState(InteractionState.DRAGGINGP4);
                found = true;
                break;
            }
        }

        if (!found) {
            this._moveToState(InteractionState.DRAGGING);
        }
    }

    protected _mouseIsOverDrawing(param: MouseEventParams, tolerance = 8) {
        if (!param.point) return false;
        
        const viewPoints = (this._paneViews[0] as ZigzagPaneView)._viewPoints;
        const mouseX = param.point.x;
        const mouseY = param.point.y;

        for (let i = 0; i < viewPoints.length - 1; i++) {
            const p1 = viewPoints[i];
            const p2 = viewPoints[i+1];
            
            if (p1.x === null || p1.y === null || p2.x === null || p2.y === null) {
                continue;
            }

            // Bounding box check
            if (mouseX < Math.min(p1.x, p2.x) - tolerance || mouseX > Math.max(p1.x, p2.x) + tolerance) {
                continue;
            }

            const distance = Math.abs((p2.y - p1.y) * mouseX - (p2.x - p1.x) * mouseY + p2.x * p1.y - p2.y * p1.x) / 
                             Math.sqrt(Math.pow(p2.y - p1.y, 2) + Math.pow(p2.x - p1.x, 2));

            if (distance <= tolerance) {
                return true;
            }
        }
        
        return false;
    }

    detach() {
        if (Zigzag._infoBox && Zigzag._infoBox.isVisible()) {
            Zigzag._infoBox.hide();
        }
        super.detach();
    }

    _handleHoverInteraction(param: MouseEventParams) {
        super._handleHoverInteraction(param);

        if (!this.chart || !this.drawingTool || !this.drawingTool.toolBox) {
            const infoBoxInstance = Zigzag.getInfoBoxInstance();
            if (infoBoxInstance?.isVisible()) {
                infoBoxInstance.hide();
            }
            return;
        }
        const infoBox = Zigzag._ensureInfoBox(this.chart);

        if (Drawing.hoveredObject === this) {
            const priceFormatter = this.series.priceFormatter();
            let baseContent = `<div style="padding: 5px;"><strong>ABC Trendline</strong><br>`;
            
            let statsPayload = "";
            const waveLabels = ['Wave A', 'Wave B', 'Wave C'];

            for (let i = 0; i < this.points.length - 1; i++) {
                const p1 = this.points[i];
                const p2 = this.points[i+1];
                if (!p1 || !p2) continue;

                const priceRange = Math.abs(p2.price - p1.price);
                const numBars = Math.abs(p2.logical - p1.logical);
                const startIndex = p1.logical;
                const endIndex = p2.logical;

                const label = waveLabels[i] || `Segment ${i+1}`;

                baseContent += `
                    <hr style="border-color: rgb(80,80,80); margin-top: 3px; margin-bottom: 5px;">
                    ${label}:<br>
                    Price Range: ${priceFormatter.format(priceRange)}<br>
                    Bars: ${numBars}<br>
                `;
                
                if (statsPayload.length > 0) statsPayload += "~";
                statsPayload += `${priceRange}---${numBars}---${startIndex}---${endIndex}`;
            }
            baseContent += `</div>`;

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

            // Call custom stats
            if ((this.drawingTool.toolBox as any).requestZigzagCustomStats) {
                (this.drawingTool.toolBox as any).requestZigzagCustomStats(statsPayload);
            }

        } else {
            if (Drawing.lastHoveredObject === this && infoBox.isVisible()) {
                infoBox.hide();
            }
        }
    }
}