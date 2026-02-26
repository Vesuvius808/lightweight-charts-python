import { DrawingTool } from "../drawing/drawing-tool";
import { TrendLine } from "../trend-line/trend-line";
import { Box } from "../box/box";
import { Drawing } from "../drawing/drawing";
import { ContextMenu } from "../context-menu/context-menu";
import { GlobalParams } from "./global-params";
import { IChartApi, ISeriesApi, SeriesType } from "lightweight-charts";
import { HorizontalLine } from "../horizontal-line/horizontal-line";
import { RayLine } from "../horizontal-line/ray-line";
import { VerticalLine } from "../vertical-line/vertical-line";
import { Zigzag } from "../zigzag/zigzag";
import { ABTrendLine } from "../ab-trendline/ab-trendline";


interface Icon {
    div: HTMLDivElement,
    group: SVGGElement,
    type: new (...args: any[]) => Drawing
}

declare const window: GlobalParams

export class ToolBox {
    private static readonly TREND_SVG: string = '<rect x="3.84" y="13.67" transform="matrix(0.7071 -0.7071 0.7071 0.7071 -5.9847 14.4482)" width="21.21" height="1.56"/><path d="M23,3.17L20.17,6L23,8.83L25.83,6L23,3.17z M23,7.41L21.59,6L23,4.59L24.41,6L23,7.41z"/><path d="M6,20.17L3.17,23L6,25.83L8.83,23L6,20.17z M6,24.41L4.59,23L6,21.59L7.41,23L6,24.41z"/>';
    private static readonly HORZ_SVG: string = '<rect x="4" y="14" width="9" height="1"/><rect x="16" y="14" width="9" height="1"/><path d="M11.67,14.5l2.83,2.83l2.83-2.83l-2.83-2.83L11.67,14.5z M15.91,14.5l-1.41,1.41l-1.41-1.41l1.41-1.41L15.91,14.5z"/>';
    private static readonly RAY_SVG: string = '<rect x="8" y="14" width="17" height="1"/><path d="M3.67,14.5l2.83,2.83l2.83-2.83L6.5,11.67L3.67,14.5z M7.91,14.5L6.5,15.91L5.09,14.5l1.41-1.41L7.91,14.5z"/>';
    private static readonly BOX_SVG: string = '<rect x="8" y="6" width="12" height="1"/><rect x="9" y="22" width="11" height="1"/><path d="M3.67,6.5L6.5,9.33L9.33,6.5L6.5,3.67L3.67,6.5z M7.91,6.5L6.5,7.91L5.09,6.5L6.5,5.09L7.91,6.5z"/><path d="M19.67,6.5l2.83,2.83l2.83-2.83L22.5,3.67L19.67,6.5z M23.91,6.5L22.5,7.91L21.09,6.5l1.41-1.41L23.91,6.5z"/><path d="M19.67,22.5l2.83,2.83l2.83-2.83l-2.83-2.83L19.67,22.5z M23.91,22.5l-1.41,1.41l-1.41-1.41l1.41-1.41L23.91,22.5z"/><path d="M3.67,22.5l2.83,2.83l2.83-2.83L6.5,19.67L3.67,22.5z M7.91,22.5L6.5,23.91L5.09,22.5l1.41-1.41L7.91,22.5z"/><rect x="22" y="9" width="1" height="11"/><rect x="6" y="9" width="1" height="11"/>';
    private static readonly VERT_SVG: string = ToolBox.RAY_SVG;
    private static readonly ZIGZAG_SVG: string = '<path d="M2,22 L9,8 L16,22 L23,8 L26,8 L18,24 L11,10 L4,24 Z"/>';
    private static readonly AB_TREND_SVG: string = '<path d="M2,22 L9,8 L16,22 L19,22 L12,8 L5,22 Z"/>'; // Simplified Zigzag for AB

    div: HTMLDivElement;
    private activeIcon: Icon | null = null;

    private buttons: HTMLDivElement[] = [];

    private _commandFunctions: Function[];
    private _handlerID: string;

    private _drawingTool: DrawingTool;

    constructor(handlerID: string, chart: IChartApi, series: ISeriesApi<SeriesType>, commandFunctions: Function[]) {
        this._handlerID = handlerID;
        this._commandFunctions = commandFunctions;
        this._drawingTool = new DrawingTool(chart, series, this, () => this.removeActiveAndSave());
        this.div = this._makeToolBox()
        new ContextMenu(this.saveDrawings, this._drawingTool);

        commandFunctions.push((event: KeyboardEvent) => {
            if (this._handlerID !== window.handlerInFocus) return false;

            if ((event.metaKey || event.ctrlKey) && event.code === 'KeyZ') {
                event.preventDefault();
                const drawingToDelete = this._drawingTool.drawings.pop();
                if (drawingToDelete) {
                    if (this._drawingTool.selectedDrawing === drawingToDelete) {
                        drawingToDelete.setSelected(false);
                    }
                    this._drawingTool.delete(drawingToDelete);
                    this.saveDrawings();
                }
                return true;
            }
            if (event.key === 'Backspace' || event.key === 'Delete') {
                if (window.textBoxFocused) return false;
                const selected = this._drawingTool.selectedDrawing;
                if (selected) {
                    event.preventDefault();
                    this._drawingTool.delete(selected);
                    this.saveDrawings();
                    return true;
                }
            }
            return false;
        });
    }

