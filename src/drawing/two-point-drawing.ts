import { Point } from './data-source';
import { DrawingOptions, defaultOptions } from './options';
import { Drawing } from './drawing';
import { TwoPointDrawingPaneView } from './pane-view';


export abstract class TwoPointDrawing extends Drawing {
    _paneViews: TwoPointDrawingPaneView[] = [];

    protected _hovered: boolean = false;

    constructor(
        handlerId: string,
        p1: Point,
        p2: Point,
        options?: Partial<DrawingOptions>
    ) {
        super(handlerId, options)
        this.points.push(p1);
        this.points.push(p2);
        // _options is set in base, but if TwoPointDrawing has its own defaults, merge here if needed
        // For now, assuming base constructor handles _options sufficiently including merging input options.
    }

    setFirstPoint(point: Point) {
        this.updatePoints(point);
    }

    setSecondPoint(point: Point) {
        this.updatePoints(null, point);
    }

    get p1() { return this.points[0]; }
    get p2() { return this.points[1]; }

    get hovered() { return this._hovered; }
}
