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

    function tryExample() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) modal.close();
        onSelectExample("example-1");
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
                    <summary><IconDatabase class="w-5 h-5" /> Examples</summary>
                    <ul>
                        {#each EXAMPLES as example}
                            <li><button on:click={() => onSelectExample(example.id)}>{example.name}</button></li>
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
                Examples
            </div>
            <ul
                tabindex="0"
                role="menu"
                class="dropdown-content menu bg-base-100 rounded-box z-[1] w-56 p-2 shadow mt-4"
            >
                {#each EXAMPLES as example}
                    <li><button on:click={() => onSelectExample(example.id)}>{example.name}</button></li>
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
    <div class="modal-box w-11/12 max-w-3xl">
        <h3 class="font-bold text-2xl mb-4 text-center flex items-center justify-center gap-2">
            <IconHelp class="text-xl" /> Pointillizer
        </h3>

        <div class="space-y-4 text-lg">
            <p>
                Welcome to the Pointillizer! This open-source tool lets you create playful animations to
                visualize and experience images and video in new ways.
            </p>

            <ul class="space-y-3">
                <li class="flex items-start gap-3">
                    <IconUpload class="text-xl mt-0.5 flex-shrink-0" />
                    <span><strong>Load</strong> an image, video, or example</span>
                </li>
                <li class="flex items-start gap-3">
                    <IconPlayCircle class="text-xl mt-0.5 flex-shrink-0" />
                    <span>
                        <strong>Watch</strong> it pointillize, then
                        <span class="inline-flex items-center gap-0.5">pause <IconPause class="text-base" /></span>,
                        <span class="inline-flex items-center gap-0.5">reset <IconRefresh class="text-base" /></span>, or
                        <span class="inline-flex items-center gap-0.5">reveal <IconImage class="text-base" /></span>
                    </span>
                </li>
                <li class="flex items-start gap-3">
                    <IconSettings class="text-xl mt-0.5 flex-shrink-0" />
                    <span><strong>Customize</strong> speed, dot size, and shape</span>
                </li>
                <li class="flex items-start gap-3">
                    <IconLayoutGrid class="text-xl mt-0.5 flex-shrink-0" />
                    <span><strong>Save frames</strong> to compare side-by-side</span>
                </li>
                <li class="flex items-start gap-3">
                    <IconKeyboard class="text-xl mt-0.5 flex-shrink-0" />
                    <span>
                        <strong>Shortcuts:</strong>
                        <kbd class="kbd kbd-sm">space</kbd> play/pause,
                        <kbd class="kbd kbd-sm">r</kbd> reset,
                        <kbd class="kbd kbd-sm">i</kbd> reveal
                    </span>
                </li>
            </ul>

            <div class="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2 text-sm">
                <IconPrivacyTip class="text-lg text-emerald-600 flex-shrink-0" />
                <span class="text-emerald-800">
                    <strong>Privacy:</strong> Everything runs in your browser. No data is uploaded or transmitted.
                </span>
            </div>

            <div class="flex justify-center gap-2">
                <a href="https://youtu.be/JizqVOjp73g" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                    <IconPlayArrow class="text-lg" /> Watch Demo
                </a>
                <button class="btn btn-ghost" on:click={tryExample}>
                    <IconPlayCircle class="text-lg" /> Try an Example
                </button>
            </div>
        </div>

        <details class="mt-6">
            <summary class="cursor-pointer text-sm text-base-content/60 hover:text-base-content">
                Credits & Citation
            </summary>
            <div class="text-sm text-base-content/70 mt-3 italic space-y-2">
                <p>
                    The Pointillizer is an <a
                        href="https://github.com/BenRydal/pointillizer"
                        class="link link-primary"
                        target="_blank">open-source project</a
                    >
                    built with Svelte and p5.js licensed under GNU GPLv3, developed by Ben Rydal Shapiro, Deborah Silvis,
                    Edwin Zhao, and others with support from the National Science Foundation. Special thanks to
                    <a href="https://thecodingtrain.com" class="link link-primary" target="_blank">Dan Shiffman</a>
                    and the <a href="https://p5js.org" class="link link-primary" target="_blank">p5.js community</a> for
                    inspiration. Sample image data from Photography Project UK; rights remain with original creators. If
                    using Pointillizer in your research, kindly reference:
                </p>
                <p>
                    Shapiro, B.R., Silvis, D., & Hall, R. (2025). Visualization as Theory and Experience: Interactive
                    Qualitative Data Visualization for the Learning Sciences. Journal of the Learning Sciences. <a
                        href="https://doi.org/10.1080/10508406.2025.2537945"
                        class="link link-primary"
                        target="_blank">https://doi.org/10.1080/10508406.2025.2537945</a
                    >
                </p>
            </div>
        </details>

        <div class="modal-action mt-6">
            <a href="https://forms.gle/7BenvArUhixRUAtn8" target="_blank" class="btn btn-ghost"> Feedback </a>
            <form method="dialog">
                <button class="btn btn-primary">Close</button>
            </form>
        </div>
    </div>

    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<UploadModal bind:this={uploadModal} {onFilesSelected} />
