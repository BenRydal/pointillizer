import type p5 from "p5";
import { drawingConfig } from "../../stores/drawingConfig";

export function createP5Video(p5: p5, videoSrc: string): p5.MediaElement {
    const p5Vid = p5.createVideo([videoSrc]);
    const videoElt = p5Vid.elt as HTMLVideoElement;

    // Configure video element
    videoElt.loop = false;
    videoElt.currentTime = 0;
    videoElt.load();

    // Set a small initial time to show the first frame
    setTimeout(() => {
        try {
            videoElt.currentTime = 0.1;
        } catch (e) {
            console.warn("Could not set initial currentTime", e);
        }
    }, 50);

    // Trigger redraws when video loads
    videoElt.addEventListener("loadeddata", () => {
        p5.redraw();
        let frameCount = 0;
        const redrawFrames = () => {
            frameCount++;
            p5.redraw();
            if (frameCount < 3) requestAnimationFrame(redrawFrames);
        };
        requestAnimationFrame(redrawFrames);
    });

    p5Vid.hide();
    p5Vid.volume(0);

    // Sync video state with store
    videoElt.onplay = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: true }));
    videoElt.onpause = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: false }));
    videoElt.onended = () => drawingConfig.update((s) => ({ ...s, isVideoPlaying: false }));

    return p5Vid;
}
