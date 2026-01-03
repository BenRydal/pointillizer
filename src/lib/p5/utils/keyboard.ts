export interface KeyboardHandlers {
    onToggleLoop: () => void;
    onReset: () => void;
    onResolve: () => void;
}

/**
 * Set up keyboard event listeners for the canvas
 * Returns a cleanup function to remove the listener
 */
export function setupKeyboardHandlers(handlers: KeyboardHandlers): () => void {
    const handleKeydown = (e: KeyboardEvent) => {
        if (e.code === "Space") {
            e.preventDefault();
            handlers.onToggleLoop();
        } else if (e.key.toLowerCase() === "r") {
            e.preventDefault();
            handlers.onReset();
        } else if (e.key.toLowerCase() === "i") {
            e.preventDefault();
            handlers.onResolve();
        }
    };

    window.addEventListener("keydown", handleKeydown);

    return () => window.removeEventListener("keydown", handleKeydown);
}
