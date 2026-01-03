import type { ShapeType } from "../../stores/drawingConfig";

export interface CanvasDimensions {
    width: number;
    height: number;
}

export interface ScaledDimensions {
    scaledWidth: number;
    scaledHeight: number;
}

export interface Position {
    x: number;
    y: number;
}

export interface PointillizeConfig {
    animationSpeed: number;
    dotSize: number;
    shape: ShapeType;
}