    toJSON() {
        // Exclude the chart attribute from serialization
        const { ...serialized} = this;
        return serialized;
    }

    private _makeToolBox() {
        let div = document.createElement('div')
        div.classList.add('toolbox');
        this.buttons.push(this._makeToolBoxElement(TrendLine, 'KeyT', ToolBox.TREND_SVG))
        this.buttons.push(this._makeToolBoxElement(HorizontalLine, 'KeyH', ToolBox.HORZ_SVG));
        this.buttons.push(this._makeToolBoxElement(RayLine, 'KeyR', ToolBox.RAY_SVG));
        this.buttons.push(this._makeToolBoxElement(Box, 'KeyB', ToolBox.BOX_SVG));
        this.buttons.push(this._makeToolBoxElement(VerticalLine, 'KeyV', ToolBox.VERT_SVG, true));
        this.buttons.push(this._makeToolBoxElement(Zigzag, 'KeyZ', ToolBox.ZIGZAG_SVG));
        this.buttons.push(this._makeToolBoxElement(ABTrendLine, 'KeyA', ToolBox.AB_TREND_SVG));
        for (const button of this.buttons) {
            div.appendChild(button);
        }
        return div
    }

    private _makeToolBoxElement(DrawingType: new (...args: any[]) => Drawing, keyCmd: string, paths: string, rotate=false) {
        const elem = document.createElement('div')
        elem.classList.add("toolbox-button");

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "29");
        svg.setAttribute("height", "29");

        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.innerHTML = paths
        group.setAttribute("fill", window.pane.color)

        svg.appendChild(group)
        elem.appendChild(svg);

        const icon: Icon = {div: elem, group: group, type: DrawingType}

        elem.addEventListener('click', () => this._onIconClick(icon));

        this._commandFunctions.push((event: KeyboardEvent) => {
            if (this._handlerID !== window.handlerInFocus) return false;

            if (event.altKey && event.code === keyCmd) {
                event.preventDefault()
                this._onIconClick(icon);
                return true
            }
            return false;
        })

        if (rotate == true) {
            svg.style.transform = 'rotate(90deg)';
            svg.style.transformBox = 'fill-box';
            svg.style.transformOrigin = 'center';
        }

