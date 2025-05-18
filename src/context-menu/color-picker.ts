import { Drawing } from "../drawing/drawing";
import { DrawingOptions } from "../drawing/options";
import { GlobalParams } from "../general/global-params";

declare const window: GlobalParams;


export class ColorPicker {
    private static readonly colors = [
        '#EBB0B0','#E9CEA1','#E5DF80','#ADEB97','#A3C3EA','#D8BDED',
        '#E15F5D','#E1B45F','#E2D947','#4BE940','#639AE1','#D7A0E8',
        '#E42C2A','#E49D30','#E7D827','#3CFF0A','#3275E4','#B06CE3',
        '#F3000D','#EE9A14','#F1DA13','#2DFC0F','#1562EE','#BB00EF',
        '#B50911','#E3860E','#D2BD11','#48DE0E','#1455B4','#6E009F',
        '#7C1713','#B76B12','#8D7A13','#479C12','#165579','#51007E',
    ]

    public _div: HTMLDivElement;
    private saveDrawings: Function;

    private opacity: number = 0;
    private _opacitySlider: HTMLInputElement;
    private _opacityLabel: HTMLDivElement;
    private _hexInput: HTMLInputElement;
    private rgba: number[] | undefined;

    constructor(saveDrawings: Function,
        private colorOption: keyof DrawingOptions,
    ) {
        this.saveDrawings = saveDrawings

        this._div = document.createElement('div');
        this._div.classList.add('color-picker');

        let colorPicker = document.createElement('div')
        colorPicker.style.margin = '10px'
        colorPicker.style.display = 'flex'
        colorPicker.style.flexWrap = 'wrap'

        ColorPicker.colors.forEach((color) => colorPicker.appendChild(this.makeColorBox(color)))

        let separator = document.createElement('div')
        separator.style.backgroundColor = window.pane.borderColor
        separator.style.height = '1px'
        separator.style.width = '130px'

        let hexInputDiv = document.createElement('div')
        hexInputDiv.style.margin = '10px'
        hexInputDiv.style.display = 'flex'
        hexInputDiv.style.alignItems = 'center'

        let hexLabel = document.createElement('span')
        hexLabel.innerText = 'Hex:'
        hexLabel.style.color = 'lightgray'
        hexLabel.style.fontSize = '12px'
        hexLabel.style.marginRight = '5px'
        hexInputDiv.appendChild(hexLabel)

        this._hexInput = document.createElement('input')
        this._hexInput.type = 'text'
        this._hexInput.placeholder = '#RRGGBB'
        this._hexInput.style.width = '70px'
        this._hexInput.style.backgroundColor = window.pane.backgroundColor
        this._hexInput.style.color = window.pane.color
        this._hexInput.style.border = `1px solid ${window.pane.borderColor}`
        this._hexInput.style.padding = '2px'
        hexInputDiv.appendChild(this._hexInput)
        
        const applyCustomHex = () => {
            const hexValue = this._hexInput.value.trim()
            if (this.isValidHex(hexValue)) {
                const rgb = this.hexToRgb(hexValue)
                if (rgb) {
                    this.rgba = [rgb.r, rgb.g, rgb.b, this.opacity]
                    this.updateColor(true)
                }
            } else {
                this._hexInput.style.borderColor = 'red'
                setTimeout(() => { this._hexInput.style.borderColor = window.pane.borderColor }, 1000)
            }
        }
        this._hexInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                applyCustomHex()
            }
        })
        this._hexInput.addEventListener('blur', applyCustomHex)
        this._div.appendChild(hexInputDiv)

        let separator2 = document.createElement('div')
        separator2.style.backgroundColor = window.pane.borderColor
        separator2.style.height = '1px'
        separator2.style.width = '130px'
        separator2.style.margin = '5px 0'
        this._div.appendChild(separator2)

        let opacity = document.createElement('div')
        opacity.style.margin = '10px'

        let opacityText = document.createElement('div')
        opacityText.style.color = 'lightgray'
        opacityText.style.fontSize = '12px'
        opacityText.innerText = 'Opacity'

        this._opacityLabel = document.createElement('div')
        this._opacityLabel.style.color = 'lightgray'
        this._opacityLabel.style.fontSize = '12px'

        this._opacitySlider = document.createElement('input')
        this._opacitySlider.type = 'range'
        this._opacitySlider.min = '0'
        this._opacitySlider.max = '100'
        this._opacitySlider.value = (this.opacity*100).toString();
        this._opacityLabel.innerText = this._opacitySlider.value+'%'
        this._opacitySlider.oninput = () => {
            this._opacityLabel.innerText = this._opacitySlider.value+'%'
            this.opacity = parseInt(this._opacitySlider.value)/100
            if(this.rgba && this.rgba.length >=3) {
                this.rgba[3] = this.opacity;
            }
            this.updateColor()
        }

        opacity.appendChild(opacityText)
        opacity.appendChild(this._opacitySlider)
        opacity.appendChild(this._opacityLabel)

        this._div.appendChild(colorPicker)
        this._div.appendChild(separator)
        this._div.appendChild(opacity)
        window.containerDiv.appendChild(this._div)

    }

    private isValidHex(hex: string): boolean {
        return /^#([0-9A-F]{3}){1,2}$/i.test(hex);
    }

    private hexToRgb(hex: string): { r: number, g: number, b: number } | null {
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (_m, r, g, b) => r + r + g + g + b + b);
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    private _updateOpacitySlider() {
        this._opacitySlider.value = (this.opacity*100).toString();
        this._opacityLabel.innerText = this._opacitySlider.value+'%';
    }

    makeColorBox(color: string) {
        const box = document.createElement('div')
        box.style.width = '18px'
        box.style.height = '18px'
        box.style.borderRadius = '3px'
        box.style.margin = '3px'
        box.style.boxSizing = 'border-box'
        box.style.backgroundColor = color

        box.addEventListener('mouseover', () => box.style.border = '2px solid lightgray')
        box.addEventListener('mouseout', () => box.style.border = 'none')

        const rgba = ColorPicker.extractRGBA(color)
        box.addEventListener('click', () => {
            if (rgba && rgba.length >= 3) {
                this.rgba = [rgba[0], rgba[1], rgba[2], this.opacity];
                this.updateColor();
            }
        })
        return box
    }

    private static extractRGBA(anyColor: string) {
        const dummyElem = document.createElement('div');
        dummyElem.style.color = anyColor;
        document.body.appendChild(dummyElem);
        const computedColor = getComputedStyle(dummyElem).color;
        document.body.removeChild(dummyElem);
        const rgbMatch = computedColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d\.]+))?\)/);
        if (rgbMatch) {
            return [
                parseInt(rgbMatch[1]),
                parseInt(rgbMatch[2]),
                parseInt(rgbMatch[3]),
                rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1
            ];
        }
        return undefined;
    }

    updateColor(fromHexInput: boolean = false) {
        if (!Drawing.lastHoveredObject || !this.rgba || this.rgba.length < 4) return;

        const colorToApply = `rgba(${this.rgba[0]}, ${this.rgba[1]}, ${this.rgba[2]}, ${this.rgba[3]})`;
        Drawing.lastHoveredObject.applyOptions({ [this.colorOption]: colorToApply });
        this.saveDrawings();

        if (!fromHexInput) {
            const r = this.rgba[0].toString(16).padStart(2, '0');
            const g = this.rgba[1].toString(16).padStart(2, '0');
            const b = this.rgba[2].toString(16).padStart(2, '0');
            this._hexInput.value = `#${r}${g}${b}`.toUpperCase();
        }
    }
    openMenu(rect: DOMRect) {
        if (!Drawing.lastHoveredObject) return;
        const currentDrawingColor = Drawing.lastHoveredObject._options[this.colorOption] as string;
        const extractedRgba = ColorPicker.extractRGBA(currentDrawingColor);

        if (extractedRgba && extractedRgba.length === 4) {
            this.rgba = [...extractedRgba];
            this.opacity = extractedRgba[3];
            const r = extractedRgba[0].toString(16).padStart(2, '0');
            const g = extractedRgba[1].toString(16).padStart(2, '0');
            const b = extractedRgba[2].toString(16).padStart(2, '0');
            this._hexInput.value = `#${r}${g}${b}`.toUpperCase();
        } else {
            this.rgba = [128, 128, 128, 1];
            this.opacity = 1;
            this._hexInput.value = '#808080';
        }
        this._updateOpacitySlider();
        this._div.style.top = (rect.top-30)+'px'
        this._div.style.left = rect.right+'px'
        this._div.style.display = 'flex'

        setTimeout(() => document.addEventListener('mousedown', (event: MouseEvent) => {
            if (!this._div.contains(event.target as Node)) {
                this.closeMenu()
            }
        }), 10)
    }
    closeMenu() {
        document.body.removeEventListener('click', this.closeMenu)
        this._div.style.display = 'none'
    }
}