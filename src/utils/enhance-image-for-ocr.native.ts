import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import jpeg from 'jpeg-js';

import { enhanceGrayscalePixels, OCR_TARGET_WIDTH } from '@/utils/enhance-image-core';

export type EnhancedImage = {
  uri: string;
  width: number;
  height: number;
};

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function enhanceImageForOcr(uri: string): Promise<EnhancedImage> {
  const normalized = await manipulateAsync(
    uri,
    [{ resize: { width: OCR_TARGET_WIDTH } }],
    { compress: 0.95, format: SaveFormat.JPEG },
  );

  const base64 = await FileSystem.readAsStringAsync(normalized.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const decoded = jpeg.decode(bytes, { useTArray: true });
  enhanceGrayscalePixels(decoded.data, decoded.width, decoded.height, 4);

  const encoded = jpeg.encode(
    { data: decoded.data, width: decoded.width, height: decoded.height },
    92,
  );

  const outPath = `${FileSystem.cacheDirectory}ocr-enhanced-${Date.now()}.jpg`;
  await FileSystem.writeAsStringAsync(outPath, bytesToBase64(encoded.data), {
    encoding: FileSystem.EncodingType.Base64,
  });

  return {
    uri: outPath,
    width: decoded.width,
    height: decoded.height,
  };
}
