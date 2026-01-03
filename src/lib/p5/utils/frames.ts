import type p5 from "p5";
import { get } from "svelte/store";
import { drawingConfig } from "../../stores/drawingConfig";
import { getScaledImgDimensions, getScaledXAndY, getDeleteButtonPosition, DELETE_BUTTON_SIZE } from "./scaling";
import type { CanvasDimensions } from "./types";

const THUMBNAIL_MAX = 1024;

/**
 * Create a downsampled copy of an image
 */
function createThumbnail(img: p5.Image): p5.Image {
    const copy = img.get();
    if (copy.width > THUMBNAIL_MAX || copy.height > THUMBNAIL_MAX) {
        const scale = THUMBNAIL_MAX / Math.max(copy.width, copy.height);
        copy.resize(Math.floor(copy.width * scale), Math.floor(copy.height * scale));
    }
    return copy;
}

/**
 * Add an image to the frame array
 */
export function appendFrame(image: p5.Image | null, onComplete?: () => void): void {
    if (!image) return;

    const thumbnail = createThumbnail(image);

    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: [...state.imageFrameArray, thumbnail],
    }));

    if (onComplete && get(drawingConfig).isFrameView) {
        onComplete();
    }
}

/**
 * Remove the last frame
 */
export function clearLastFrame(): void {
    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: state.imageFrameArray.slice(0, -1),
    }));
}

/**
 * Delete a frame at a specific index
 */
export function deleteFrameAtIndex(index: number): void {
    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: state.imageFrameArray.filter((_, i) => i !== index),
    }));
}

/**
 * Clear all frames
 */
export function clearAllFrames(): void {
    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: [],
    }));
}

/**
 * Draw all frames in grid layout (resolved/final view)
 */
export function drawFrameImages(p: p5): void {
    const { imageFrameArray } = get(drawingConfig);
    if (!imageFrameArray.length) return;

    const canvas = { width: p.width, height: p.height };
    const total = imageFrameArray.length;

    imageFrameArray.forEach((img, i) => {
        const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, canvas, true, total);
        const { x, y } = getScaledXAndY(canvas, i, total);
        p.image(img, x, y, scaledWidth, scaledHeight);
    });
}

/**
 * Get index of frame whose delete button was clicked, or -1 if none
 */
export function getClickedDeleteButtonIndex(
    mouseX: number,
    mouseY: number,
    frames: p5.Image[],
    canvas: CanvasDimensions
): number {
    const clickRadius = DELETE_BUTTON_SIZE / 2 + 4;

    for (let i = 0; i < frames.length; i++) {
        const { x, y } = getDeleteButtonPosition(frames[i], canvas, i, frames.length);
        const dist = Math.hypot(mouseX - x, mouseY - y);
        if (dist <= clickRadius) return i;
    }
    return -1;
}
