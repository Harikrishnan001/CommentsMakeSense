export const FPS = 30;
export const TEXT = "Comments Make Sense";

const START = 24;
const jitter = [0, 1, -1, 1, 0, -1, 1, 0, 1, -1];

// Frame at which each character appears.
export const keyFrames = (() => {
  const frames = [];
  let f = START;
  for (let i = 0; i < TEXT.length; i++) {
    frames.push(f);
    let gap = 3 + jitter[i % jitter.length];
    if (TEXT[i] === " ") gap += 3;
    f += gap;
  }
  return frames;
})();

const lastKey = keyFrames[keyFrames.length - 1];
export const CTRL_FRAME = lastKey + 30;
export const ESC_FRAME = CTRL_FRAME - 8;
export const SLASH_FRAME = CTRL_FRAME + 3;
export const FADE_LENGTH = 20;
export const DURATION = SLASH_FRAME + 60 + FADE_LENGTH;
