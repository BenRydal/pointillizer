import { writable, derived } from "svelte/store";
import type p5 from "p5";
import type { DominantColor } from "../p5/utils/types";

export type ShapeType = "circle" | "circleOutlined" | "square" | "squareOutlined" | "plus" | "slash";

export type AppMode =
    | "empty" // No media loaded
    | "image-running" // Image loaded, animation running
    | "image-paused" // Image loaded, animation paused
    | "video-preview" // Video loaded, showing raw video (not pointillized)
    | "video-running" // Video pointillizing, animation running
    | "video-paused"; // Video pointillizing, animation paused

interface DrawingConfig {
    mode: AppMode;
    isLoading: boolean; // True while loading image/video
    animationSpeed: number;
    dotSize: number;
    highlightSize: number;
    isVideoPlaying: boolean; // HTML video element play state
    imageElement: p5.Image | null;
    imageFrameArray: p5.Image[];
    isFrameView: boolean;
    isRevealImage: boolean;
    shape: ShapeType;
    dominantColors: DominantColor[];
    isSelectiveColorEnabled: boolean;
    colorTolerance: number;
}

const defaultConfig: DrawingConfig = {
    mode: "empty",
    isLoading: false,
    animationSpeed: 5,
    dotSize: 10,
    highlightSize: 50,
    isVideoPlaying: false,
    imageElement: null,
    imageFrameArray: [],
    isFrameView: false,
    isRevealImage: false,
    shape: "circle",
    dominantColors: [],
    isSelectiveColorEnabled: false,
    colorTolerance: 50,
};

export const drawingConfig = writable<DrawingConfig>(defaultConfig);

// Derived stores for cleaner component access
export const isPaused = derived(drawingConfig, ($c) => $c.mode.endsWith("-paused"));

export const isAnimating = derived(drawingConfig, ($c) => $c.mode.endsWith("-running") || $c.mode.endsWith("-paused"));

export const isVideoPointillizing = derived(
    drawingConfig,
    ($c) => $c.mode === "video-running" || $c.mode === "video-paused"
);

// Helper functions for state transitions
export function setMode(mode: AppMode) {
    drawingConfig.update((s) => ({ ...s, mode }));
}

export function togglePause() {
    drawingConfig.update((s) => {
        if (s.mode === "empty" || s.mode === "video-preview") return s;
        const newMode = s.mode.endsWith("-paused")
            ? (s.mode.replace("-paused", "-running") as AppMode)
            : (s.mode.replace("-running", "-paused") as AppMode);
        return { ...s, mode: newMode };
    });
}

// Loading state - loadId prevents stale loads from clearing the spinner
let currentLoadId = 0;

export function startLoading(): number {
    currentLoadId++;
    drawingConfig.update((s) => ({ ...s, isLoading: true }));
    return currentLoadId;
}

export function stopLoading(loadId: number) {
    if (loadId === currentLoadId) {
        drawingConfig.update((s) => ({ ...s, isLoading: false }));
    }
}
