export type EnhancedImage = {
  uri: string;
  width: number;
  height: number;
};

export async function enhanceImageForOcr(uri: string): Promise<EnhancedImage> {
  throw new Error(`Image enhancement is not available on ${uri}.`);
}
