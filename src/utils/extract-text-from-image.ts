export function isOcrSupported(): boolean {
  return false;
}

export async function extractTextFromImage(_uri: string): Promise<string> {
  throw new Error('OCR is not available on this platform.');
}
