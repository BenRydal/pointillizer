<script lang="ts">
    import P5, { type Sketch } from "p5-svelte";
    import type p5 from "p5";
    import { onMount } from "svelte";
    import { drawingConfig } from "../stores/drawingConfig";
    import { setupVideo } from "./features/video";
    import VideoControls from "../components/video/VideoControls.svelte";

    let containerDiv: HTMLDivElement;
    let width = 800;
    let height = 400;
    let videoElement: p5.Element | null = null;
    let p5Instance: p5;
    let tempControlClearScreen = false; // TODO: temporary way to clear the screen when videoPointillize button is pressed

    $: videoHtmlElement = videoElement ? (videoElement as any).elt : null;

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
                    // TODO: This is a temp way to clear the screen when videoPointillize button is pressed
                    if (!tempControlClearScreen) {
                        p5.background(255);
                        tempControlClearScreen = true;
                    }
                    drawPointillizedImage(currentImage, 0, 1);
                    if ($drawingConfig.isRevealImage && p5Instance.mouseIsPressed) drawSpotLightImage(currentImage);
                } else {
                    const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage);
                    p5.image(currentImage, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
                    tempControlClearScreen = false;
                }
            } else if ($drawingConfig.imageElement) {
                const currentImage = $drawingConfig.imageElement;
                drawPointillizedImage(currentImage, 0, 1);
                if ($drawingConfig.isRevealImage && p5Instance.mouseIsPressed) drawSpotLightImage(currentImage);
                tempControlClearScreen = false;
            }
        };

        const drawSpotLightImage = (img: p5.Image) => {
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(img);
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
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, isFrameView, totalImages);
            const { x, y } = getScaledXAndY(currentImage, index, totalImages);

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
                const size = $drawingConfig.dotSize;
                p5Instance.fill(pixelColor);
                p5Instance.noStroke();

                switch ($drawingConfig.shape) {
                    case "circle":
                        p5Instance.circle(xPos, yPos, size);
                        break;
                    case "circleOutlined":
                        p5Instance.stroke(0);
                        p5Instance.circle(xPos, yPos, size);
                        break;
                    case "square":
                        p5Instance.rect(xPos, yPos, size, size);
                        break;
                    case "squareOutlined":
                        p5Instance.stroke(0);
                        p5Instance.rect(xPos, yPos, size, size);
                        break;
                    case "plus":
                        const plusThickness = size / 4;
                        const plusLength = size;
                        p5Instance.rect(xPos, yPos, plusThickness, plusLength); // vertical line
                        p5Instance.rect(xPos, yPos, plusLength, plusThickness); // horizontal line
                        break;
                    case "slash":
                        const slashLength = size;
                        const slashThickness = size / 4;
                        p5Instance.push();
                        p5Instance.translate(xPos, yPos);
                        p5Instance.rotate(-Math.PI / 4); // rotate -45 degrees for slash
                        p5Instance.rect(0, 0, slashLength, slashThickness);
                        p5Instance.pop();
                        break;
                    default:
                        p5Instance.circle(xPos, yPos, size);
                        break;
                }
            }
        };
    };

    const drawImageOutlineBlack = (currentImage: p5.Image, index: number, totalImages: number, isFrameView: boolean = false) => {
        const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, isFrameView, totalImages);
        const { x, y } = getScaledXAndY(currentImage, index, totalImages);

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

    // Get the scaled dimensions of an image, considering grid layout
    export function getScaledImgDimensions(img: p5.Image, useGridLayout = false, totalImages = 1) {
        let scaledWidth, scaledHeight;
        let imgAspectRatio = img.width / img.height; // Image's aspect ratio
        let screenAspectRatio = p5Instance.width / p5Instance.height; // Screen's aspect ratio

        if (!useGridLayout || totalImages === 1) {
            // 🔹 Original single-image scaling
            if (imgAspectRatio > screenAspectRatio) {
                scaledWidth = p5Instance.width;
                scaledHeight = p5Instance.width / imgAspectRatio;
            } else {
                scaledWidth = p5Instance.height * imgAspectRatio;
                scaledHeight = p5Instance.height;
            }
        } else {
            // 🔹 Grid layout
            const cols = Math.ceil(Math.sqrt(totalImages));
            const rows = Math.ceil(totalImages / cols);

            let maxImgWidth = (p5Instance.width - (cols - 1) * 20) / cols; // Spacing
            let maxImgHeight = (p5Instance.height - (rows - 1) * 20) / rows;

            let scaleFactor = Math.min(maxImgWidth / img.width, maxImgHeight / img.height);
            scaledWidth = img.width * scaleFactor;
            scaledHeight = img.height * scaleFactor;
        }

        return { scaledWidth, scaledHeight };
    }

    // Get the x, y positioning for each image, based on its index and grid layout
    export function getScaledXAndY(img: p5.Image, index: number, totalImages: number) {
        // Grid layout calculation (based on total number of images)
        let cols = Math.ceil(Math.sqrt(totalImages));
        let rows = Math.ceil(totalImages / cols);

        const spacing = 20;
        let maxImgWidth = (p5Instance.width - (cols - 1) * spacing) / cols; // Adjust width based on spacing
        let maxImgHeight = (p5Instance.height - (rows - 1) * spacing) / rows; // Adjust height based on spacing

        // Calculate the column and row index for the current image
        let colIndex = index % cols;
        let rowIndex = Math.floor(index / cols);

        // Calculate x, y for positioning in grid (taking spacing into account)
        let x = colIndex * (maxImgWidth + spacing) + maxImgWidth / 2;
        let y = rowIndex * (maxImgHeight + spacing) + maxImgHeight / 2;

        return { x, y };
    }

    export function appendToImageFrameArray() {
        const currentImage = videoElement?.get() || $drawingConfig.imageElement;
        if (!currentImage) return;

        // Create a copy and downsample to max 1024px for memory efficiency
        const THUMBNAIL_MAX = 1024;
        const frameImage = currentImage.get(); // create a copy
        if (frameImage.width > THUMBNAIL_MAX || frameImage.height > THUMBNAIL_MAX) {
            const scale = THUMBNAIL_MAX / Math.max(frameImage.width, frameImage.height);
            frameImage.resize(Math.floor(frameImage.width * scale), Math.floor(frameImage.height * scale));
        }

        drawingConfig.update((state) => ({
            ...state,
            imageFrameArray: [...(state.imageFrameArray || []), frameImage],
        }));
        if ($drawingConfig.isFrameView) resetAnimation();
    }

    export function clearLastImageFrame() {
        drawingConfig.update((state) => {
            const updatedArray = state.imageFrameArray && state.imageFrameArray.length > 0 ? state.imageFrameArray.slice(0, -1) : []; // Ensure it's always an array
            return {
                ...state,
                imageFrameArray: updatedArray,
            };
        });
    }

    export function clearImageFrameArray() {
        drawingConfig.update((state) => ({
            ...state,
            imageFrameArray: [],
        }));
    }

    export function resolveImage() {
        if ($drawingConfig.isFrameView) {
            drawFrameImages();
        } else {
            drawSingleImage();
        }
    }

    export function drawFrameImages() {
        const images = $drawingConfig.imageFrameArray;
        if (images && images.length > 0) {
            const totalImages = images.length;
            images.forEach((img, index) => {
                const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, true, totalImages);
                const { x, y } = getScaledXAndY(img, index, totalImages);
                p5Instance.image(img, x, y, scaledWidth, scaledHeight);
            });
        }
    }

    export function drawSingleImage() {
        const currentImage = videoElement?.get() || $drawingConfig.imageElement;
        if (currentImage) {
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage);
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
        drawingConfig.update((state) => ({
            ...state,
            videoTime: 0,
        }));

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
        console.log("Loading image from path:", imagePath);
        p5Instance.loadImage(
            imagePath,
            (p5Img: p5.Image) => {
                // Downsample large images to max 2048px for better performance
                const MAX_DIMENSION = 2048;
                if (p5Img.width > MAX_DIMENSION || p5Img.height > MAX_DIMENSION) {
                    const scale = MAX_DIMENSION / Math.max(p5Img.width, p5Img.height);
                    p5Img.resize(Math.floor(p5Img.width * scale), Math.floor(p5Img.height * scale));
                }
                drawingConfig.update((state) => ({
                    ...state,
                    imageElement: p5Img,
                }));
                resetAnimation();
            },
            (e) => {
                alert("Error loading image file. Please make sure it is correctly formatted as a PNG or JPG image file.");
                console.log(e);
            }
        );
    }

    export function resetVideo() {
        if (videoHtmlElement) {
            videoHtmlElement.currentTime = 0;
            videoHtmlElement.pause();
        }
    }

    export function removeCurVideo() {
        if (videoElement) {
            console.log("Cleaning up previous video element");
            try {
                const videoElt = (videoElement as any).elt;
                if (videoElt) {
                    videoElt.pause();
                    videoElt.currentTime = 0;
                }
                (videoElement as any).remove();
                videoElement = null; // Nullify after removal
            } catch (e) {
                console.warn("Error cleaning up previous video:", e);
            }
        }
    }

    export function removeCurImage() {
        if ($drawingConfig.imageElement) {
            drawingConfig.update((state) => ({
                ...state,
                imageElement: null,
            }));
        }
    }
</script>

<div bind:this={containerDiv} class="relative w-full h-[calc(100vh-64px)]" role="application" aria-label="Drawing Canvas">
    <P5 {sketch} />

    {#if videoHtmlElement}
        <VideoControls videoElement={videoHtmlElement} />
    {/if}
</div>
