<script lang="ts">
    import P5Wrapper from "../lib/p5/P5Wrapper.svelte";
    import Navbar from "$lib/components/nav/Navbar.svelte";
    let p5Component: P5Wrapper;

    function handleExampleDropDown(option: string) {
        if (!option) return;
        p5Component.setImage("/data/" + option + ".png");
    }

    function handleVideoUpload(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;
        const video = document.createElement("video");
        video.src = URL.createObjectURL(file);
        video.autoplay = false;
        video.loop = false;
        p5Component.setVideo(video);
    }

    function handleImageUpload(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;
        p5Component.setImage(URL.createObjectURL(file));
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
