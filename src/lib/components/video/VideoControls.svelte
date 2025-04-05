<script lang="ts">
    import { onMount, afterUpdate } from "svelte";
    import IconPlay from "~icons/material-symbols/play-arrow";
    import IconPause from "~icons/material-symbols/pause";
    import IconVolumeOff from "~icons/material-symbols/volume-off";
    import IconVolumeUp from "~icons/material-symbols/volume-up";
    import { drawingConfig } from "$lib/stores/drawingConfig";

    export let videoElement: HTMLVideoElement;

    let progress = 0;
    let duration = 0;
    let currentTime = 0;
    let isDraggingProgress = false;
    let progressBarElement: HTMLProgressElement;
    let isMuted = true;

    function updateDuration() {
        if (videoElement && !isNaN(videoElement.duration)) {
            duration = videoElement.duration;
        }
    }

    function updateProgress() {
        if (!isDraggingProgress && videoElement) {
            if (!isNaN(videoElement.duration) && videoElement.duration > 0) {
                progress = (videoElement.currentTime / videoElement.duration) * 100;
                currentTime = videoElement.currentTime;
            } else {
                progress = 0;
                currentTime = 0;
            }
        }
    }

    function handleProgressBarClick(e: MouseEvent) {
        if (!videoElement || !progressBarElement) return;

        const rect = progressBarElement.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        videoElement.currentTime = pos * videoElement.duration;
    }

    function handleProgressBarDrag(e: MouseEvent) {
        if (isDraggingProgress && progressBarElement) {
            handleProgressBarClick(e);
        }
    }

    function formatTime(seconds: number): string {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    }

    onMount(() => {
        setupVideoListeners();

        return () => {
            removeVideoListeners();
        };
    });

    afterUpdate(() => {
        setupVideoListeners();
        updateDuration();
        updateProgress();
    });

    function setupVideoListeners() {
        if (videoElement) {
            removeVideoListeners();
            videoElement.addEventListener("timeupdate", updateProgress);
            videoElement.addEventListener("loadedmetadata", updateDuration);
            videoElement.addEventListener("durationchange", updateDuration);
        }
    }

    function removeVideoListeners() {
        if (videoElement) {
            videoElement.removeEventListener("timeupdate", updateProgress);
            videoElement.removeEventListener("loadedmetadata", updateDuration);
            videoElement.removeEventListener("durationchange", updateDuration);
        }
    }

    function toggleVideoPlay() {
        // Toggle the video playing state
        drawingConfig.update((config) => ({
            ...config,
            isVideoPlaying: !config.isVideoPlaying,
        }));

        if ($drawingConfig.isVideoPlaying) {
            videoElement.play();
        } else {
            videoElement.pause();
        }
    }

    function toggleVideoMute() {
        if (isMuted) {
            videoElement.volume = 1;
            videoElement.muted = false;
            isMuted = false;
        } else {
            videoElement.volume = 0;
            videoElement.muted = true;
            isMuted = true;
        }
    }
</script>

<div class="video-controls p-2 rounded-b-lg">
    <div class="w-full flex items-center gap-2">
        <div class="flex items-center gap-2 mr-4">
            <!-- Play/Pause Button -->
            <button on:click={toggleVideoPlay} class="bg-gray-800 hover:bg-gray-600 text-white p-1 rounded-md flex items-center justify-center w-8 h-8 shadow-md">
                {#if $drawingConfig.isVideoPlaying}
                    <IconPause class="w-5 h-5" />
                {:else}
                    <IconPlay class="w-5 h-5" />
                {/if}
            </button>

            <button on:click={toggleVideoMute} class="bg-gray-800 hover:bg-gray-600 text-white p-1 rounded-md flex items-center justify-center w-8 h-8 shadow-md">
                {#if isMuted}
                    <IconVolumeOff class="w-5 h-5" />
                {:else}
                    <IconVolumeUp class="w-5 h-5" />
                {/if}
            </button>

            <!-- Pointillize Button -->
            <button on:click={() => drawingConfig.update((config) => ({ ...config, isVideoPointillize: !config.isVideoPointillize }))} class="bg-gray-800 hover:bg-gray-600 text-white px-2 py-1 rounded-md flex items-center justify-center shadow-md text-sm">
                {#if $drawingConfig.isVideoPointillize}
                    Resolve
                {:else}
                    Pointillize
                {/if}
            </button>
        </div>
        <progress bind:this={progressBarElement} class="progress progress-secondary flex-1 cursor-pointer" value={progress} max="100" on:mousedown={() => (isDraggingProgress = true)} on:mousemove={handleProgressBarDrag} on:mouseup={() => (isDraggingProgress = false)} on:mouseleave={() => (isDraggingProgress = false)} on:click={handleProgressBarClick} />
    </div>

    <div class="flex justify-between items-center mt-1 text-lg text-gray-800">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
    </div>
</div>

<style>
    .video-controls {
        position: absolute;
        bottom: 0;
        left: 0;
        z-index: 10;
        transform: translateX(50%);
        width: 50%;
    }

    progress:focus {
        outline: none;
    }
</style>
