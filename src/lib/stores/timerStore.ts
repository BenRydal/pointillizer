import { writable } from "svelte/store";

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
