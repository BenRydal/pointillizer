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
            p5.noStroke();
            p5.background(255);
        };

        p5.draw = () => {
            if ($drawingConfig.isFrameView) drawFrameView();
            else drawNormalView();
        };

        const drawNormalView = () => {
            if (videoElement) {
                const currentImage = videoElement.get(); // Capture the frame
                if (!$drawingConfig.isVideoPointillize) {
                    // TODO: This is a temp way to clear the screen when videoPointillize button is pressed
                    if (!tempControlClearScreen) {
                        p5.background(255);
                        tempControlClearScreen = true;
                    }
                    pointillize(currentImage);
                } else {
                    const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage);
                    p5.image(currentImage, p5Instance.width / 2, p5Instance.height / 2, scaledWidth, scaledHeight);
                    tempControlClearScreen = false;
                }
            } else if ($drawingConfig.imageElement) {
                const currentImage = $drawingConfig.imageElement;
                pointillize(currentImage);
                tempControlClearScreen = false;
            }
        };

        const drawFrameView = () => {
            if ($drawingConfig.imageFrameArray) {
                const totalImages = $drawingConfig.imageFrameArray.length;
                $drawingConfig.imageFrameArray.forEach((img, index) => {
                    const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, true, totalImages);
                    pointillizeFrames(img, index, totalImages);
                });
            }
        };

        const pointillizeFrames = (currentImage, index, totalImages) => {
            for (let i = 0; i < $drawingConfig.animationSpeed; i++) {
                drawPointFrames(currentImage, index, totalImages);
            }
        };

        const drawPointFrames = (currentImage, index, totalImages) => {
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage, true, totalImages);
            const pixelXPos = Math.floor(p5Instance.random(currentImage.width));
            const pixelYPos = Math.floor(p5Instance.random(currentImage.height));
            const pixelColor = currentImage.get(pixelXPos, pixelYPos);
            p5Instance.fill(pixelColor);
            // Map image pixel position to size of screen
            const { x, y } = getScaledXAndY(currentImage, index, totalImages);

            // Map the pixel positions from the image space to the screen space
            const xPos = p5Instance.map(pixelXPos, 0, currentImage.width, x - scaledWidth / 2, x + scaledWidth / 2);
            const yPos = p5Instance.map(pixelYPos, 0, currentImage.height, y - scaledHeight / 2, y + scaledHeight / 2);

            p5Instance.circle(xPos, yPos, $drawingConfig.dotSize);
        };

        const pointillize = (currentImage) => {
            for (let i = 0; i < $drawingConfig.animationSpeed; i++) {
                drawPoint(currentImage);
            }
        };

        const drawPoint = (currentImage) => {
            const { scaledWidth, scaledHeight } = getScaledImgDimensions(currentImage);
            const pixelXPos = Math.floor(p5Instance.random(currentImage.width));
            const pixelYPos = Math.floor(p5Instance.random(currentImage.height));
            const pixelColor = currentImage.get(pixelXPos, pixelYPos);
            p5Instance.fill(pixelColor);
            // Map image pixel position to size of screen
            const xPos = p5Instance.map(pixelXPos, 0, currentImage.width, p5Instance.width / 2 - scaledWidth / 2, p5Instance.width / 2 + scaledWidth / 2);
            const yPos = p5Instance.map(pixelYPos, 0, currentImage.height, p5Instance.height / 2 - scaledHeight / 2, p5Instance.height / 2 + scaledHeight / 2);
            p5Instance.circle(xPos, yPos, $drawingConfig.dotSize);
        };
    };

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
            // 🔹 New multi-image grid layout
            let cols = Math.ceil(Math.sqrt(totalImages)); // Grid columns
            let rows = Math.ceil(totalImages / cols); // Grid rows

            let maxImgWidth = p5Instance.width / cols;
            let maxImgHeight = p5Instance.height / rows;

            let scaleFactor = Math.min(maxImgWidth / img.width, maxImgHeight / img.height);
            scaledWidth = img.width * scaleFactor;
            scaledHeight = img.height * scaleFactor;
        }

        return { scaledWidth, scaledHeight };
    }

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
        drawingConfig.update((state) => ({
            ...state,
            imageFrameArray: [...(state.imageFrameArray || []), currentImage],
        }));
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
        if ($drawingConfig.imageFrameArray) {
            const totalImages = $drawingConfig.imageFrameArray.length;
            $drawingConfig.imageFrameArray.forEach((img, index) => {
                const { scaledWidth, scaledHeight } = getScaledImgDimensions(img, true, totalImages);
                const { x, y } = getScaledXAndY(img, index, totalImages);
                p5Instance.image(img, x, y, scaledWidth, scaledHeight); // Draw image
            });
        } else {
            const currentImage = videoElement?.get() || $drawingConfig.imageElement;
            if (!currentImage) return;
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
                drawingConfig.update((state) => ({
                    ...state,
                    imageElement: p5Img,
                }));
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
