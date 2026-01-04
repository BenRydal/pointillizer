import type p5 from "p5";

/**
 * Set up the p5 canvas with default settings
 */
export function setupCanvas(p: p5, width: number, height: number, container: HTMLElement): void {
    const canvas = p.createCanvas(width, height);
    canvas.parent(container);
    p.imageMode(p.CENTER);
    p.rectMode(p.CENTER);
    p.noStroke();
    p.background(255);
}

/**
 * Reset canvas to white
 */
export function resetCanvas(p: p5): void {
    p.background(255);
}

/**
 * Toggle animation loop on/off
 */
export function toggleLoop(p: p5): void {
    if (p.isLooping()) {
        p.noLoop();
    } else {
        p.loop();
    }
}
