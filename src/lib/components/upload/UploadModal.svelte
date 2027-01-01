<script lang="ts">
    import IconUpload from "~icons/material-symbols/upload";
    import IconImage from "~icons/material-symbols/image";
    import IconVideoFile from "~icons/material-symbols/video-file";
    import IconClose from "~icons/material-symbols/close";
    import { toastStore } from "#lib/stores/toastStore.ts";

    export let onFilesSelected: (files: File[]) => void;

    let isDragging = false;
    let fileInput: HTMLInputElement;
    let modalElement: HTMLDialogElement;

    export function open() {
        modalElement?.showModal();
    }

    export function close() {
        modalElement?.close();
    }

    function handleDragOver(e: DragEvent) {
        e.preventDefault();
        isDragging = true;
    }

    function handleDragLeave(e: DragEvent) {
        e.preventDefault();
        isDragging = false;
    }

    function handleDrop(e: DragEvent) {
        e.preventDefault();
        isDragging = false;

        const files = e.dataTransfer?.files;
        if (files?.length) {
            processFiles(Array.from(files));
        }
    }

    function handleFileSelect(e: Event) {
        const input = e.target as HTMLInputElement;
        if (input.files?.length) {
            processFiles(Array.from(input.files));
        }
        input.value = "";
    }

    function processFiles(files: File[]) {
        const validFiles = files.filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));

        if (validFiles.length === 0) {
            toastStore.error("Please select image or video files.");
            return;
        }

        if (validFiles.length < files.length) {
            toastStore.error(`${files.length - validFiles.length} invalid file(s) skipped.`);
        }

        onFilesSelected(validFiles);
        close();
    }

    function handleBrowseClick() {
        fileInput?.click();
    }
</script>

<dialog bind:this={modalElement} class="modal">
    <div class="modal-box w-11/12 max-w-2xl">
        <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" on:click={close}>
            <IconClose class="w-5 h-5" />
        </button>

        <h3 class="font-bold text-xl mb-4 flex items-center gap-2">
            <IconUpload class="w-6 h-6" />
            Upload Files
        </h3>

        <div
            class="border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
                   {isDragging ? 'border-primary bg-primary/10' : 'border-base-300 hover:border-primary/50'}"
            on:dragover={handleDragOver}
            on:dragleave={handleDragLeave}
            on:drop={handleDrop}
            on:click={handleBrowseClick}
            role="button"
            tabindex="0"
            on:keydown={(e) => e.key === "Enter" && handleBrowseClick()}
        >
            <div class="flex flex-col items-center gap-4">
                <div class="flex gap-4 text-base-content/50">
                    <IconImage class="w-12 h-12" />
                    <IconVideoFile class="w-12 h-12" />
                </div>

                <div>
                    <p class="text-lg font-medium">
                        {isDragging ? "Drop files here" : "Drag & drop files here"}
                    </p>
                    <p class="text-base-content/60 mt-1">or click to browse</p>
                </div>

                <p class="text-sm text-base-content/50 mt-2">
                    Supports images and videos. Select multiple files to add them to the frame view.
                </p>
            </div>
        </div>

        <input
            bind:this={fileInput}
            type="file"
            class="hidden"
            accept="image/*,video/*"
            multiple
            on:change={handleFileSelect}
        />

        <div class="modal-action">
            <button class="btn btn-ghost" on:click={close}>Cancel</button>
            <button class="btn btn-primary" on:click={handleBrowseClick}>
                <IconUpload class="w-5 h-5" />
                Browse Files
            </button>
        </div>
    </div>

    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
