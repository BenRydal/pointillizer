import type p5 from "p5";
import type { PointillizeConfig } from "./types";
import { getScaledImgDimensions, getScaledXAndY, getDeleteButtonPosition, DELETE_BUTTON_SIZE } from "./scaling";
import { drawShape } from "./shapes";
import { shouldDrawPixel } from "./colorExtraction";

/**
 * Draw pointillized dots on an image
 */
export function drawPointillizedImage(
    p: p5,
    image: p5.Image,
    config: PointillizeConfig,
    index: number,
    totalImages: number,
    isFrameView = false
): void {
    const canvas = { width: p.width, height: p.height };
    const { scaledWidth, scaledHeight } = getScaledImgDimensions(image, canvas, isFrameView, totalImages);
    const { x, y } = getScaledXAndY(canvas, index, totalImages);

    image.loadPixels();

    const { dominantColors, colorTolerance, isSelectiveColorEnabled } = config;
    const filterEnabled = isSelectiveColorEnabled && dominantColors.length > 0;

    // Increase sample rate when filtering to maintain visual density
    const samplesPerFrame = config.animationSpeed * (filterEnabled ? 3 : 1);

    for (let i = 0; i < samplesPerFrame; i++) {
        const px = Math.floor(p.random(image.width));
        const py = Math.floor(p.random(image.height));
        const idx = 4 * (py * image.width + px);
        const r = image.pixels[idx];
        const g = image.pixels[idx + 1];
        const b = image.pixels[idx + 2];
        const a = image.pixels[idx + 3];

        if (filterEnabled && !shouldDrawPixel(r, g, b, dominantColors, colorTolerance)) {
            continue;
        }

        const xPos = p.map(px, 0, image.width, x - scaledWidth / 2, x + scaledWidth / 2);
        const yPos = p.map(py, 0, image.height, y - scaledHeight / 2, y + scaledHeight / 2);

        drawShape(p, config.shape, xPos, yPos, config.dotSize, [r, g, b, a]);
    }
}

/**
 * Draw spotlight effect revealing the original image
 */
export function drawSpotLightImage(p: p5, img: p5.Image, radius: number): void {
    const canvas = { width: p.width, height: p.height };
    const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, canvas);

    p.drawingContext.save();
    p.drawingContext.beginPath();
    p.drawingContext.arc(p.mouseX, p.mouseY, radius, 0, Math.PI * 2);
    p.drawingContext.clip();
    p.image(img, p.width / 2, p.height / 2, scaledWidth, scaledHeight);
    p.drawingContext.restore();
}

/**
 * Draw outline around an image in grid view
 */
export function drawImageOutline(
    p: p5,
    image: p5.Image,
    index: number,
    totalImages: number,
    isFrameView = false
): void {
    const canvas = { width: p.width, height: p.height };
    const { scaledWidth, scaledHeight } = getScaledImgDimensions(image, canvas, isFrameView, totalImages);
    const { x, y } = getScaledXAndY(canvas, index, totalImages);

    p.noFill();
    p.stroke(0);
    p.strokeWeight(3);
    p.rectMode(p.CORNER);
    p.rect(x - scaledWidth / 2, y - scaledHeight / 2, scaledWidth, scaledHeight);
    p.noStroke();
    p.rectMode(p.CENTER);
}

/**
 * Draw a single image centered on canvas
 */
export function drawSingleImage(p: p5, image: p5.Image | null): void {
    if (!image) return;

    const canvas = { width: p.width, height: p.height };
    const { scaledWidth, scaledHeight } = getScaledImgDimensions(image, canvas);
    p.image(image, p.width / 2, p.height / 2, scaledWidth, scaledHeight);
}

/**
 * Draw delete buttons on all frames in grid view
 */
export function drawFrameDeleteButtons(p: p5, frames: p5.Image[]): void {
    const canvas = { width: p.width, height: p.height };

    frames.forEach((img, i) => {
        const { x, y } = getDeleteButtonPosition(img, canvas, i, frames.length);

        // Circular background
        p.fill(0, 0, 0, 180);
        p.noStroke();
        p.ellipse(x, y, DELETE_BUTTON_SIZE, DELETE_BUTTON_SIZE);

        // X icon
        p.stroke(255);
        p.strokeWeight(2);
        const offset = 5;
        p.line(x - offset, y - offset, x + offset, y + offset);
        p.line(x + offset, y - offset, x - offset, y + offset);
    });
}
