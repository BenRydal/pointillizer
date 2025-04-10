<script lang="ts">
    import P5Wrapper from "../lib/p5/P5Wrapper.svelte";
    import Navbar from "$lib/components/nav/Navbar.svelte";
    let p5Component: P5Wrapper;

    // NOTE: currently assumes all example files are PNG images
    function handleExampleDropDown(option: string) {
        if (!option) {
            console.warn("No example selected.");
            return;
        }

        const filePath = "/data/" + option + ".png";

        try {
            p5Component.setImage(filePath);
            p5Component.resetAnimation();
        } catch (error) {
            console.error("Error setting example image:", error);
        }
    }

    function handleVideoUpload(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
            const video = document.createElement("video");
            video.src = URL.createObjectURL(file);
            video.autoplay = false;
            video.loop = false;
            p5Component.setVideo(video);
        }
    }

    function handleImageUpload(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) {
            console.error("No file selected.");
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Invalid file type. Please upload an image file (PNG or JPG).");
            return;
        }

        const fileUrl = URL.createObjectURL(file);

        try {
            p5Component.setImage(fileUrl);
            p5Component.resetAnimation();
        } catch (error) {
            console.error("Error setting uploaded image:", error);
            alert("Something went wrong while loading the image.");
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

    function handleClearLastFrameButton() {
        p5Component.clearLastImageFrame();
        p5Component.resetAnimation();
    }

    function handleClearAllFramesButton() {
        p5Component.clearImageFrameArray();
        p5Component.resetAnimation();
    }
</script>

<Navbar onClearLastFrame={handleClearLastFrameButton} onClearAllFrames={handleClearAllFramesButton} onSaveFrame={handleSaveFrameButton} onSelectExample={handleExampleDropDown} onImageUpload={handleImageUpload} onVideoUpload={handleVideoUpload} onResolve={handleResolveButton} onReset={handleResetButton} onPause={handlePauseButton} />
<P5Wrapper bind:this={p5Component} />
