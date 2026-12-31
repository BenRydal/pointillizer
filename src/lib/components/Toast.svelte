<script lang="ts">
    import { toastStore } from "#lib/stores/toastStore.ts";
    import IconClose from "~icons/material-symbols/close";
    import IconError from "~icons/material-symbols/error-outline";
</script>

{#if $toastStore.length > 0}
    <div class="toast toast-top toast-end z-50">
        {#each $toastStore as toast (toast.id)}
            <div class="alert alert-error shadow-lg">
                <IconError class="w-5 h-5" />
                <span>{toast.message}</span>
                <button class="btn btn-ghost btn-sm" on:click={() => toastStore.remove(toast.id)} aria-label="Dismiss">
                    <IconClose class="w-4 h-4" />
                </button>
            </div>
        {/each}
    </div>
{/if}
