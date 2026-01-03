import type p5 from "p5";
import { drawingConfig } from "../../stores/drawingConfig";

const MAX_IMAGE_DIMENSION = 2048;

/**
 * Downsample an image if it exceeds the max dimension
 */
export function downsampleImage(img: p5.Image, maxDimension: number = MAX_IMAGE_DIMENSION): void {
    if (img.width > maxDimension || img.height > maxDimension) {
        const scale = maxDimension / Math.max(img.width, img.height);
        img.resize(Math.floor(img.width * scale), Math.floor(img.height * scale));
    }
}

/**
 * Load and set an image with automatic downsampling
 */
export function loadAndSetImage(
    p: p5,
    imagePath: string,
    onSuccess: () => void,
    onError?: (e: Event) => void
): void {
    console.log("Loading image from path:", imagePath);
    p.loadImage(
        imagePath,
        (p5Img: p5.Image) => {
            downsampleImage(p5Img);
            drawingConfig.update((state) => ({
                ...state,
                imageElement: p5Img,
            }));
            onSuccess();
        },
        (e) => {
            if (onError) {
                onError(e);
            } else {
                alert("Error loading image file. Please make sure it is correctly formatted as a PNG or JPG image file.");
                console.log(e);
            }
        }
    );
}

/**
 * Clear the current image from the store
 */
export function clearImage(): void {
    drawingConfig.update((state) => ({
        ...state,
        imageElement: null,
    }));
}

/**
 * Reset video time in the store
 */
export function resetVideoTime(): void {
    drawingConfig.update((state) => ({
        ...state,
        videoTime: 0,
    }));
}

/**
 * Clean up a video element
 */
export function cleanupVideoElement(videoElement: p5.Element | null): null {
    if (videoElement) {
        console.log("Cleaning up previous video element");
        try {
            const videoElt = (videoElement as any).elt;
            if (videoElt) {
                videoElt.pause();
                videoElt.currentTime = 0;
            }
            (videoElement as any).remove();
        } catch (e) {
            console.warn("Error cleaning up previous video:", e);
        }
    }
    return null;
}

/**
 * Reset video playback to beginning
 */
export function resetVideoPlayback(videoHtmlElement: HTMLVideoElement | null): void {
    if (videoHtmlElement) {
        videoHtmlElement.currentTime = 0;
        videoHtmlElement.pause();
    }
}
