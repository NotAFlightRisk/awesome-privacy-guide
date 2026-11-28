const MIN_INK = 0.06;

/** True when next to nothing in these RGBA pixels would show on the near-white icon plate */
export function blank(rgba) {
  let ink = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const alpha = rgba[i + 3] / 255;
    if (Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) * alpha + 255 * (1 - alpha) < 215) ink++;
  }
  return ink / (rgba.length / 4) < MIN_INK;
}
