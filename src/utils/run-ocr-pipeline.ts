import { enhanceImageForOcr } from '@/utils/enhance-image-for-ocr';
import { extractTextFromImage } from '@/utils/extract-text-from-image';

export type PipelineStep = 'enhance' | 'ocr';

export type OcrPipelineResult = {
  sourceUri: string;
  enhancedUri: string;
  width: number;
  height: number;
  text: string;
};

export async function runOcrPipeline(
  sourceUri: string,
  onStep?: (step: PipelineStep) => void,
): Promise<OcrPipelineResult> {
  onStep?.('enhance');
  const enhanced = await enhanceImageForOcr(sourceUri);

  onStep?.('ocr');
  const text = await extractTextFromImage(enhanced.uri);

  return {
    sourceUri,
    enhancedUri: enhanced.uri,
    width: enhanced.width,
    height: enhanced.height,
    text,
  };
}
