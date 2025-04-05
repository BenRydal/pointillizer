<script lang="ts">
    import IconHelp from "~icons/material-symbols/help-outline";
    import IconSliders from "~icons/material-symbols/settings";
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
    import IconDeleteOutline from "~icons/material-symbols/delete-outline";
    import IconDeleteForeverOutline from "~icons/material-symbols/delete-forever-outline";

    import { onMount } from "svelte";
    import { drawingConfig } from "$lib/stores/drawingConfig";

    export let onImageUpload: (event: Event) => void;
    export let onVideoUpload: (event: Event) => void;
    export let onSelectExample: (option: string) => void;
    export let onResolve: () => void;
    export let onReset: () => void;
    export let onPause: () => void;
    export let onSaveFrame: () => void;
    export let onClearAllFrames: () => void;
    export let onClearLastFrame: () => void;
    let pauseIcon = true;
    let frameViewIcon = false;

    onMount(() => {
        openHelpModal();
    });

    function handleFileUpload(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;

        if (file.type.startsWith("video/")) {
            onVideoUpload(event);
        } else if (file.type.startsWith("image/")) {
            onImageUpload(event);
        } else {
            alert("Please upload a video or image file");
        }

        (event.target as HTMLInputElement).value = "";
    }

    function openHelpModal() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) {
            modal.showModal();
        }
    }
</script>

