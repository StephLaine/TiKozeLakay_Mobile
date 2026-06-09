import { scanDocument } from 'expo-document-scanner';

export function isDocumentScannerAvailable(): boolean {
  return true;
}

export async function scanDocumentPage(): Promise<{ uri: string } | null> {
  try {
    const result = await scanDocument({
      maxNumDocuments: 1,
      quality: 0.95,
      scannerMode: 'full',
      galleryImportAllowed: true,
    });

    if (result.pages.length === 0) {
      return null;
    }

    return { uri: result.pages[0].uri };
  } catch (error) {
    if (error instanceof Error && /cancel/i.test(error.message)) {
      return null;
    }
    throw error;
  }
}
