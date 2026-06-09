import { enhanceGrayscalePixels, OCR_TARGET_WIDTH } from '@/utils/enhance-image-core';

export type EnhancedImage = {
  uri: string;
  width: number;
  height: number;
};

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = uri;
  });
}

export async function enhanceImageForOcr(uri: string): Promise<EnhancedImage> {
  const image = await loadImage(uri);
  const scale = image.width > OCR_TARGET_WIDTH ? OCR_TARGET_WIDTH / image.width : 1;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not prepare image for enhancement.');
  }

  context.drawImage(image, 0, 0, width, height);
  const imageData = context.getImageData(0, 0, width, height);
  enhanceGrayscalePixels(imageData.data, width, height, 4);
  context.putImageData(imageData, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Could not encode image.'))),
      'image/jpeg',
      0.92,
    );
  });

  return {
    uri: URL.createObjectURL(blob),
    width,
    height,
  };
}
