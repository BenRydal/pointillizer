import { writable } from "svelte/store";
import type p5 from "p5";

interface DrawingConfig {
    isResolve: boolean;
    isVideoPointillize: boolean;
    animationSpeed: number;
    dotSize: number;
    isVideoPlaying: boolean;
    videoTime: number;
    imageElement: p5.Image | null;
}

const defaultConfig: DrawingConfig = {
    isResolve: false,
    isVideoPointillize: false,
    animationSpeed: 5,
    dotSize: 10,
    isVideoPlaying: false,
    videoTime: 0,
    imageElement: null,
};

export const drawingConfig = writable<DrawingConfig>(defaultConfig);
