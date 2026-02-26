import { ViewPoint } from "../drawing/pane-view";
import { CanvasRenderingTarget2D, BitmapCoordinatesRenderingScope } from "fancy-canvas";
import { DrawingPaneRenderer } from "../drawing/pane-renderer";
import { DrawingOptions } from "../drawing/options";
import { setLineStyle } from "../helpers/canvas-rendering";

export class ABTrendLinePaneRenderer extends DrawingPaneRenderer {
    _points: ViewPoint[];
    protected _hovered: boolean;

    constructor(points: ViewPoint[], options: DrawingOptions, hovered: boolean) {
        super(options);
        this._points = points;
        this._hovered = hovered;
    }

    draw(target: CanvasRenderingTarget2D) {
        target.useBitmapCoordinateSpace(scope => {
            const ctx = scope.context;
            
            // Filter out invalid points
            const validPoints = this._points.filter(p => p.x !== null && p.y !== null);
            if (validPoints.length < 2) return;

            const scaledPoints = validPoints.map(p => ({
                x: Math.round(p.x! * scope.horizontalPixelRatio),
                y: Math.round(p.y! * scope.verticalPixelRatio)
            }));

            ctx.lineWidth = this._options.width;
            ctx.strokeStyle = this._options.lineColor;
            setLineStyle(ctx, this._options.lineStyle);
            
            ctx.beginPath();
            ctx.moveTo(scaledPoints[0].x, scaledPoints[0].y);
            
            for (let i = 1; i < scaledPoints.length; i++) {
                ctx.lineTo(scaledPoints[i].x, scaledPoints[i].y);
            }
            
            ctx.stroke();

            if (!this._hovered) return;
            
            for (const p of scaledPoints) {
                this._drawEndCircle(scope, p.x, p.y);
            }
        });
    }

    _drawEndCircle(scope: BitmapCoordinatesRenderingScope, x: number, y: number) {
        const radius = 9;
        scope.context.fillStyle = '#000';
        scope.context.beginPath();
        scope.context.arc(x, y, radius, 0, 2 * Math.PI);
        scope.context.stroke();
        scope.context.fill();
    }
}