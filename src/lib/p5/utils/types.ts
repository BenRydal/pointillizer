import type p5 from "p5";
import type { ShapeType } from "../../stores/drawingConfig";

/**
 * Extend p5.MediaElement to include the get() method that exists at runtime
 * but is missing from @types/p5
 */
declare module "p5" {
    interface MediaElement {
        /** Get the current frame as a p5.Image */
        get(): p5.Image;
        /** Remove the element from the DOM */
        remove(): void;
    }
}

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
    isSelectiveColorEnabled: boolean;
    dominantColors: DominantColor[];
    colorTolerance: number;
}

/**
 * Represents a dominant color extracted from an image
 */
export interface DominantColor {
    r: number;
    g: number;
    b: number;
    enabled: boolean;
    percentage: number;
}
