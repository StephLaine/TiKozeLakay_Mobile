import { isSupported, recognizeText } from 'expo-mlkit-ocr';

export function isOcrSupported(): boolean {
  return isSupported();
}

export async function extractTextFromImage(uri: string): Promise<string> {
  const result = await recognizeText(uri);
  return result.text.trim();
}
