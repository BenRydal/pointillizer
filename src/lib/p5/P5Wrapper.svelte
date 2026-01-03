<script lang="ts">
    import P5, { type Sketch } from "p5-svelte";
    import type p5 from "p5";
    import { onMount } from "svelte";
    import { drawingConfig } from "../stores/drawingConfig";
    import { setupVideo } from "./features/video";
    import { getScaledImgDimensions, getScaledXAndY } from "./utils/scaling";
    import { drawShape } from "./utils/shapes";
    import { appendFrame, clearLastFrame, clearAllFrames, drawFrameImages } from "./utils/frames";
    import { loadAndSetImage, clearImage, resetVideoTime, cleanupVideoElement, resetVideoPlayback } from "./utils/media";
    import VideoControls from "../components/video/VideoControls.svelte";

    let containerDiv: HTMLDivElement;
    let width = 800;
    let height = 400;
    let videoElement: p5.Element | null = null;
    let p5Instance: p5;
    $: videoHtmlElement = videoElement ? (videoElement as any).elt : null;

    // Clear screen when entering video pointillize mode
    $: if ($drawingConfig.isVideoPointillize && p5Instance) {
        p5Instance.background(255);
    }

    onMount(() => {
        window.addEventListener("keydown", (e) => {
            if (e.code === "Space") {
                e.preventDefault();
                updateLoop();
            } else if (e.key.toLowerCase() === "r") {
                e.preventDefault();
                resetAnimation();
            } else if (e.key.toLowerCase() === "i") {
                e.preventDefault();
                resolveImage();
            }
        });

        const updateDimensions = () => {
            height = window.innerHeight - 64;
            width = containerDiv.clientWidth;
            if (p5Instance) {
                p5Instance.resizeCanvas(width, height);
            }
        };

        window.addEventListener("resize", updateDimensions);
        updateDimensions();
        return () => window.removeEventListener("resize", updateDimensions);
    });

    const sketch: Sketch = (p5: p5) => {
        p5Instance = p5;

        p5.setup = () => {
            const canvas = p5.createCanvas(width, height);
            canvas.parent(containerDiv);
            p5.imageMode(p5.CENTER);
            p5.rectMode(p5.CENTER);
            p5.noStroke();
            p5.background(255);
        };

        // p5.draw method
        p5.draw = () => {
            if ($drawingConfig.isFrameView) drawFrameView();
            else drawNormalView();
        };

        // Function to draw in normal view
        const drawNormalView = () => {
            if (videoElement) {
                const currentImage = videoElement.get(); // Capture the frame
                if ($drawingConfig.isVideoPointillize) {
                    drawPointillizedImage(currentImage, 0, 1);
                    if ($drawingConfig.isRevealImage && p5Instance.mouseIsPressed) drawSpotLightImage(currentImage);
                } else {
                    const canvas = { width: p5Instance.width, height: p5Instance.height };
                    const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, canvas);
                    p5.image(currentImage, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
                }
            } else if ($drawingConfig.imageElement) {
                const currentImage = $drawingConfig.imageElement;
                drawPointillizedImage(currentImage, 0, 1);
                if ($drawingConfig.isRevealImage && p5Instance.mouseIsPressed) drawSpotLightImage(currentImage);
            }
        };

        const drawSpotLightImage = (img: p5.Image) => {
            const canvas = { width: p5Instance.width, height: p5Instance.height };
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, canvas);
            p5Instance.drawingContext.save();
            p5Instance.drawingContext.beginPath();
            p5Instance.drawingContext.arc(p5Instance.mouseX, p5Instance.mouseY, $drawingConfig.highlightSize, 0, Math.PI * 2);
            p5Instance.drawingContext.clip();
            p5Instance.image(img, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
            p5Instance.drawingContext.restore();
        };

        // Function to draw in frame view (grid layout)
        const drawFrameView = () => {
            if ($drawingConfig.imageFrameArray && $drawingConfig.imageFrameArray.length) {
                const totalImages = $drawingConfig.imageFrameArray.length;
                $drawingConfig.imageFrameArray.forEach((img, index) => {
                    drawPointillizedImage(img, index, totalImages, true); // Use grid layout
                    drawImageOutlineBlack(img, index, totalImages, true);
                });
            }
        };

        const drawPointillizedImage = (currentImage: p5.Image, index: number, totalImages: number, isFrameView: boolean = false) => {
            const canvas = { width: p5Instance.width, height: p5Instance.height };
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, canvas, isFrameView, totalImages);
            const { x, y } = getScaledXAndY(canvas, index, totalImages);

            // Load pixels once before the loop for better performance
            currentImage.loadPixels();

            for (let i = 0; i < $drawingConfig.animationSpeed; i++) {
                const pixelXPos = Math.floor(p5Instance.random(currentImage.width));
                const pixelYPos = Math.floor(p5Instance.random(currentImage.height));
                // Direct array access is much faster than get()
                const pixelIndex = 4 * (pixelYPos * currentImage.width + pixelXPos);
                const pixelColor = [
                    currentImage.pixels[pixelIndex],
                    currentImage.pixels[pixelIndex + 1],
                    currentImage.pixels[pixelIndex + 2],
                    currentImage.pixels[pixelIndex + 3]
                ];
                // Map pixel position to screen space
                const xPos = p5Instance.map(pixelXPos, 0, currentImage.width, x - scaledWidth / 2, x + scaledWidth / 2);
                const yPos = p5Instance.map(pixelYPos, 0, currentImage.height, y - scaledHeight / 2, y + scaledHeight / 2);

                drawShape(p5Instance, $drawingConfig.shape, xPos, yPos, $drawingConfig.dotSize, pixelColor);
            }
        };
    };

    const drawImageOutlineBlack = (currentImage: p5.Image, index: number, totalImages: number, isFrameView: boolean = false) => {
        const canvas = { width: p5Instance.width, height: p5Instance.height };
        const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, canvas, isFrameView, totalImages);
        const { x, y } = getScaledXAndY(canvas, index, totalImages);

        // Draw a black box around the image
        p5Instance.noFill(); // No fill, just an outline
        p5Instance.stroke(0); // Black border
        p5Instance.strokeWeight(3); // Adjust border thickness
        p5Instance.rectMode(p5Instance.CORNER);
        p5Instance.rect(
            x - scaledWidth / 2, // Left X position
            y - scaledHeight / 2, // Top Y position
            scaledWidth, // Width of the rectangle
            scaledHeight // Height of the rectangle
        );
        p5Instance.noStroke();
        p5Instance.rectMode(p5Instance.CENTER); // reset
    };

    export function appendToImageFrameArray() {
        const currentImage = videoElement?.get() || $drawingConfig.imageElement;
        appendFrame(currentImage, resetAnimation);
    }

    export function clearLastImageFrame() {
        clearLastFrame();
    }

    export function clearImageFrameArray() {
        clearAllFrames();
    }

    export function resolveImage() {
        if ($drawingConfig.isFrameView) {
            drawFrameImages(p5Instance);
        } else {
            drawSingleImage();
        }
    }

    export function drawSingleImage() {
        const currentImage = videoElement?.get() || $drawingConfig.imageElement;
        if (currentImage) {
            const canvas = { width: p5Instance.width, height: p5Instance.height };
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, canvas);
            p5Instance.image(currentImage, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
        }
    }

    export function resetAnimation() {
        p5Instance.background(255);
    }

    export function updateLoop() {
        if (p5Instance.isLooping()) {
            p5Instance.noLoop();
        } else {
            p5Instance.loop();
        }
    }

    export function setVideo(video: HTMLVideoElement) {
        resetVideoTime();
        removeCurImage();
        removeCurVideo();
        video.loop = false;

        const { setVideo: setupP5Video } = setupVideo(p5Instance);
        videoElement = setupP5Video(video);

        if (videoElement) {
            (videoElement as any).elt.loop = false;

            if (p5Instance) {
                p5Instance.redraw();
                resetVideo();
            }
        }
    }

    export function setImage(imagePath: string) {
        removeCurVideo();
        loadAndSetImage(p5Instance, imagePath, resetAnimation);
    }

    export function resetVideo() {
        resetVideoPlayback(videoHtmlElement);
    }

    export function removeCurVideo() {
        videoElement = cleanupVideoElement(videoElement);
    }

    export function removeCurImage() {
        if ($drawingConfig.imageElement) {
            clearImage();
        }
    }
</script>

<div bind:this={containerDiv} class="relative w-full h-[calc(100vh-64px)]" role="application" aria-label="Drawing Canvas">
    <P5 {sketch} />

    {#if videoHtmlElement}
        <VideoControls videoElement={videoHtmlElement} />
    {/if}
</div>
