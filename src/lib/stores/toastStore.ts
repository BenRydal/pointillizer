import { writable } from "svelte/store";

export interface Toast {
    id: number;
    message: string;
}

function createToastStore() {
    const { subscribe, update } = writable<Toast[]>([]);
    let nextId = 0;

    return {
        subscribe,
        error: (message: string, duration = 5000) => {
            const id = nextId++;
            update((toasts) => [...toasts, { id, message }]);
            if (duration > 0) {
                setTimeout(() => {
                    update((toasts) => toasts.filter((t) => t.id !== id));
                }, duration);
            }
        },
        remove: (id: number) => {
            update((toasts) => toasts.filter((t) => t.id !== id));
        },
    };
}

export const toastStore = createToastStore();
