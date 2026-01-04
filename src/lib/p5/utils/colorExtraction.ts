import type p5 from "p5";
import type { DominantColor } from "./types";

interface RGB {
    r: number;
    g: number;
    b: number;
}

const SAMPLE_SIZE = 5000;
const K = 8;
const MAX_ITERATIONS = 20;

/**
 * Extract dominant colors from a p5.Image using k-means clustering
 */
export function extractDominantColors(image: p5.Image): DominantColor[] {
    image.loadPixels();
    const pixels = image.pixels;
    const totalPixels = image.width * image.height;

    // Sample random pixels, skipping near-white and near-black
    const samples: RGB[] = [];
    for (let i = 0; i < SAMPLE_SIZE; i++) {
        const pixelIndex = Math.floor(Math.random() * totalPixels);
        const idx = pixelIndex * 4;
        const r = pixels[idx];
        const g = pixels[idx + 1];
        const b = pixels[idx + 2];

        const isNearWhite = r > 240 && g > 240 && b > 240;
        const isNearBlack = r < 15 && g < 15 && b < 15;
        if (!isNearWhite && !isNearBlack) {
            samples.push({ r, g, b });
        }
    }

    if (samples.length < K) {
        return [];
    }

    // K-means++ initialization
    const centroids = initializeCentroids(samples);

    // Run k-means iterations
    for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
        const clusters: RGB[][] = Array.from({ length: K }, () => []);

        for (const sample of samples) {
            const nearestIdx = findNearestIndex(sample, centroids);
            clusters[nearestIdx].push(sample);
        }

        let converged = true;
        for (let i = 0; i < K; i++) {
            if (clusters[i].length > 0) {
                const newCentroid = computeMean(clusters[i]);
                if (distanceSquared(centroids[i], newCentroid) > 1) {
                    converged = false;
                }
                centroids[i] = newCentroid;
            }
        }

        if (converged) break;
    }

    // Count pixels per centroid and build result
    const counts = new Array(K).fill(0);
    for (const sample of samples) {
        counts[findNearestIndex(sample, centroids)]++;
    }

    return centroids
        .map((c, i) => ({
            r: Math.round(c.r),
            g: Math.round(c.g),
            b: Math.round(c.b),
            enabled: true,
            percentage: (counts[i] / samples.length) * 100,
        }))
        .sort((a, b) => b.percentage - a.percentage);
}

function initializeCentroids(samples: RGB[]): RGB[] {
    const centroids: RGB[] = [{ ...samples[Math.floor(Math.random() * samples.length)] }];

    while (centroids.length < K) {
        const distances = samples.map((s) => Math.min(...centroids.map((c) => distanceSquared(s, c))));
        const total = distances.reduce((a, b) => a + b, 0);

        let random = Math.random() * total;
        for (let i = 0; i < samples.length; i++) {
            random -= distances[i];
            if (random <= 0) {
                centroids.push({ ...samples[i] });
                break;
            }
        }
    }

    return centroids;
}

function findNearestIndex(sample: RGB, centroids: RGB[]): number {
    let nearestIdx = 0;
    let nearestDistSq = Infinity;

    for (let i = 0; i < centroids.length; i++) {
        const distSq = distanceSquared(sample, centroids[i]);
        if (distSq < nearestDistSq) {
            nearestDistSq = distSq;
            nearestIdx = i;
        }
    }

    return nearestIdx;
}

function computeMean(cluster: RGB[]): RGB {
    let r = 0, g = 0, b = 0;
    for (const c of cluster) {
        r += c.r;
        g += c.g;
        b += c.b;
    }
    const len = cluster.length;
    return { r: r / len, g: g / len, b: b / len };
}

function distanceSquared(c1: RGB, c2: RGB): number {
    const dr = c1.r - c2.r;
    const dg = c1.g - c2.g;
    const db = c1.b - c2.b;
    return dr * dr + dg * dg + db * db;
}

/**
 * Check if a pixel should be drawn based on color filter settings
 */
export function shouldDrawPixel(
    r: number,
    g: number,
    b: number,
    dominantColors: DominantColor[],
    tolerance: number
): boolean {
    let nearestIdx = 0;
    let nearestDistSq = Infinity;

    for (let i = 0; i < dominantColors.length; i++) {
        const dc = dominantColors[i];
        const dr = r - dc.r;
        const dg = g - dc.g;
        const db = b - dc.b;
        const distSq = dr * dr + dg * dg + db * db;

        if (distSq < nearestDistSq) {
            nearestDistSq = distSq;
            nearestIdx = i;
        }
    }

    const toleranceSq = tolerance * tolerance;
    return nearestDistSq <= toleranceSq && dominantColors[nearestIdx].enabled;
}
