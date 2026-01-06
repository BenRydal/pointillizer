import type p5 from "p5";
import { get } from "svelte/store";
import { drawingConfig } from "../../stores/drawingConfig";
import { getScaledImgDimensions, getScaledXAndY, getDeleteButtonPosition, DELETE_BUTTON_SIZE } from "./scaling";
import { createThumbnail } from "./media";
import type { CanvasDimensions } from "./types";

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
 * Delete a frame at a specific index. Exits frame view and resets mode if last frame deleted.
 */
export function deleteFrameAtIndex(index: number): void {
    drawingConfig.update((state) => {
        const newFrameArray = state.imageFrameArray.filter((_, i) => i !== index);
        const deletedLastFrame = newFrameArray.length === 0;
        const hasVideo = state.mode.startsWith("video");
        const hasImage = state.imageElement !== null;
        const shouldResetMode = deletedLastFrame && !hasImage && !hasVideo;

        return {
            ...state,
            imageFrameArray: newFrameArray,
            isFrameView: deletedLastFrame ? false : state.isFrameView,
            mode: shouldResetMode ? "empty" : state.mode,
        };
    });
}

/**
 * Clear all frames. Exits frame view and resets mode if no other media is loaded.
 */
export function clearAllFrames(): void {
    drawingConfig.update((state) => {
        const hasImage = state.imageElement !== null;
        const hasVideo = state.mode.startsWith("video");
        const shouldResetMode = !hasImage && !hasVideo;

        return {
            ...state,
            imageFrameArray: [],
            isFrameView: false,
            mode: shouldResetMode ? "empty" : state.mode,
        };
    });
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
