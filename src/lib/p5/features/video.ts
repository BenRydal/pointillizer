import type p5 from "p5";
import { drawingConfig, setLoading } from "../../stores/drawingConfig";
import { extractDominantColors } from "../utils/colorExtraction";

export function createP5Video(p5: p5, videoSrc: string): p5.MediaElement {
    setLoading(true);
    const p5Vid = p5.createVideo([videoSrc]);
    const videoElt = p5Vid.elt as HTMLVideoElement;

    videoElt.loop = false;
    p5Vid.hide();
    p5Vid.volume(0);

    // When video is ready, seek to show first frame and clear loading state
    videoElt.addEventListener(
        "canplay",
        () => {
            setLoading(false);
            videoElt.currentTime = 0.1;
        },
        { once: true }
    );

    // Handle video load errors
    videoElt.addEventListener("error", () => setLoading(false), { once: true });

    // After seek completes, redraw and extract colors
    videoElt.addEventListener(
        "seeked",
        () => {
            requestAnimationFrame(() => {
                p5.redraw();
                const frame = p5Vid.get();
                if (frame?.width > 0 && frame?.height > 0) {
                    const dominantColors = extractDominantColors(frame);
                    drawingConfig.update((s) => ({ ...s, dominantColors, isSelectiveColorEnabled: false }));
                }
            });
        },
        { once: true }
    );

    // Sync video state with store
    videoElt.onplay = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: true }));
    videoElt.onpause = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: false }));
    videoElt.onended = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: false }));

    return p5Vid;
}
