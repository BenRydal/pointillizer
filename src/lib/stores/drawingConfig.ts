import { writable } from "svelte/store";
import type p5 from "p5";
import type { DominantColor } from "../p5/utils/types";

export type ShapeType = "circle" | "circleOutlined" | "square" | "squareOutlined" | "plus" | "slash";

interface DrawingConfig {
    isVideoPointillize: boolean;
    animationSpeed: number;
    dotSize: number;
    highlightSize: number;
    isVideoPlaying: boolean;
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
    isVideoPointillize: false,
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
