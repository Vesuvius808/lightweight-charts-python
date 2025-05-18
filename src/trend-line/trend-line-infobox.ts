export class TrendLineInfoBox {
    private _box: HTMLDivElement;
    private _isVisible: boolean = false;

    constructor(container: HTMLElement) {
        this._box = document.createElement('div');
        this._box.style.position = 'absolute';
        this._box.style.display = 'none';
        this._box.style.padding = '8px';
        this._box.style.backgroundColor = 'rgba(30, 30, 30, 0.85)'; // Dark, semi-transparent
        this._box.style.color = 'rgb(220, 220, 220)'; // Light grey text
        this._box.style.border = '1px solid rgb(80, 80, 80)';
        this._box.style.borderRadius = '4px';
        this._box.style.zIndex = '1001'; // Ensure it's above chart elements but potentially below context menus
        this._box.style.fontSize = '12px';
        this._box.style.fontFamily = 'sans-serif';
        this._box.style.pointerEvents = 'none'; // So it doesn't interfere with mouse events on the chart

        container.appendChild(this._box);
    }

    public setContent(htmlContent: string): void {
        this._box.innerHTML = htmlContent;
    }

    public setPosition(x: number, y: number): void {
        // Adjust position slightly to be offset from the cursor
        this._box.style.left = (x + 15) + 'px';
        this._box.style.top = (y + 15) + 'px';
    }

    public show(): void {
        if (this._isVisible) return;
        this._box.style.display = 'block';
        this._isVisible = true;
    }

    public hide(): void {
        if (!this._isVisible) return;
        this._box.style.display = 'none';
        this._isVisible = false;
    }

    public isVisible(): boolean {
        return this._isVisible;
    }
} 