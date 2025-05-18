export class TrendLineInfoBox {
    private _box: HTMLDivElement;
    private _isVisible: boolean = false;
    private _baseContent: string = ''; // To store the initial content before custom stats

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
        this._baseContent = htmlContent; // Save the base content
        this._box.innerHTML = htmlContent;
    }

    public appendContent(htmlToAppend: string, className?: string): void {
        if (!this._isVisible) return; // Don't append if not visible
        if (className) {
            const span = document.createElement('span');
            span.classList.add(className);
            span.innerHTML = htmlToAppend; // htmlToAppend is expected to be simple text here or safe HTML
            this._box.appendChild(span);
        } else {
            this._box.innerHTML += htmlToAppend; // For direct HTML string appends
        }
    }

    public clearCustomContent(): void {
        this._box.querySelectorAll('.custom-stat-item').forEach(el => el.remove());
        // Or, more simply, if custom stats are always appended after base content:
        // this._box.innerHTML = this._baseContent;
    }
    
    // Using the simpler reset for now, assuming custom stats are always last.
    public resetToBaseContent(): void {
        if (this._baseContent) {
            this._box.innerHTML = this._baseContent;
        }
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