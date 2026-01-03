import type p5 from "p5";
import type { PointillizeConfig } from "./types";
import { getScaledImgDimensions, getScaledXAndY } from "./scaling";
import { drawShape } from "./shapes";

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

    for (let i = 0; i < config.animationSpeed; i++) {
        const px = Math.floor(p.random(image.width));
        const py = Math.floor(p.random(image.height));
        const idx = 4 * (py * image.width + px);
        const color = [
            image.pixels[idx],
            image.pixels[idx + 1],
            image.pixels[idx + 2],
            image.pixels[idx + 3]
        ];

        const xPos = p.map(px, 0, image.width, x - scaledWidth / 2, x + scaledWidth / 2);
        const yPos = p.map(py, 0, image.height, y - scaledHeight / 2, y + scaledHeight / 2);

        drawShape(p, config.shape, xPos, yPos, config.dotSize, color);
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
