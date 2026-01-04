<script lang="ts">
    import P5Wrapper from "../lib/p5/P5Wrapper.svelte";
    import Navbar from "$lib/components/nav/Navbar.svelte";
    import { drawingConfig } from "$lib/stores/drawingConfig";
    let p5Component: P5Wrapper;

    function handleExampleDropDown(option: string) {
        if (!option) return;
        p5Component.setImage("/data/" + option + ".png");
    }

    function handleFilesSelected(files: File[]) {
        if (files.length === 0) return;

        const images = files.filter((f) => f.type.startsWith("image/"));
        const videos = files.filter((f) => f.type.startsWith("video/"));

        // If multiple images, add them all to frame array and switch to frame view
        if (images.length > 1) {
            images.forEach((file) => {
                p5Component.addImageToFrameArray(URL.createObjectURL(file));
            });
            drawingConfig.update((state) => ({ ...state, isFrameView: true }));
            p5Component.resetAnimation();
            return;
        }

        // Video takes precedence over single image
        if (videos.length >= 1) {
            const video = document.createElement("video");
            video.src = URL.createObjectURL(videos[0]);
            video.autoplay = false;
            video.loop = false;
            p5Component.setVideo(video);
        } else if (images.length === 1) {
            p5Component.setImage(URL.createObjectURL(images[0]));
        }
    }

    function handleResolveButton() {
        p5Component.resolveImage();
    }

    function handleResetButton() {
        p5Component.resetAnimation();
    }

    function handlePauseButton() {
        p5Component.updateLoop();
    }

    function handleSaveFrameButton() {
        p5Component.appendToImageFrameArray();
    }

    function handleClearAllFramesButton() {
        p5Component.clearImageFrameArray();
        p5Component.resetAnimation();
    }

    function handleDownloadButton() {
        p5Component.downloadCanvas();
    }
</script>

<Navbar
    onClearAllFrames={handleClearAllFramesButton}
    onSaveFrame={handleSaveFrameButton}
    onSelectExample={handleExampleDropDown}
    onFilesSelected={handleFilesSelected}
    onResolve={handleResolveButton}
    onReset={handleResetButton}
    onPause={handlePauseButton}
    onDownload={handleDownloadButton}
/>
<P5Wrapper bind:this={p5Component} />
