import type p5 from "p5";
import { drawingConfig, startLoading, stopLoading } from "../../stores/drawingConfig";
import { toastStore } from "../../stores/toastStore";
import { extractDominantColors } from "./colorExtraction";
// Import type extensions for p5.MediaElement
import "./types";

const MAX_IMAGE_DIMENSION = 2048;
const LOAD_TIMEOUT_MS = 15000;

/**
 * Downsample an image if it exceeds max dimension
 */
function downsampleImage(img: p5.Image): void {
    if (img.width > MAX_IMAGE_DIMENSION || img.height > MAX_IMAGE_DIMENSION) {
        const scale = MAX_IMAGE_DIMENSION / Math.max(img.width, img.height);
        img.resize(Math.floor(img.width * scale), Math.floor(img.height * scale));
    }
}

/**
 * Load an image with automatic downsampling
 */
export function loadAndSetImage(p: p5, path: string, onSuccess: () => void): void {
    const loadId = startLoading();

    const timeout = setTimeout(() => {
        stopLoading(loadId);
        toastStore.error("Image loading timed out. Please try again.");
    }, LOAD_TIMEOUT_MS);

    p.loadImage(
        path,
        (img: p5.Image) => {
            clearTimeout(timeout);
            downsampleImage(img);
            const dominantColors = extractDominantColors(img);
            drawingConfig.update((state) => ({
                ...state,
                imageElement: img,
                dominantColors,
                isSelectiveColorEnabled: false,
            }));
            stopLoading(loadId);
            onSuccess();
        },
        () => {
            clearTimeout(timeout);
            stopLoading(loadId);
            toastStore.error("Error loading image. Please use a valid PNG or JPG file.");
        }
    );
}

const THUMBNAIL_MAX = 1024;

/**
 * Create a downsampled thumbnail copy of an image
 */
export function createThumbnail(img: p5.Image): p5.Image {
    const copy = img.get();
    if (copy.width > THUMBNAIL_MAX || copy.height > THUMBNAIL_MAX) {
        const scale = THUMBNAIL_MAX / Math.max(copy.width, copy.height);
        copy.resize(Math.floor(copy.width * scale), Math.floor(copy.height * scale));
    }
    return copy;
}

/**
 * Load an image and add it directly to the frame array
 */
export function loadAndAddToFrameArray(p: p5, path: string): void {
    p.loadImage(
        path,
        (img: p5.Image) => {
            downsampleImage(img);
            const thumbnail = createThumbnail(img);
            drawingConfig.update((state) => ({
                ...state,
                imageFrameArray: [...state.imageFrameArray, thumbnail],
            }));
        },
        () => {
            toastStore.error("Error loading image. Please use a valid PNG or JPG file.");
        }
    );
}

/**
 * Clear the current image and reset color filter
 */
export function clearImage(): void {
    drawingConfig.update((state) => ({
        ...state,
        imageElement: null,
        dominantColors: [],
        isSelectiveColorEnabled: false,
    }));
}

/**
 * Clean up a video element and return null
 */
export function cleanupVideoElement(videoElement: p5.MediaElement | null): null {
    if (videoElement) {
        try {
            const elt = videoElement.elt as HTMLVideoElement;
            if (elt) {
                elt.pause();
                elt.currentTime = 0;
            }
            videoElement.remove();
        } catch {
            // Ignore cleanup errors
        }
    }
    return null;
}

/**
 * Reset video playback to beginning
 */
export function resetVideoPlayback(videoElement: HTMLVideoElement | null): void {
    if (videoElement) {
        videoElement.currentTime = 0;
        videoElement.pause();
    }
}
