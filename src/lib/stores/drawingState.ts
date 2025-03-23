import { writable } from "svelte/store";
import type p5 from "p5";

export interface DrawingState {
    isVideoPlaying: boolean;
    videoTime: number;
    imageElement: p5.Image | null;
}

const initialState: DrawingState = {
    isVideoPlaying: false,
    videoTime: 0,
    imageElement: null,
};

export const drawingState = writable<DrawingState>(initialState);
