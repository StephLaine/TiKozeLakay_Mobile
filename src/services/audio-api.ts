import { apiRequest } from '@/services/api-client';
import { appendRecordingToFormData } from '@/utils/upload-recording-file';

type Phrase = { id: number; text: string };
type Talker = { id: number; name?: string };

export type SessionContext = {
  phrases: Phrase[];
  talkerId: number;
  talkerName: string;
};

export type UploadedAudio = {
  id: number;
  file: string;
  status: string;
};

export async function fetchSessionContext(token: string): Promise<SessionContext> {
  const talkerIdFromEnv = process.env.EXPO_PUBLIC_DEFAULT_TALKER_ID;

  const [phrases, talkers] = await Promise.all([
    apiRequest<Phrase[]>('/phrases', { token }),
    apiRequest<Talker[]>('/talkers', { token }),
  ]);

  if (phrases.length === 0 || talkers.length === 0) {
    throw new Error(
      'No phrases or talkers in the database. Restart the backend to seed defaults.',
    );
  }

  const talker = talkerIdFromEnv
    ? (talkers.find((t) => t.id === Number(talkerIdFromEnv)) ?? talkers[0])
    : talkers[0];

  return {
    phrases,
    talkerId: talker.id,
    talkerName: talker.name ?? `Talker #${talker.id}`,
  };
}

export async function uploadRecording(
  token: string,
  fileUri: string,
  collectorId: number,
  phraseId: number,
  talkerId: number,
): Promise<UploadedAudio> {
  const formData = new FormData();
  await appendRecordingToFormData(formData, fileUri);
  formData.append('phrase_id', String(phraseId));
  formData.append('talker_id', String(talkerId));
  formData.append('collector_id', String(collectorId));

  return apiRequest<UploadedAudio>('/audios/create', {
    method: 'POST',
    token,
    formData,
  });
}
