import { writable } from "svelte/store";
import type { AppMode } from "./drawingConfig";

interface TimerState {
    startTime: number | null;
    pausedElapsed: number;
    isRunning: boolean;
}

export const timerState = writable<TimerState>({
    startTime: null,
    pausedElapsed: 0,
    isRunning: false,
});

export function formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function pauseTimer() {
    timerState.update((state) => {
        if (!state.isRunning || !state.startTime) return state;
        return {
            pausedElapsed: state.pausedElapsed + (Date.now() - state.startTime),
            startTime: null,
            isRunning: false,
        };
    });
}

export function resumeTimer() {
    timerState.update((state) => {
        if (state.isRunning) return state;
        return { ...state, startTime: Date.now(), isRunning: true };
    });
}

export function resetTimer() {
    timerState.set({ startTime: Date.now(), pausedElapsed: 0, isRunning: true });
}

export function resetTimerToZero() {
    timerState.set({ startTime: null, pausedElapsed: 0, isRunning: false });
}

/**
 * Sync timer state with app mode transitions.
 *
 * Timer behavior by transition:
 * - * → empty: STOP (reset to zero)
 * - empty/video-* → image-running: RESET (start fresh)
 * - image-paused → image-running: RESUME
 * - video-preview → video-running: RESET (start fresh)
 * - video-paused → video-running: RESUME
 * - *-running → *-paused: PAUSE
 * - * → video-preview: PAUSE
 */
export function syncTimerWithMode(mode: AppMode, prevMode: AppMode) {
    // Stop timer when returning to empty
    if (mode === "empty") {
        resetTimerToZero();
        return;
    }

    // Reset timer when starting/restarting animation
    if (mode === "image-running" && prevMode !== "image-paused") {
        resetTimer();
        return;
    }
    if (mode === "video-running" && prevMode === "video-preview") {
        resetTimer();
        return;
    }

    // Pause timer
    if (mode.endsWith("-paused") || mode === "video-preview") {
        pauseTimer();
        return;
    }

    // Resume timer
    if (mode.endsWith("-running") && prevMode.endsWith("-paused")) {
        resumeTimer();
    }
}
