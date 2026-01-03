import type p5 from "p5";
import type { CanvasDimensions, ScaledDimensions, Position } from "./types";

const GRID_SPACING = 20;

/**
 * Get the scaled dimensions of an image to fit the canvas
 */
export function getScaledImgDimensions(
    img: p5.Image,
    canvas: CanvasDimensions,
    useGridLayout = false,
    totalImages = 1
): ScaledDimensions {
    if (!useGridLayout || totalImages === 1) {
        return scaleSingleImage(img, canvas);
    }
    return scaleForGrid(img, canvas, totalImages);
}

function scaleSingleImage(img: p5.Image, canvas: CanvasDimensions): ScaledDimensions {
    const imgAspect = img.width / img.height;
    const canvasAspect = canvas.width / canvas.height;

    if (imgAspect > canvasAspect) {
        return {
            scaledWidth: canvas.width,
            scaledHeight: canvas.width / imgAspect
        };
    }
    return {
        scaledWidth: canvas.height * imgAspect,
        scaledHeight: canvas.height
    };
}

function scaleForGrid(img: p5.Image, canvas: CanvasDimensions, totalImages: number): ScaledDimensions {
    const { cols, rows } = getGridDimensions(totalImages);
    const maxWidth = (canvas.width - (cols - 1) * GRID_SPACING) / cols;
    const maxHeight = (canvas.height - (rows - 1) * GRID_SPACING) / rows;
    const scale = Math.min(maxWidth / img.width, maxHeight / img.height);

    return {
        scaledWidth: img.width * scale,
        scaledHeight: img.height * scale
    };
}

/**
 * Get x, y position for an image in grid layout
 */
export function getScaledXAndY(
    canvas: CanvasDimensions,
    index: number,
    totalImages: number
): Position {
    const { cols, rows } = getGridDimensions(totalImages);
    const maxWidth = (canvas.width - (cols - 1) * GRID_SPACING) / cols;
    const maxHeight = (canvas.height - (rows - 1) * GRID_SPACING) / rows;

    return {
        x: (index % cols) * (maxWidth + GRID_SPACING) + maxWidth / 2,
        y: Math.floor(index / cols) * (maxHeight + GRID_SPACING) + maxHeight / 2
    };
}

function getGridDimensions(totalImages: number): { cols: number; rows: number } {
    const cols = Math.ceil(Math.sqrt(totalImages));
    const rows = Math.ceil(totalImages / cols);
    return { cols, rows };
}
