export function isDocumentScannerAvailable(): boolean {
  return false;
}

export async function scanDocumentPage(): Promise<{ uri: string } | null> {
  return null;
}
