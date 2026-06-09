const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Grayscale + histogram stretch + mild contrast boost for OCR. */
export function enhanceGrayscalePixels(
  data: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  channels: 3 | 4,
) {
  const pixelCount = width * height;
  const grays = new Float32Array(pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const idx = i * channels;
    grays[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  }

  let min = 255;
  let max = 0;
  for (let i = 0; i < pixelCount; i++) {
    if (grays[i] < min) {
      min = grays[i];
    }
    if (grays[i] > max) {
      max = grays[i];
    }
  }

  const range = Math.max(max - min, 1);

  for (let i = 0; i < pixelCount; i++) {
    let gray = ((grays[i] - min) / range) * 255;
    gray = clamp((gray - 128) * 1.25 + 128, 0, 255);

    const idx = i * channels;
    const value = Math.round(gray);
    data[idx] = value;
    data[idx + 1] = value;
    data[idx + 2] = value;
    if (channels === 4) {
      data[idx + 3] = 255;
    }
  }
}

export const OCR_TARGET_WIDTH = 2000;
