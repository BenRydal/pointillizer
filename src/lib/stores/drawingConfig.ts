import { writable } from "svelte/store";
import type p5 from "p5";
export type ShapeType = "circle" | "circleOutlined" | "square" | "squareOutlined" | "plus" | "slash";

interface DrawingConfig {
    isResolve: boolean;
    isVideoPointillize: boolean;
    animationSpeed: number;
    dotSize: number;
    highlightSize: number;
    isVideoPlaying: boolean;
    videoTime: number;
    imageElement: p5.Image | null;
    imageFrameArray: p5.Image[];
    isFrameView: boolean;
    isRevealImage: boolean;
    shape: ShapeType;
}

const defaultConfig: DrawingConfig = {
    isResolve: false,
    isVideoPointillize: false,
    animationSpeed: 5,
    dotSize: 10,
    highlightSize: 50,
    isVideoPlaying: false,
    videoTime: 0,
    imageElement: null,
    imageFrameArray: [],
    isFrameView: false,
    isRevealImage: false,
    shape: "circle",
};

export const drawingConfig = writable<DrawingConfig>(defaultConfig);
