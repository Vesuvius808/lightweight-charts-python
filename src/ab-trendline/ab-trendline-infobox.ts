export class ABTrendLineInfoBox {
    private _box: HTMLDivElement;
    private _isVisible: boolean = false;
    private _baseContentContainer: HTMLDivElement;
    private _customContentContainer: HTMLDivElement;

    constructor(container: HTMLElement) {
        this._box = document.createElement('div');
        this._box.style.position = 'absolute';
        this._box.style.display = 'none';
        this._box.style.padding = '0px'; // Padding will be handled by inner div or content itself
        this._box.style.backgroundColor = 'rgba(30, 30, 30, 0.85)';
        this._box.style.color = 'rgb(220, 220, 220)';
        this._box.style.border = '1px solid rgb(80, 80, 80)';
        this._box.style.borderRadius = '4px';
        this._box.style.zIndex = '1001';
        this._box.style.fontSize = '12px';
        this._box.style.fontFamily = 'sans-serif';
        this._box.style.pointerEvents = 'none';

        // Clear any predefined content and set up containers
        this._box.innerHTML = ''; 

        this._baseContentContainer = document.createElement('div');
        this._box.appendChild(this._baseContentContainer);

        this._customContentContainer = document.createElement('div');
        // Custom styles for the custom content part, if needed, e.g., for a separator that's always there
        this._box.appendChild(this._customContentContainer);

        container.appendChild(this._box);
    }

    public setBaseContent(htmlContent: string): void {
        this._baseContentContainer.innerHTML = htmlContent;
    }

    public updateCustomStats(htmlContent: string): void {
        this._customContentContainer.innerHTML = htmlContent;
    }

    public setPosition(x: number, y: number): void {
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