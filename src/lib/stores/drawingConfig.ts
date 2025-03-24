import { writable } from "svelte/store";

interface DrawingConfig {
    isResolve: boolean;
    videoIsPlaying: boolean;
    isVideoPointillize: boolean;
    animationSpeed: number;
    dotSize: number;
}

const defaultConfig: DrawingConfig = {
    isResolve: false,
    videoIsPlaying: false,
    isVideoPointillize: false,
    animationSpeed: 5,
    dotSize: 10,
};

export const drawingConfig = writable<DrawingConfig>(defaultConfig);