        return elem
    }

    private _onIconClick(icon: Icon) {
        if (this.activeIcon) {

            this.activeIcon.div.classList.remove('active-toolbox-button');
            window.setCursor('crosshair');
            this._drawingTool?.stopDrawing()
            if (this.activeIcon === icon) {
                this.activeIcon = null
                return 
            }
        }
        this.activeIcon = icon
        this.activeIcon.div.classList.add('active-toolbox-button')
        window.setCursor('crosshair');
        this._drawingTool?.beginDrawing(this.activeIcon.type);
    }

    removeActiveAndSave = () => {
        window.setCursor('default');
        if (this.activeIcon) this.activeIcon.div.classList.remove('active-toolbox-button')
        this.activeIcon = null
        this.saveDrawings()
    }

    addNewDrawing(d: Drawing) {
        this._drawingTool.addNewDrawing(d);
    }

    clearDrawings() {
        this._drawingTool.clearDrawings();
    }

    saveDrawings = () => {
        const drawingMeta = []
        for (const d of this._drawingTool.drawings) {
            drawingMeta.push({
                type: d._type,
                points: d.points,
                options: d._options
            });
        }
        const string = JSON.stringify(drawingMeta);
        window.callbackFunction(`save_drawings${this._handlerID}_~_${string}`)
    }

    loadDrawings(drawings: any[]) { // TODO any
        drawings.forEach((d) => {
            switch (d.type) {
                case "Box":
                    this._drawingTool.addNewDrawing(new Box(d.points[0], d.points[1], d.options));
                    break;
                case "TrendLine":
                    this._drawingTool.addNewDrawing(new TrendLine(d.points[0], d.points[1], d.options));
                    break;
                case "HorizontalLine":
                    this._drawingTool.addNewDrawing(new HorizontalLine(d.points[0], d.options));
                    break;
                case "RayLine":
                    this._drawingTool.addNewDrawing(new RayLine(d.points[0], d.options));
                    break;
                case "VerticalLine":
                    this._drawingTool.addNewDrawing(new VerticalLine(d.points[0], d.options));
                    break;
                case "Zigzag":
                    const zigzag = new Zigzag(d.points[0], d.points[1], d.options);
                    for (let i = 2; i < d.points.length; i++) {
                        zigzag.points.push(d.points[i]);
                    }
                    this._drawingTool.addNewDrawing(zigzag);
                    break;
                case "ABTrendLine":
                    const abTrendLine = new ABTrendLine(d.points[0], d.points[1], d.options);
                    for (let i = 2; i < d.points.length; i++) {
                        abTrendLine.points.push(d.points[i]);
                    }
                    this._drawingTool.addNewDrawing(abTrendLine);
                    break;
            }
        })
    }

    public log(msg: string): void {
        if (window.callbackFunction) {
            window.callbackFunction(`log_${this._handlerID}_~_${msg}`);
        } else {
            console.log(msg);
        }
    }

    public requestTrendlineCustomStats(priceRange: number, barCount: number, startIndex: number, endIndex: number): void {
        if (window.callbackFunction) {
            const dataString = `${priceRange}---${barCount}---${startIndex}---${endIndex}`;
            window.callbackFunction(`calculate_trendline_custom_stats_${this._handlerID}_~_${dataString}`);
        } else {
            console.warn("window.callbackFunction is not defined. Cannot request custom trendline stats.");
        }
    }

    public receiveTrendlineCustomStats(jsonString: string): void {
        try {
            const customStats: { label: string, value: string }[] = JSON.parse(jsonString);
            const infoBox = TrendLine.getInfoBoxInstance();

            if (infoBox) {
                let htmlContent = '';
                if (customStats.length > 0) {
                    htmlContent += '<hr style="border-color: rgb(80,80,80); margin-top: 5px; margin-bottom: 3px; border-style: dashed;">';
                    customStats.forEach(stat => {
                        htmlContent += `<div style="padding: 1px 5px;">${stat.label}: ${stat.value}</div>`;
                    });
                }
                infoBox.updateCustomStats(htmlContent);
            } else {
                console.warn("TrendLine InfoBox instance not found while trying to receive custom stats.");
            }
        } catch (e) {
            console.error("Error processing custom trendline stats from Python:", e, jsonString);
            const infoBox = TrendLine.getInfoBoxInstance();
            if (infoBox) {
                infoBox.updateCustomStats('<div style="padding: 1px 5px; color: red;">Error loading custom stats.</div>');
            }
        }
    }

    public requestZigzagCustomStats(dataString: string): void {
        if (window.callbackFunction) {
            window.callbackFunction(`calculate_zigzag_custom_stats_${this._handlerID}_~_${dataString}`);
        } else {
            console.warn("window.callbackFunction is not defined. Cannot request custom zigzag stats.");
        }
    }

    public receiveZigzagCustomStats(jsonString: string): void {
        try {
            const customStats: { label: string, value: string }[] = JSON.parse(jsonString);
            const infoBox = Zigzag.getInfoBoxInstance();

            if (infoBox) {
                let htmlContent = '';
                if (customStats.length > 0) {
                    htmlContent += '<hr style="border-color: rgb(80,80,80); margin-top: 5px; margin-bottom: 3px; border-style: dashed;">';
                    customStats.forEach(stat => {
                        htmlContent += `<div style="padding: 1px 5px;">${stat.label}: ${stat.value}</div>`;
                    });
                }
                infoBox.updateCustomStats(htmlContent);
            } else {
                console.warn("Zigzag InfoBox instance not found while trying to receive custom stats.");
            }
        } catch (e) {
            console.error("Error processing custom zigzag stats from Python:", e, jsonString);
            const infoBox = Zigzag.getInfoBoxInstance();
            if (infoBox) {
                infoBox.updateCustomStats('<div style="padding: 1px 5px; color: red;">Error loading custom stats.</div>');
            }
        }
    }

    public requestABTrendLineCustomStats(dataString: string): void {
        if (window.callbackFunction) {
            window.callbackFunction(`calculate_ab_trendline_custom_stats_${this._handlerID}_~_${dataString}`);
        } else {
            console.warn("window.callbackFunction is not defined. Cannot request custom ab trendline stats.");
        }
    }

    public receiveABTrendLineCustomStats(jsonString: string): void {
        try {
            const customStats: { label: string, value: string }[] = JSON.parse(jsonString);
            const infoBox = ABTrendLine.getInfoBoxInstance();

            if (infoBox) {
                let htmlContent = '';
                if (customStats.length > 0) {
                    htmlContent += '<hr style="border-color: rgb(80,80,80); margin-top: 5px; margin-bottom: 3px; border-style: dashed;">';
                    customStats.forEach(stat => {
                        htmlContent += `<div style="padding: 1px 5px;">${stat.label}: ${stat.value}</div>`;
                    });
                }
                infoBox.updateCustomStats(htmlContent);
            } else {
                console.warn("ABTrendLine InfoBox instance not found while trying to receive custom stats.");
            }
        } catch (e) {
            console.error("Error processing custom ab trendline stats from Python:", e, jsonString);
            const infoBox = ABTrendLine.getInfoBoxInstance();
            if (infoBox) {
                infoBox.updateCustomStats('<div style="padding: 1px 5px; color: red;">Error loading custom stats.</div>');
            }
        }
    }
}
