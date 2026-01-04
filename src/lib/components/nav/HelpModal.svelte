<script lang="ts">
    import IconUpload from "~icons/material-symbols/upload";
    import IconPause from "~icons/material-symbols/pause";
    import IconRefresh from "~icons/material-symbols/refresh";
    import IconImage from "~icons/material-symbols/image";
    import IconSettings from "~icons/material-symbols/settings";
    import IconLayoutGrid from "~icons/material-symbols/grid-view";
    import IconPlayCircle from "~icons/material-symbols/play-circle";
    import IconKeyboard from "~icons/material-symbols/keyboard";
    import IconPrivacyTip from "~icons/material-symbols/privacy-tip";

    export let examples: { id: string; name: string }[];
    export let onSelectExample: (id: string) => void;

    let showCredits = false;

    export function open() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) {
            modal.showModal();
        }
    }

    export function close() {
        const modal = document.getElementById("help_modal");
        if (modal instanceof HTMLDialogElement) {
            modal.close();
        }
    }

    function handleSelectExample(id: string) {
        close();
        onSelectExample(id);
    }
</script>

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
                                <span class="inline-flex items-center gap-0.5">reset <IconRefresh class="w-3 h-3" /></span
                                >, or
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
                {#each examples as example}
                    <button
                        class="group relative aspect-[4/3] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        style="box-shadow: 0 4px 8px rgba(0,0,0,0.08);"
                        on:click={() => handleSelectExample(example.id)}
                    >
                        <!-- Frame -->
                        <div
                            class="absolute inset-0 border-4 border-base-300/50 group-hover:border-primary/40 transition-colors"
                        ></div>
                        <img
                            src="/data/thumbs/{example.id}.webp"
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