<div class="navbar bg-base-100 h-16">
    <div class="flex-1">
        <a class="btn btn-ghost text-xl" href="https://interactiongeography.org">Pointillizer</a>
    </div>
    <div class="flex justify-end items-center gap-2">
        <button
            class="btn btn-ghost"
            on:click={(e) => {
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

        <button class="btn btn-ghost" on:click={onResolve} title="Resolve image">
            <IconImage class="w-5 h-5" />
        </button>

        <button class="btn btn-ghost" on:click={onReset} title="Reset the canvas">
            <IconRefresh class="w-5 h-5" />
        </button>

        <!-- Settings Dropdown -->
        <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost flex gap-2">
                <IconSliders class="w-5 h-5" />
                Settings
            </div>
            <ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-[1] w-80 p-4 shadow mt-4">
                <!-- Animation Speed Slider -->
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Animation Speed: {$drawingConfig.animationSpeed} x</span>
                    <input type="range" min="1" max="100" step="1" bind:value={$drawingConfig.animationSpeed} class="range range-sm w-full" on:input={(e) => drawingConfig.update((c) => ({ ...c, animationSpeed: parseInt(e.currentTarget.value) }))} />
                </label>

                <!-- Dot Size Slider -->
                <label class="label cursor-pointer flex-col items-start gap-2 w-full">
                    <span class="label-text w-full">Dot Size: {$drawingConfig.dotSize} px</span>
                    <input type="range" min="1" max="50" step="1" bind:value={$drawingConfig.dotSize} class="range range-sm w-full" on:input={(e) => drawingConfig.update((c) => ({ ...c, dotSize: parseInt(e.currentTarget.value) }))} />
                </label>
            </ul>
        </div>

        <!-- Views/Frames Dropdown -->
        <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost flex gap-2">
                <IconLayoutGrid class="w-5 h-5" />
                Frame View
            </div>
            <ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-[1] w-80 p-4 shadow mt-4">
                <!-- Buttons Section -->
                <li class="flex gap-2 pb-2 border-b border-gray-300">
                    <button
                        class="btn btn-sm btn-outline w-full flex items-center gap-2 text-gray-800 border-gray-300 hover:bg-gray-200"
                        on:click={(e) => {
                            drawingConfig.update((state) => ({ ...state, isFrameView: !state.isFrameView }));
                            frameViewIcon = !frameViewIcon;
                            onReset();
                        }}
                        title={frameViewIcon ? "Hide Frame View" : "Show Frame View"}
                    >
                        {#if !frameViewIcon}
                            <IconVisibility class="w-5 h-5" />
                            Show Frame View
                        {:else}
                            <IconVisibilityOff class="w-5 h-5" />
                            Hide Frame View
                        {/if}
                    </button>

                    <button class="btn btn-sm btn-outline w-full flex items-center gap-2 text-gray-800 border-gray-300 hover:bg-gray-200" on:click={onSaveFrame}>
                        <IconSave class="w-5 h-5" />
                        Save Frame
                    </button>
                    <button class="btn btn-sm btn-outline w-full flex items-center gap-2 text-gray-800 border-gray-300 hover:bg-gray-200" on:click={onClearLastFrame}>
                        <IconDeleteOutline class="w-5 h-5" />
                        Clear Last Frame
                    </button>
                    <button class="btn btn-sm btn-outline w-full flex items-center gap-2 text-gray-800 border-gray-300 hover:bg-gray-200" on:click={onClearAllFrames}>
                        <IconDeleteForeverOutline class="w-5 h-5" />
                        Clear All Frames
                    </button>
                </li>
            </ul>
        </div>

        <!-- File Upload -->
        <label class="btn btn-ghost gap-2">
            <IconUpload class="w-5 h-5" />
            Load File
            <input type="file" class="hidden" accept="video/*,image/*" on:change={handleFileUpload} />
        </label>

        <!-- Example Data Dropdown -->
        <div class="dropdown dropdown-end">
            <div tabindex="0" role="button" class="btn btn-ghost flex gap-2">
                <IconDatabase class="w-5 h-5" />
                Example Data
            </div>
            <ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-[1] w-80 p-4 shadow mt-4">
                <!-- Example Data Options -->
                <li class="mb-2">
                    <button class="btn btn-sm btn-outline w-full text-gray-800 border-gray-300 hover:bg-gray-200" on:click={() => onSelectExample("example-1")}> Kindergarten Activity </button>
                </li>
                <li class="mb-2">
                    <button class="btn btn-sm btn-outline w-full text-gray-800 border-gray-300 hover:bg-gray-200" on:click={() => onSelectExample("example-2")}> Museum Gallery </button>
                </li>
                <li class="mb-2">
                    <button class="btn btn-sm btn-outline w-full text-gray-800 border-gray-300 hover:bg-gray-200" on:click={() => onSelectExample("example-1")}> Other </button>
                </li>
            </ul>
        </div>

        <!-- Help -->
        <button class="btn btn-ghost" on:click={openHelpModal}>
            <IconHelp class="w-5 h-5" />
        </button>
    </div>
</div>

<dialog id="help_modal" class="modal">
    <div class="modal-box w-11/12 max-w-3xl">
        <h3 class="font-bold text-2xl mb-4 text-center">Pointillizer</h3>
        <p class="py-2">Welcome to the Pointillizer! This interactive tool lets you apply a technique known as pointillism in interactive and playful ways to visualize and experience images and video.</p>

        <p class="py-2"><strong>Here's how it works:</strong></p>
        <ul class="list-disc pl-6 text-gray-700">
            <li><strong>Load</strong> an image, video, or one of the example datasets to begin pointillizing your data</li>
            <li>Use the top menu to <strong>play/pause</strong> the animation, <strong>reset</strong> the canvas, or <strong>resolve</strong> the image</li>
            <li>Use the <strong>Settings Tab</strong> to adjust the pointillizer's <em>animation speed</em> or <em>dot size</em></li>
            <li>Use the <strong>Frame View Tab</strong> to save images or video frames and display them side-by-side to comparatively animate and experience your data</li>
        </ul>

        <p class="py-2 text-center">
            <a href="https://youtu.be/whyit6baEzk" class="text-blue-500 underline" target="_blank" rel="noopener noreferrer">Watch this demonstration video to learn more</a>
        </p>

        <p class="text-sm text-gray-500 mt-4 italic">
            The Pointillizer is an open-source project built with Svelte, JavaScript, and p5.js licensed under the GNU General Public License Version 2.0. It is developed by Ben Rydal Shapiro, Deborah Silvis, Edwin Zhao, and contributors with support from the National Science Foundation #1623690 and #2100784. Special thanks to
            <a href="https://thecodingtrain.com" target="_blank" class="text-blue-500 hover:underline">Dan Shiffman</a> and the
            <a href="https://p5js.org" target="_blank" class="text-blue-500 hover:underline">p5.js community</a>, who inspired this work.
        </p>

        <div class="modal-action">
            <a href="https://forms.gle/jfV6zntsvua4k3XdA" target="_blank" class="btn bg-gray-300 text-black">Feedback</a>
            <form method="dialog">
                <button class="btn">Close</button>
            </form>
        </div>
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
