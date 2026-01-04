<script lang="ts">
    import P5, { type Sketch } from "p5-svelte";
    import type p5 from "p5";
    import { onMount } from "svelte";
    import { drawingConfig } from "../stores/drawingConfig";
    import { resetTimer } from "../stores/timerStore";
    import { createP5Video } from "./features/video";
    import VideoControls from "../components/video/VideoControls.svelte";

    // Utils
    import { setupKeyboardHandlers } from "./utils/keyboard";
    import { setupCanvas, resetCanvas, toggleLoop } from "./utils/canvas";
    import {
        drawPointillizedImage,
        drawSpotLightImage,
        drawImageOutline,
        drawSingleImage,
        drawFrameDeleteButtons,
    } from "./utils/drawing";
    import { getScaledImgDimensions } from "./utils/scaling";
    import {
        appendFrame,
        clearAllFrames,
        deleteFrameAtIndex,
        drawFrameImages,
        getClickedDeleteButtonIndex,
    } from "./utils/frames";
    import {
        loadAndSetImage,
        loadAndAddToFrameArray,
        clearImage,
        cleanupVideoElement,
        resetVideoPlayback,
    } from "./utils/media";
    // Import type extensions for p5.MediaElement
    import "./utils/types";
    import type { PointillizeConfig } from "./utils/types";

    // State
    let containerDiv: HTMLDivElement;
    let width = 800;
    let height = 400;
    let videoElement: p5.MediaElement | null = null;
    let p5Instance: p5;

    $: videoHtmlElement = videoElement ? (videoElement.elt as HTMLVideoElement) : null;

    // Clear screen when entering video pointillize mode
    $: if ($drawingConfig.isVideoPointillize && p5Instance) {
        resetCanvas(p5Instance);
    }

    onMount(() => {
        const cleanupKeyboard = setupKeyboardHandlers({
            onToggleLoop: () => toggleLoop(p5Instance),
            onReset: resetAnimation,
            onResolve: resolveImage,
        });

        const handleResize = () => {
            height = window.innerHeight - 64;
            width = containerDiv.clientWidth;
            p5Instance?.resizeCanvas(width, height);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => {
            cleanupKeyboard();
            window.removeEventListener("resize", handleResize);
        };
    });

    const sketch: Sketch = (p5: p5) => {
        p5Instance = p5;

        p5.setup = () => setupCanvas(p5, width, height, containerDiv);

        p5.draw = () => {
            const config = {
                animationSpeed: $drawingConfig.animationSpeed,
                dotSize: $drawingConfig.dotSize,
                shape: $drawingConfig.shape,
                isSelectiveColorEnabled: $drawingConfig.isSelectiveColorEnabled,
                dominantColors: $drawingConfig.dominantColors,
                colorTolerance: $drawingConfig.colorTolerance,
            };

            $drawingConfig.isFrameView ? renderFrameView(config) : renderNormalView(config);
        };

        function renderNormalView(config: PointillizeConfig) {
            const image = videoElement?.get() ?? $drawingConfig.imageElement;
            if (!image) return;

            if (videoElement && !$drawingConfig.isVideoPointillize) {
                // Show raw video
                const canvas = { width: p5Instance.width, height: p5Instance.height };
                const { scaledWidth, scaledHeight } = getScaledImgDimensions(image, canvas);
                p5.image(image, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
            } else {
                // Pointillize
                drawPointillizedImage(p5, image, config, 0, 1);
                if ($drawingConfig.isRevealImage && p5Instance.mouseIsPressed) {
                    drawSpotLightImage(p5, image, $drawingConfig.highlightSize);
                }
            }
        }

        function renderFrameView(config: PointillizeConfig) {
            const frames = $drawingConfig.imageFrameArray;
            if (!frames?.length) return;

            frames.forEach((img, i) => {
                drawPointillizedImage(p5, img, config, i, frames.length, true);
                drawImageOutline(p5, img, i, frames.length, true);
            });

            drawFrameDeleteButtons(p5, frames);
        }

        p5.mouseClicked = () => {
            if (!$drawingConfig.isFrameView) return;

            const frames = $drawingConfig.imageFrameArray;
            if (!frames?.length) return;

            const canvas = { width: p5.width, height: p5.height };
            const clickedIndex = getClickedDeleteButtonIndex(p5.mouseX, p5.mouseY, frames, canvas);
            if (clickedIndex >= 0) {
                deleteFrameAtIndex(clickedIndex);
                resetCanvas(p5);
            }
        };
    };

    // Public API
    export function appendToImageFrameArray() {
        const image = videoElement?.get() ?? $drawingConfig.imageElement;
        appendFrame(image, () => resetCanvas(p5Instance));
    }

    export const clearImageFrameArray = clearAllFrames;

    export function resolveImage() {
        if ($drawingConfig.isFrameView) {
            drawFrameImages(p5Instance);
        } else {
            const image = videoElement?.get() ?? $drawingConfig.imageElement;
            drawSingleImage(p5Instance, image);
        }
    }

    export function resetAnimation() {
        resetTimer();
        resetCanvas(p5Instance);
    }

    export function updateLoop() {
        toggleLoop(p5Instance);
    }

    export function downloadCanvas() {
        p5Instance?.saveCanvas("pointillizer", "png");
    }

    export function setVideo(video: HTMLVideoElement) {
        removeCurImage();
        removeCurVideo();
        videoElement = createP5Video(p5Instance, video.src);
        p5Instance?.redraw();
        resetVideo();
        resetTimer();
    }

    export function setImage(path: string) {
        removeCurVideo();
        loadAndSetImage(p5Instance, path, () => {
            resetCanvas(p5Instance);
            resetTimer();
        });
    }

    export function addImageToFrameArray(path: string) {
        loadAndAddToFrameArray(p5Instance, path);
    }

    export function resetVideo() {
        resetVideoPlayback(videoHtmlElement);
    }

    export function removeCurVideo() {
        videoElement = cleanupVideoElement(videoElement);
    }

    export function removeCurImage() {
        if ($drawingConfig.imageElement) clearImage();
    }
</script>

<div
    bind:this={containerDiv}
    class="relative w-full h-[calc(100vh-64px)]"
    role="application"
    aria-label="Drawing Canvas"
>
    <P5 {sketch} />
    {#if videoHtmlElement}
        <VideoControls videoElement={videoHtmlElement} />
    {/if}
</div>
