import Tesseract from 'tesseract.js';

export function isOcrSupported(): boolean {
  return true;
}

export async function extractTextFromImage(uri: string): Promise<string> {
  const { data } = await Tesseract.recognize(uri, 'eng', {
    logger: () => {},
  });
  return data.text.trim();
}
