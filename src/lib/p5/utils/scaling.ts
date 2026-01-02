import type p5 from "p5";

interface CanvasDimensions {
    width: number;
    height: number;
}

interface ScaledDimensions {
    scaledWidth: number;
    scaledHeight: number;
}

interface Position {
    x: number;
    y: number;
}

/**
 * Get the scaled dimensions of an image, considering grid layout
 */
export function getScaledImgDimensions(
    img: p5.Image,
    canvas: CanvasDimensions,
    useGridLayout = false,
    totalImages = 1
): ScaledDimensions {
    let scaledWidth: number;
    let scaledHeight: number;
    const imgAspectRatio = img.width / img.height;
    const screenAspectRatio = canvas.width / canvas.height;

    if (!useGridLayout || totalImages === 1) {
        // Single-image scaling
        if (imgAspectRatio > screenAspectRatio) {
            scaledWidth = canvas.width;
            scaledHeight = canvas.width / imgAspectRatio;
        } else {
            scaledWidth = canvas.height * imgAspectRatio;
            scaledHeight = canvas.height;
        }
    } else {
        // Grid layout
        const cols = Math.ceil(Math.sqrt(totalImages));
        const rows = Math.ceil(totalImages / cols);
        const spacing = 20;

        const maxImgWidth = (canvas.width - (cols - 1) * spacing) / cols;
        const maxImgHeight = (canvas.height - (rows - 1) * spacing) / rows;

        const scaleFactor = Math.min(maxImgWidth / img.width, maxImgHeight / img.height);
        scaledWidth = img.width * scaleFactor;
        scaledHeight = img.height * scaleFactor;
    }

    return { scaledWidth, scaledHeight };
}

/**
 * Get the x, y positioning for each image, based on its index and grid layout
 */
export function getScaledXAndY(
    canvas: CanvasDimensions,
    index: number,
    totalImages: number
): Position {
    const cols = Math.ceil(Math.sqrt(totalImages));
    const rows = Math.ceil(totalImages / cols);
    const spacing = 20;

    const maxImgWidth = (canvas.width - (cols - 1) * spacing) / cols;
    const maxImgHeight = (canvas.height - (rows - 1) * spacing) / rows;

    const colIndex = index % cols;
    const rowIndex = Math.floor(index / cols);

    const x = colIndex * (maxImgWidth + spacing) + maxImgWidth / 2;
    const y = rowIndex * (maxImgHeight + spacing) + maxImgHeight / 2;

    return { x, y };
}
