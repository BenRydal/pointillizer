import type p5 from "p5";
import { get } from "svelte/store";
import { drawingConfig } from "../../stores/drawingConfig";
import { getScaledImgDimensions, getScaledXAndY } from "./scaling";

const THUMBNAIL_MAX = 1024;

/**
 * Create a downsampled thumbnail of an image for memory efficiency
 */
export function createThumbnail(img: p5.Image): p5.Image {
    const frameImage = img.get(); // create a copy
    if (frameImage.width > THUMBNAIL_MAX || frameImage.height > THUMBNAIL_MAX) {
        const scale = THUMBNAIL_MAX / Math.max(frameImage.width, frameImage.height);
        frameImage.resize(Math.floor(frameImage.width * scale), Math.floor(frameImage.height * scale));
    }
    return frameImage;
}

/**
 * Add an image to the frame array (with automatic thumbnail creation)
 */
export function appendFrame(currentImage: p5.Image | null, onComplete?: () => void): void {
    if (!currentImage) return;

    const frameImage = createThumbnail(currentImage);

    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: [...(state.imageFrameArray || []), frameImage],
    }));

    const config = get(drawingConfig);
    if (config.isFrameView && onComplete) {
        onComplete();
    }
}

/**
 * Remove the last frame from the array
 */
export function clearLastFrame(): void {
    drawingConfig.update((state) => {
        const updatedArray = state.imageFrameArray && state.imageFrameArray.length > 0
            ? state.imageFrameArray.slice(0, -1)
            : [];
        return {
            ...state,
            imageFrameArray: updatedArray,
        };
    });
}

/**
 * Clear all frames from the array
 */
export function clearAllFrames(): void {
    drawingConfig.update((state) => ({
        ...state,
        imageFrameArray: [],
    }));
}

/**
 * Draw all frames in grid layout
 */
export function drawFrameImages(p: p5): void {
    const config = get(drawingConfig);
    const images = config.imageFrameArray;

    if (images && images.length > 0) {
        const canvas = { width: p.width, height: p.height };
        const totalImages = images.length;

        images.forEach((img, index) => {
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, canvas, true, totalImages);
            const { x, y } = getScaledXAndY(canvas, index, totalImages);
            p.image(img, x, y, scaledWidth, scaledHeight);
        });
    }
}
