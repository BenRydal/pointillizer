<script lang="ts">
    import IconHelp from "~icons/material-symbols/help-outline";
    import IconMenu from "~icons/material-symbols/menu";
    import IconSettings from "~icons/material-symbols/settings";
    import IconLayoutGrid from "~icons/material-symbols/grid-view";
    import IconUpload from "~icons/material-symbols/upload";
    import IconDatabase from "~icons/material-symbols/database";
    import IconPause from "~icons/material-symbols/pause";
    import IconImage from "~icons/material-symbols/image";
    import IconRefresh from "~icons/material-symbols/refresh";
    import IconPlayArrow from "~icons/material-symbols/play-arrow";
    import IconVisibility from "~icons/material-symbols/visibility";
    import IconVisibilityOff from "~icons/material-symbols/visibility-off";
    import IconSave from "~icons/material-symbols/save";
    import IconDownload from "~icons/material-symbols/download";
    import IconDeleteForeverOutline from "~icons/material-symbols/delete-forever-outline";
    import IconImageSearch from "~icons/material-symbols/image-search-outline";

    import { onMount, onDestroy } from "svelte";
    import { drawingConfig } from "$lib/stores/drawingConfig";
    import { timerState, formatTime, pauseTimer, resumeTimer, resetTimer } from "$lib/stores/timerStore";
    import UploadModal from "$lib/components/upload/UploadModal.svelte";
    import HelpModal from "$lib/components/nav/HelpModal.svelte";
    import SettingsPanel from "$lib/components/nav/SettingsPanel.svelte";

    const ACTIVE_HIGHLIGHT = "bg-blue-200 text-blue-800 hover:bg-blue-300 focus:bg-blue-200 active:bg-blue-300";

    const EXAMPLES = [
        { id: "example-1", name: "Kindergarten Activity" },
        { id: "example-2", name: "Museum Exhibit" },
        { id: "example-3", name: "Napoleon's March" },
        { id: "example-4", name: "Ali vs. Sonny Liston" },
        { id: "example-5", name: "Nagasaki Mushroom Cloud" },
        { id: "example-6", name: "Pillars of Creation" },
        { id: "example-7", name: "Migrant Mother" },
        { id: "example-8", name: "Horse in Motion" },
    ];

    export let onFilesSelected: (files: File[]) => void;
    export let onSelectExample: (option: string) => void;
    export let onResolve: () => void;
    export let onReset: () => void;
    export let onPause: () => void;
    export let onSaveFrame: () => void;
    export let onClearAllFrames: () => void;
    export let onDownload: () => void;

    let pauseIcon = true;
    let uploadModal: UploadModal;
    let helpModal: HelpModal;
    let currentExampleId: string | null = null;
    let displayTime = "00:00";
    let timerInterval: ReturnType<typeof setInterval> | null = null;

    $: currentExampleName = EXAMPLES.find((e) => e.id === currentExampleId)?.name ?? null;

    // Update display time based on timer state
    function updateDisplayTime() {
        const state = $timerState;
        if (!state.isRunning || !state.startTime) {
            displayTime = formatTime(state.pausedElapsed);
        } else {
            displayTime = formatTime(state.pausedElapsed + (Date.now() - state.startTime));
        }
    }

    // Start/stop interval based on timer running state
    $: if ($timerState.isRunning) {
        if (!timerInterval) {
            timerInterval = setInterval(updateDisplayTime, 100);
        }
    } else {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        updateDisplayTime();
    }
    $: imageFrameCount = $drawingConfig.imageFrameArray?.length || 0;
    $: isRevealing = $drawingConfig.isRevealImage || false;
    $: frameViewIcon = $drawingConfig.isFrameView || false;

    onMount(() => {
        helpModal.open();
    });

    onDestroy(() => {
        if (timerInterval) {
            clearInterval(timerInterval);
        }
    });

    function selectExample(id: string) {
        currentExampleId = id;
        onSelectExample(id);
    }

    function toggleFrameView() {
        drawingConfig.update((state) => ({
            ...state,
            isFrameView: !state.isFrameView,
        }));
        handleReset();
    }

    function toggleReveal() {
        drawingConfig.update((state) => ({
            ...state,
            isRevealImage: !state.isRevealImage,
        }));
    }

    function togglePause() {
        pauseIcon = !pauseIcon;
        if (pauseIcon) {
            resumeTimer();
        } else {
            pauseTimer();
        }
        onPause();
    }

    function handleReset() {
        resetTimer();
        onReset();
        // If paused, resume the animation so it matches the timer state
        if (!pauseIcon) {
            pauseIcon = true;
            onPause(); // Toggle loop back to running
        }
    }
