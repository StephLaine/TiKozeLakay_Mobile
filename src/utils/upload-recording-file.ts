import { Platform } from 'react-native';

function guessMimeType(uri: string, fallback?: string) {
  const lower = uri.toLowerCase();
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.m4a')) return 'audio/m4a';
  if (lower.endsWith('.webm')) return 'audio/webm';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  if (fallback) return fallback;
  return Platform.OS === 'web' ? 'audio/webm' : 'audio/m4a';
}

function guessFileName(uri: string, mimeType: string) {
  const parts = uri.split('/');
  const last = parts[parts.length - 1];
  if (last && last.includes('.')) {
    return last.split('?')[0];
  }

  const ext = mimeType.includes('webm')
    ? 'webm'
    : mimeType.includes('wav')
      ? 'wav'
      : mimeType.includes('mpeg')
        ? 'mp3'
        : 'm4a';
  return `recording-${Date.now()}.${ext}`;
}

/** Append a recorded file to multipart form data (web + native). */
export async function appendRecordingToFormData(formData: FormData, fileUri: string) {
  if (Platform.OS === 'web') {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const mimeType = blob.type || guessMimeType(fileUri);
    const fileName = guessFileName(fileUri, mimeType);
    formData.append('file', blob, fileName);
    return;
  }

  const mimeType = guessMimeType(fileUri);
  formData.append('file', {
    uri: fileUri,
    name: guessFileName(fileUri, mimeType),
    type: mimeType,
  } as unknown as Blob);
}
