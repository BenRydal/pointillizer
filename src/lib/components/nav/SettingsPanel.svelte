<script lang="ts">
    import IconCircle from "~icons/material-symbols/radio-button-unchecked";
    import IconCircleOutlined from "~icons/material-symbols/circle-outline";
    import IconSquare from "~icons/material-symbols/crop-square";
    import IconSquareOutlined from "~icons/material-symbols/square-outline";
    import IconPlus from "~icons/material-symbols/add";
    import IconSlash from "~icons/material-symbols/line-weight";

    import { drawingConfig, type ShapeType } from "#lib/stores/drawingConfig.ts";

    const shapeOptions: { name: ShapeType; icon: typeof IconCircle }[] = [
        { name: "circle", icon: IconCircle },
        { name: "circleOutlined", icon: IconCircleOutlined },
        { name: "square", icon: IconSquare },
        { name: "squareOutlined", icon: IconSquareOutlined },
        { name: "plus", icon: IconPlus },
        { name: "slash", icon: IconSlash },
    ];

    function toggleColorEnabled(index: number) {
        drawingConfig.update((config) => {
            const newColors = [...config.dominantColors];
            newColors[index] = { ...newColors[index], enabled: !newColors[index].enabled };
            return { ...config, dominantColors: newColors };
        });
    }

    function setAllColors(enabled: boolean) {
        drawingConfig.update((config) => ({
            ...config,
            dominantColors: config.dominantColors.map((c) => ({ ...c, enabled })),
        }));
    }
</script>

<div class="w-full space-y-4">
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
        <input type="range" min="1" max="50" bind:value={$drawingConfig.dotSize} class="range range-sm w-full" />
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
    <div class="w-full" role="group" aria-labelledby="shape-label">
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
                            Exact matches only
                        {:else if $drawingConfig.colorTolerance < 65}
                            Balanced
                        {:else}
                            Similar colors included
                        {/if}
                    </p>
                </div>
            {/if}
        {:else}
            <p class="text-xs text-base-content/50 mt-2">Load an image to extract colors</p>
        {/if}
    </div>
</div>