</script>

<div class="navbar bg-base-100 h-16">
    <div class="flex-1">
        <a class="btn btn-ghost text-xl" href="https://pointillizer.org">Pointillizer</a>
    </div>

    <!-- MOBILE MENU -->
    <div class="dropdown dropdown-end lg:hidden">
        <div tabindex="0" role="button" class="btn btn-ghost">
            <IconMenu class="w-6 h-6" />
        </div>
        <ul tabindex="0" role="menu" class="dropdown-content menu bg-base-100 rounded-box z-[1] w-64 p-2 shadow mt-4">
            <li><button on:click={() => uploadModal.open()}><IconUpload class="w-5 h-5" /> Load Files</button></li>
            <li>
                <details>
                    <summary><IconDatabase class="w-5 h-5" /> {currentExampleName || "Examples"}</summary>
                    <ul>
                        {#each EXAMPLES as example}
                            <li>
                                <button
                                    class={currentExampleId === example.id ? "active" : ""}
                                    on:click={() => selectExample(example.id)}
                                >
                                    {example.name}
                                </button>
                            </li>
                        {/each}
                    </ul>
                </details>
            </li>
            <div class="divider my-1"></div>
            <li class="menu-title text-xs font-mono text-base-content/70 px-4 py-1">{displayTime}</li>
            <li>
                <button on:click={togglePause}>
                    {#if pauseIcon}<IconPause class="w-5 h-5" /> Pause{:else}<IconPlayArrow class="w-5 h-5" /> Play{/if}
                </button>
            </li>
            <li><button on:click={handleReset}><IconRefresh class="w-5 h-5" /> Reset</button></li>
            <li><button on:click={onResolve}><IconImage class="w-5 h-5" /> Reveal</button></li>
            <li><button on:click={toggleReveal}><IconImageSearch class="w-5 h-5" /> Highlight</button></li>
            <li>
                <details>
                    <summary
                        ><IconSettings class="w-5 h-5" /> Settings ({$drawingConfig.animationSpeed}x · {$drawingConfig.dotSize}px)</summary
                    >
                    <div class="p-2">
                        <SettingsPanel />
                    </div>
                </details>
            </li>
            <div class="divider my-1"></div>
            <li>
                <button on:click={toggleFrameView}
                    ><IconLayoutGrid class="w-5 h-5" /> {frameViewIcon ? "Hide" : "Show"} Frame View</button
                >
            </li>
            <li><button on:click={onSaveFrame}><IconSave class="w-5 h-5" /> Save Frame</button></li>
            <li>
                <button on:click={onClearAllFrames}
                    ><IconDeleteForeverOutline class="w-5 h-5" /> Clear All Frames</button
                >
            </li>
            <div class="divider my-1"></div>
            <li><button on:click={onDownload}><IconDownload class="w-5 h-5" /> Download</button></li>
            <li><button on:click={() => helpModal.open()}><IconHelp class="w-5 h-5" /> Help</button></li>
        </ul>
    </div>

    <!-- DESKTOP NAV -->
    <div class="hidden lg:flex justify-end items-center gap-2">
        <!-- IMPORT GROUP -->
        <button class="btn btn-ghost gap-2" on:click={() => uploadModal.open()}>
            <IconUpload class="w-5 h-5" />
            Load Files
        </button>

        <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost flex gap-2">
                <IconDatabase class="w-5 h-5" />
                {currentExampleName || "Examples"}
            </div>
            <ul
                tabindex="0"
                role="menu"
                class="dropdown-content menu bg-base-100 rounded-box z-[1] w-56 p-2 shadow mt-4"
            >
                {#each EXAMPLES as example}
                    <li>
                        <button
                            class={currentExampleId === example.id ? "active" : ""}
                            on:click={() => selectExample(example.id)}
                        >
                            {example.name}
                        </button>
                    </li>
                {/each}
            </ul>
        </div>

        <div class="w-px h-6 bg-base-300"></div>

        <!-- PLAYBACK GROUP -->
        <span class="font-mono text-sm text-base-content/70 min-w-[3.5rem] text-center">{displayTime}</span>

        <button
            class={`btn btn-ghost transition-colors duration-200 ${!pauseIcon ? ACTIVE_HIGHLIGHT : ""}`}
            on:click={togglePause}
            title={pauseIcon ? "Pause animation" : "Resume animation"}
        >
            {#if pauseIcon}
                <IconPause class="w-5 h-5" />
            {:else}
                <IconPlayArrow class="w-5 h-5" />
            {/if}
        </button>

        <button class="btn btn-ghost" on:click={handleReset} title="Reset the canvas">
            <IconRefresh class="w-5 h-5" />
        </button>

        <button class="btn btn-ghost" on:click={onResolve} title="Reveal image">
            <IconImage class="w-5 h-5" />
        </button>

        <button
            class={`btn btn-ghost ${isRevealing ? ACTIVE_HIGHLIGHT : ""}`}
            on:click={toggleReveal}
            title={isRevealing ? "Hide reveal view" : "Highlight image"}
        >
            <IconImageSearch class="w-5 h-5" />
        </button>

        <!-- Settings Dropdown -->
        <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost gap-1 text-sm" title="Settings">
                <IconSettings class="w-5 h-5" />
                <span class="font-normal">{$drawingConfig.animationSpeed}x · {$drawingConfig.dotSize}px</span>
            </div>
            <div
                tabindex="0"
                role="menu"
                class="dropdown-content bg-base-100 rounded-box z-[1] w-80 p-4 shadow mt-4"
            >
                <SettingsPanel />
            </div>
        </div>

        <div class="w-px h-6 bg-base-300"></div>

        <!-- FRAMES GROUP -->
        <div class="dropdown dropdown-end">
            <div
                tabindex="0"
                role="button"
                class={`btn btn-ghost flex gap-2 relative transition-colors duration-200 ${frameViewIcon ? ACTIVE_HIGHLIGHT : ""}`}
            >
                <div class="relative">
                    <IconLayoutGrid class="w-5 h-5" />
                    {#if imageFrameCount > 0}
                        <span class="badge badge-error badge-sm absolute -top-1 -right-1">
                            {imageFrameCount}
                        </span>
                    {/if}
                </div>
                Frame View
            </div>

            <ul
                tabindex="0"
                role="menu"
                class="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow mt-4"
            >
                <li>
                    <button on:click={toggleFrameView} title={frameViewIcon ? "Hide Frame View" : "Show Frame View"}>
                        {#if !frameViewIcon}
                            <IconVisibility class="w-5 h-5" />
                            Show Frame View
                        {:else}
                            <IconVisibilityOff class="w-5 h-5" />
                            Hide Frame View
                        {/if}
                    </button>
                </li>
                <li>
                    <button on:click={onSaveFrame}>
                        <IconSave class="w-5 h-5" />
                        Save Frame
                    </button>
                </li>
                <li>
                    <button on:click={onClearAllFrames}>
                        <IconDeleteForeverOutline class="w-5 h-5" />
                        Clear All Frames
                    </button>
                </li>
            </ul>
        </div>

        <div class="w-px h-6 bg-base-300"></div>

        <!-- EXPORT GROUP -->
        <button class="btn btn-ghost gap-2" on:click={onDownload} title="Download canvas as PNG">
            <IconDownload class="w-5 h-5" />
            Download
        </button>

        <button class="btn btn-ghost" on:click={() => helpModal.open()} title="Help">
            <IconHelp class="w-5 h-5" />
        </button>
    </div>
</div>

<HelpModal bind:this={helpModal} examples={EXAMPLES} onSelectExample={selectExample} />
<UploadModal bind:this={uploadModal} {onFilesSelected} />
