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
    import IconPlayCircle from "~icons/material-symbols/play-circle";
    import IconKeyboard from "~icons/material-symbols/keyboard";
    import IconPrivacyTip from "~icons/material-symbols/privacy-tip";
    import IconImageSearch from "~icons/material-symbols/image-search-outline";
    import IconCircle from "~icons/material-symbols/radio-button-unchecked";
    import IconCircleOutlined from "~icons/material-symbols/circle-outline";
    import IconSquare from "~icons/material-symbols/crop-square";
    import IconSquareOutlined from "~icons/material-symbols/square-outline";
    import IconPlus from "~icons/material-symbols/add";
    import IconSlash from "~icons/material-symbols/line-weight";

    import { onMount } from "svelte";
    import { drawingConfig, type ShapeType } from "$lib/stores/drawingConfig";
    import UploadModal from "$lib/components/upload/UploadModal.svelte";

    const ACTIVE_HIGHLIGHT = "bg-blue-200 text-blue-800 hover:bg-blue-300 focus:bg-blue-200 active:bg-blue-300";

    const shapeOptions: { name: ShapeType; icon: typeof IconCircle }[] = [
        { name: "circle", icon: IconCircle },
        { name: "circleOutlined", icon: IconCircleOutlined },
        { name: "square", icon: IconSquare },
        { name: "squareOutlined", icon: IconSquareOutlined },
        { name: "plus", icon: IconPlus },
        { name: "slash", icon: IconSlash },
    ];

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
    let currentExampleId: string | null = null;
    let showCredits = false;

    $: currentExampleName = EXAMPLES.find((e) => e.id === currentExampleId)?.name ?? null;
    $: imageFrameCount = $drawingConfig.imageFrameArray?.length || 0;
    $: isRevealing = $drawingConfig.isRevealImage || false;
    $: frameViewIcon = $drawingConfig.isFrameView || false;

    onMount(() => {
        openHelpModal();
    });

    function openHelpModal() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) {
            modal.showModal();
        }
    }

    function closeHelpModal() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) {
            modal.close();
        }
    }

    function selectExample(id: string) {
        currentExampleId = id;
        closeHelpModal();
        onSelectExample(id);
    }

    function toggleFrameView() {
        drawingConfig.update((state) => ({
            ...state,
            isFrameView: !state.isFrameView,
        }));
        onReset();
    }

    function toggleReveal() {
        drawingConfig.update((state) => ({
            ...state,
            isRevealImage: !state.isRevealImage,
        }));
    }

    function togglePause() {
        pauseIcon = !pauseIcon;
        onPause();
    }

    function toggleColorEnabled(index: number) {
        drawingConfig.update((state) => ({
            ...state,
            dominantColors: state.dominantColors.map((color, i) =>
                i === index ? { ...color, enabled: !color.enabled } : color
            ),
        }));
    }

    function setAllColors(enabled: boolean) {
        drawingConfig.update((state) => ({
            ...state,
            dominantColors: state.dominantColors.map((c) => ({ ...c, enabled })),
        }));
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
            <li>
                <button on:click={togglePause}>
                    {#if pauseIcon}<IconPause class="w-5 h-5" /> Pause{:else}<IconPlayArrow class="w-5 h-5" /> Play{/if}
                </button>
            </li>
            <li><button on:click={onReset}><IconRefresh class="w-5 h-5" /> Reset</button></li>
            <li><button on:click={onResolve}><IconImage class="w-5 h-5" /> Reveal</button></li>
            <li><button on:click={toggleReveal}><IconImageSearch class="w-5 h-5" /> Highlight</button></li>
            <li>
                <details>
                    <summary
                        ><IconSettings class="w-5 h-5" /> Settings ({$drawingConfig.animationSpeed}x · {$drawingConfig.dotSize}px)</summary
                    >
                    <ul class="p-2">
                        <li class="menu-title">Animation Speed: {$drawingConfig.animationSpeed}x</li>
                        <li>
                            <input
                                type="range"
                                min="1"
                                max="100"
                                bind:value={$drawingConfig.animationSpeed}
                                class="range range-sm w-full"
                            />
                        </li>
                        <li class="menu-title">Dot Size: {$drawingConfig.dotSize}px</li>
                        <li>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                bind:value={$drawingConfig.dotSize}
                                class="range range-sm w-full"
                            />
                        </li>
                        <li class="menu-title">Highlight Size: {$drawingConfig.highlightSize}px</li>
                        <li>
                            <input
                                type="range"
                                min="10"
                                max="100"
                                bind:value={$drawingConfig.highlightSize}
                                class="range range-sm w-full"
                            />
                        </li>
                        <li class="menu-title mt-2">Shape</li>
                        <li class="flex gap-1 flex-wrap">
                            {#each shapeOptions as shape}
                                <button
                                    class={`btn btn-sm btn-ghost p-1 ${$drawingConfig.shape === shape.name ? "bg-primary text-primary-content" : ""}`}
                                    on:click={() => drawingConfig.update((c) => ({ ...c, shape: shape.name }))}
                                >
                                    <svelte:component this={shape.icon} class="w-5 h-5" />
                                </button>
                            {/each}
                        </li>
                        <li class="menu-title mt-2">Color Filter</li>
                        <li class="flex items-center justify-between px-2">
                            <span class="text-sm">Enabled</span>
                            <input
                                type="checkbox"
                                class="toggle toggle-sm toggle-primary"
                                checked={$drawingConfig.isSelectiveColorEnabled}
                                on:change={() =>
                                    drawingConfig.update((c) => ({
                                        ...c,
                                        isSelectiveColorEnabled: !c.isSelectiveColorEnabled,
                                    }))}
                                disabled={$drawingConfig.dominantColors.length === 0}
                            />
                        </li>
                        {#if $drawingConfig.dominantColors.length > 0}
                            <li class="grid grid-cols-4 gap-1 p-2">
                                {#each $drawingConfig.dominantColors as color, i}
                                    <button
                                        class="w-8 h-8 rounded border-2 {color.enabled
                                            ? 'border-primary'
                                            : 'border-base-300 opacity-40'}"
                                        style="background-color: rgb({color.r}, {color.g}, {color.b})"
                                        on:click={() => toggleColorEnabled(i)}
                                        disabled={!$drawingConfig.isSelectiveColorEnabled}
                                    ></button>
                                {/each}
                            </li>
                        {/if}
                    </ul>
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
            <li><button on:click={openHelpModal}><IconHelp class="w-5 h-5" /> Help</button></li>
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

        <button class="btn btn-ghost" on:click={onReset} title="Reset the canvas">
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
            <ul
                tabindex="0"
                role="menu"
                class="dropdown-content menu bg-base-100 rounded-box z-[1] w-80 p-4 shadow mt-4"
            >
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Animation Speed: {$drawingConfig.animationSpeed}x</span>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        bind:value={$drawingConfig.animationSpeed}
                        class="range range-sm w-full"
                    />
                </label>

                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Dot Size: {$drawingConfig.dotSize}px</span>
                    <input
                        type="range"
                        min="1"
                        max="50"
                        bind:value={$drawingConfig.dotSize}
                        class="range range-sm w-full"
                    />
                </label>

                <div class="divider my-2"></div>

                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Highlight Size: {$drawingConfig.highlightSize}px</span>
                    <input
                        type="range"
                        min="10"
                        max="100"
                        bind:value={$drawingConfig.highlightSize}
                        class="range range-sm w-full"
                    />
                </label>

                <!-- Shape Selector -->
                <div class="mt-4 w-full" role="group" aria-labelledby="shape-label">
                    <span id="shape-label" class="label-text mb-2 block">Shape</span>
                    <div class="flex gap-2 flex-wrap">
                        {#each shapeOptions as shape}
                            <button
                                class={`btn btn-sm btn-ghost border rounded-md p-2 ${$drawingConfig.shape === shape.name ? "bg-primary text-primary-content" : ""}`}
                                on:click={() => drawingConfig.update((c) => ({ ...c, shape: shape.name }))}
                                aria-label={shape.name}
                                title={shape.name}
                            >
                                <svelte:component this={shape.icon} class="w-5 h-5" />
                            </button>
                        {/each}
                    </div>
                </div>

                <div class="divider my-2"></div>

                <!-- Color Filter -->
                <div class="w-full" role="group" aria-labelledby="selective-color-label">
                    <div class="flex items-center justify-between mb-2">
                        <span id="selective-color-label" class="label-text">Color Filter</span>
                        <input
                            type="checkbox"
                            class="toggle toggle-sm toggle-primary"
                            checked={$drawingConfig.isSelectiveColorEnabled}
                            on:change={() =>
                                drawingConfig.update((c) => ({
                                    ...c,
                                    isSelectiveColorEnabled: !c.isSelectiveColorEnabled,
                                }))}
                            disabled={$drawingConfig.dominantColors.length === 0}
                        />
                    </div>

                    {#if $drawingConfig.dominantColors.length > 0}
                        <div class="grid grid-cols-4 gap-2 mt-2">
                            {#each $drawingConfig.dominantColors as color, i}
                                <button
                                    class="relative w-10 h-10 rounded border-2 transition-all {color.enabled
                                        ? 'border-primary shadow-md'
                                        : 'border-base-300 opacity-40'}"
                                    style="background-color: rgb({color.r}, {color.g}, {color.b})"
                                    on:click={() => toggleColorEnabled(i)}
                                    disabled={!$drawingConfig.isSelectiveColorEnabled}
                                    title="{color.percentage.toFixed(1)}% of image"
                                >
                                    {#if color.enabled && $drawingConfig.isSelectiveColorEnabled}
                                        <span class="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full"></span>
                                    {/if}
                                </button>
                            {/each}
                        </div>

                        <div class="flex gap-1 mt-2">
                            <button class="btn btn-xs" on:click={() => setAllColors(true)}>All</button>
                            <button class="btn btn-xs" on:click={() => setAllColors(false)}>None</button>
                        </div>

                        {#if $drawingConfig.isSelectiveColorEnabled}
                            <div class="mt-3 w-full">
                                <span class="label-text text-xs">Color Tolerance</span>
                                <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    bind:value={$drawingConfig.colorTolerance}
                                    class="range range-xs w-full mt-1"
                                />
                                <div class="flex justify-between text-xs text-base-content/50 mt-1">
                                    <span>Strict</span>
                                    <span>Loose</span>
                                </div>
                                <p class="text-xs text-base-content/40 mt-1 text-center">
                                    {#if $drawingConfig.colorTolerance < 35}
                                        Exact matches only · more white space
                                    {:else if $drawingConfig.colorTolerance < 65}
                                        Balanced
                                    {:else}
                                        Similar colors included · fills in more
                                    {/if}
                                </p>
                            </div>
                        {/if}
                    {:else}
                        <p class="text-xs text-base-content/50 mt-2">Load an image to extract colors</p>
                    {/if}
                </div>
            </ul>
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

        <button class="btn btn-ghost" on:click={openHelpModal} title="Help">
            <IconHelp class="w-5 h-5" />
        </button>
    </div>
</div>

<dialog id="help_modal" class="modal">
    <div class="modal-box w-11/12 max-w-4xl max-h-[90vh] p-0 overflow-y-auto bg-white relative">
        <!-- Decorative dots pattern - full background -->
        <div class="absolute inset-0 opacity-[0.03] pointer-events-none">
            <svg width="100%" height="100%" class="w-full h-full">
                <pattern id="dots-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="10" cy="10" r="2" fill="currentColor" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#dots-pattern)" />
            </svg>
        </div>

        <!-- Hero Section - Gallery Style -->
        <div class="relative px-8 pt-8 pb-6">
            <div class="flex flex-col lg:flex-row items-center gap-6">
                <!-- Framed Artwork -->
                <div class="relative flex-shrink-0">
                    <div
                        class="w-64 h-48 rounded shadow-lg overflow-hidden border-8 border-base-300/50"
                        style="box-shadow: inset 0 0 20px rgba(0,0,0,0.05), 0 8px 32px rgba(0,0,0,0.1);"
                    >
                        <img src="/cover.gif" alt="Pointillizer in action" class="w-full h-full object-cover" />
                    </div>
                    <!-- Frame mat effect -->
                    <div
                        class="absolute -inset-1 -z-10 bg-gradient-to-br from-base-200 to-base-300/50 rounded"
                        style="box-shadow: 0 4px 12px rgba(0,0,0,0.08);"
                    ></div>
                </div>

                <!-- Title & Text -->
                <div class="text-center lg:text-left lg:pl-8">
                    <h3 class="text-3xl font-serif font-light tracking-wide text-base-content mb-2">Pointillizer</h3>

                    <p class="text-base text-base-content/70 max-w-md leading-relaxed italic">
                        An open-source tool to create playful animations that visualize images and video in new ways.
                    </p>

                    <ul class="mt-4 space-y-2 text-base text-base-content/70">
                        <li class="flex items-start gap-2">
                            <IconUpload class="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span><strong>Load</strong> an image, video, or example</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <IconPlayCircle class="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                                <strong>Watch</strong> it pointillize, then
                                <span class="inline-flex items-center gap-0.5">pause <IconPause class="w-3 h-3" /></span>,
                                <span class="inline-flex items-center gap-0.5">reset <IconRefresh class="w-3 h-3" /></span>, or
                                <span class="inline-flex items-center gap-0.5">reveal <IconImage class="w-3 h-3" /></span>
                            </span>
                        </li>
                        <li class="flex items-start gap-2">
                            <IconSettings class="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span><strong>Customize</strong> speed, dot size, and shape</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <IconLayoutGrid class="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span><strong>Save frames</strong> to compare side-by-side</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <IconKeyboard class="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                                <strong>Shortcuts:</strong>
                                <kbd class="kbd kbd-xs">space</kbd> pause,
                                <kbd class="kbd kbd-xs">r</kbd> reset,
                                <kbd class="kbd kbd-xs">i</kbd> reveal
                            </span>
                        </li>
                    </ul>

                    <div class="mt-4 flex items-center gap-2 text-xs text-emerald-600/70">
                        <IconPrivacyTip class="w-4 h-4 flex-shrink-0" />
                        <span>Everything runs in your browser. No data is uploaded.</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Gallery Wall - Examples -->
        <div class="px-8 pb-6">
            <p class="text-center text-sm uppercase tracking-widest text-base-content/40 mb-4 font-medium">
                Try an example
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {#each EXAMPLES as example}
                    <button
                        class="group relative aspect-[4/3] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        style="box-shadow: 0 4px 8px rgba(0,0,0,0.08);"
                        on:click={() => selectExample(example.id)}
                    >
                        <!-- Frame -->
                        <div
                            class="absolute inset-0 border-4 border-base-300/50 group-hover:border-primary/40 transition-colors"
                        ></div>
                        <img
                            src="/data/{example.id}.png"
                            alt={example.name}
                            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <!-- Label plate -->
                        <div
                            class="absolute -bottom-0 left-1/2 -translate-x-1/2 translate-y-0 opacity-0 group-hover:opacity-100 group-hover:-translate-y-2 transition-all duration-300"
                        >
                            <span
                                class="bg-white border border-base-300 px-2 py-1 text-xs text-base-content whitespace-nowrap shadow-sm"
                            >
                                {example.name}
                            </span>
                        </div>
                    </button>
                {/each}
            </div>
        </div>

        <!-- Footer -->
        <div class="border-t border-base-200 px-8 py-4">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-4 text-xs text-base-content/50">
                    <a
                        href="https://github.com/BenRydal/pointillizer"
                        target="_blank"
                        class="hover:text-base-content transition-colors"
                    >
                        Open source
                    </a>
                    <span class="text-base-300">·</span>
                    <a
                        href="https://forms.gle/7BenvArUhixRUAtn8"
                        target="_blank"
                        class="hover:text-base-content transition-colors"
                    >
                        Feedback
                    </a>
                    <span class="text-base-300">·</span>
                    <button
                        type="button"
                        class="hover:text-base-content transition-colors"
                        on:click={() => (showCredits = !showCredits)}
                    >
                        Credits & Citation
                    </button>
                </div>
                <div class="flex items-center gap-2">
                    <a
                        href="https://youtu.be/JizqVOjp73g"
                        target="_blank"
                        class="btn btn-ghost btn-sm flex items-center gap-1"
                    >
                        <IconPlayCircle class="w-4 h-4" /> Watch Tutorial
                    </a>
                    <form method="dialog">
                        <button class="btn btn-primary btn-sm">Start Pointillizing</button>
                    </form>
                </div>
            </div>

            {#if showCredits}
                <div class="text-xs text-base-content/60 leading-relaxed space-y-2 mt-3">
                    <p>
                        The Pointillizer is an open-source project built with Svelte and p5.js, licensed under GNU GPLv3.
                        Developed by Ben Rydal Shapiro, Deborah Silvis, Edwin Zhao, and others with support from the
                        National Science Foundation. Special thanks to
                        <a href="https://thecodingtrain.com" target="_blank" class="link">Dan Shiffman</a> and the
                        <a href="https://p5js.org" target="_blank" class="link">p5.js community</a> for inspiration.
                        Sample image data from Photography Project UK; rights remain with original creators.
                    </p>
                    <p>
                        <strong>Citation:</strong> Shapiro, B.R., Silvis, D., & Hall, R. (2025). Visualization as Theory
                        and Experience. <em>Journal of the Learning Sciences.</em>
                        DOI: <a href="https://doi.org/10.1080/10508406.2025.2537945" target="_blank" class="link"
                            >10.1080/10508406.2025.2537945</a
                        >
                    </p>
                </div>
            {/if}
        </div>
    </div>

    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<UploadModal bind:this={uploadModal} {onFilesSelected} />
