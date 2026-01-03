<script lang="ts">
    import IconHelp from "~icons/material-symbols/help-outline";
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
</script>

<div class="navbar bg-base-100 h-16">
    <div class="flex-1">
        <a class="btn btn-ghost text-xl" href="https://pointillizer.org">Pointillizer</a>
    </div>
    <div class="flex justify-end items-center gap-2">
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
                <li><button on:click={() => onSelectExample("example-1")}>Kindergarten Activity</button></li>
                <li><button on:click={() => onSelectExample("example-2")}>Museum Exhibit</button></li>
                <li><button on:click={() => onSelectExample("example-3")}>Napoleon's March</button></li>
                <li><button on:click={() => onSelectExample("example-4")}>Ali vs. Sonny Liston</button></li>
                <li><button on:click={() => onSelectExample("example-5")}>Nagasaki Mushroom Cloud</button></li>
                <li><button on:click={() => onSelectExample("example-6")}>Pillars of Creation</button></li>
                <li><button on:click={() => onSelectExample("example-7")}>Migrant Mother</button></li>
                <li><button on:click={() => onSelectExample("example-8")}>Horse in Motion</button></li>
            </ul>
        </div>

        <div class="w-px h-6 bg-base-300"></div>

        <!-- PLAYBACK GROUP -->
        <button
            class={`btn btn-ghost transition-colors duration-200 ${!pauseIcon ? ACTIVE_HIGHLIGHT : ""}`}
            on:click={() => {
                pauseIcon = !pauseIcon;
                onPause();
            }}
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
                <!-- Animation Speed Slider -->
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Animation Speed: {$drawingConfig.animationSpeed} x</span>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        step="1"
                        bind:value={$drawingConfig.animationSpeed}
                        class="range range-sm w-full"
                        on:input={(e) =>
                            drawingConfig.update((c) => ({ ...c, animationSpeed: parseInt(e.currentTarget.value) }))}
                    />
                </label>

                <!-- Dot Size Slider -->
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Dot Size: {$drawingConfig.dotSize} px</span>
                    <input
                        type="range"
                        min="1"
                        max="50"
                        step="1"
                        bind:value={$drawingConfig.dotSize}
                        class="range range-sm w-full"
                        on:input={(e) =>
                            drawingConfig.update((c) => ({ ...c, dotSize: parseInt(e.currentTarget.value) }))}
                    />
                </label>

                <!-- Divider line -->
                <div class="divider my-2"></div>

                <!-- Magnify Size Slider -->
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Highlight Size: {$drawingConfig.highlightSize} px</span>
                    <input
                        type="range"
                        min="10"
                        max="100"
                        step="1"
                        bind:value={$drawingConfig.highlightSize}
                        class="range range-sm w-full"
                        on:input={(e) =>
                            drawingConfig.update((c) => ({ ...c, highlightSize: parseInt(e.currentTarget.value) }))}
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

        <div class="space-y-4 text-base">
            <p>
                Welcome to the <strong>Pointillizer</strong>! This interactive tool lets you apply the artistic
                technique of pointillism to visualize and experience images and video in playful, dynamic ways.
            </p>

            <ul class="space-y-2">
                <li class="flex items-start gap-2">
                    <IconUpload class="text-xl mt-1" />
                    <span>
                        <strong>Upload</strong> an <strong>image</strong> or <strong>video</strong>, or select an
                        <strong>example dataset</strong>.
                    </span>
                </li>
                <li class="flex items-start gap-2">
                    <IconPlayCircle class="text-xl mt-1" />
                    <span>
                        Your image will <strong>start pointillizing</strong> automatically. Use the top menu to
                        <strong class="inline-flex items-center gap-1">
                            pause
                            <IconPause class="text-base" />
                        </strong>,
                        <strong class="inline-flex items-center gap-1">
                            reset
                            <IconRefresh class="text-base" />
                        </strong>, or
                        <strong class="inline-flex items-center gap-1">
                            resolve
                            <IconImage class="text-base" />
                        </strong> the image.
                    </span>
                </li>

                <li class="flex items-start gap-2">
                    <IconSettings class="text-xl mt-1" />
                    <span>
                        <strong>Adjust</strong> the <em>animation speed</em>, <em>dot size</em>, and other settings in
                        the <strong>settings</strong> menu.
                    </span>
                </li>
                <li class="flex items-start gap-2">
                    <IconLayoutGrid class="text-xl mt-1" />
                    <span>
                        Use the <strong>frame view menu</strong> to <em>save images</em> or <em>video frames</em> and compare
                        them side-by-side.
                    </span>
                </li>
                <li class="flex items-start gap-2">
                    <IconKeyboard class="text-xl mt-1" />
                    <span>
                        Try using keyboard shortcuts like
                        <kbd class="kbd kbd-sm">space</kbd> to play/pause,
                        <kbd class="kbd kbd-sm">r</kbd> to reset the canvas, or
                        <kbd class="kbd kbd-sm">i</kbd> to resolve the image.
                    </span>
                </li>
            </ul>

            <p class="text-success font-medium flex items-center gap-2">
                <IconPrivacyTip class="text-xl" />
                All your data stays local on your device. Nothing is uploaded or stored externally.
            </p>

            <p class="text-center">
                <a href="https://youtu.be/JizqVOjp73g" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                    <IconPlayArrow class="text-lg" /> Watch Demonstration Video
                </a>
            </p>
        </div>

        <div class="text-sm text-base-content/70 mt-6 italic space-y-2">
            <p>
                The Pointillizer is an <a
                    href="https://github.com/BenRydal/pointillizer"
                    class="link link-primary"
                    target="_blank">open-source project</a
                >
                built with Svelte and p5.js licensed under GNU GPLv3, developed by Ben Rydal Shapiro, Deborah Silvis, Edwin
                Zhao, and others with support from the National Science Foundation. Special thanks to
                <a href="https://thecodingtrain.com" class="link link-primary" target="_blank">Dan Shiffman</a>
                and the <a href="https://p5js.org" class="link link-primary" target="_blank">p5.js community</a> for inspiration.
                Sample image data from Photography Project UK; rights remain with original creators. If using Pointillizer
                in your research, kindly reference:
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
