import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RecordButton3D } from '@/components/ui/record-button-3d';
import { SpruhaColors } from '@/constants/spruha-theme';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { ApiError } from '@/services/api-client';
import {
  fetchSessionContext,
  uploadRecording,
  type SessionContext,
} from '@/services/audio-api';

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function PlaybackCard({ uri }: { uri: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);

  return (
    <View style={styles.playbackCard}>
      <Text style={styles.playbackLabel}>Preview</Text>
      <Text style={styles.playbackTime}>{formatDuration(status.duration || 0)}</Text>
      <Pressable
        onPress={() => (status.playing ? player.pause() : player.play())}
        style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}>
        <Text style={styles.playButtonText}>{status.playing ? 'Pause' : 'Play'}</Text>
      </Pressable>
    </View>
  );
}

function UploadStatusCard({
  status,
  message,
  hasNext,
  onRetry,
  onNext,
}: {
  status: 'idle' | 'uploading' | 'success' | 'error';
  message: string | null;
  hasNext: boolean;
  onRetry?: () => void;
  onNext?: () => void;
}) {
  if (status === 'idle' && !message) return null;

  return (
    <View
      style={[
        styles.statusCard,
        status === 'success' && styles.statusCardSuccess,
        status === 'error' && styles.statusCardError,
      ]}>
      <View style={styles.statusRow}>
        {status === 'uploading' ? (
          <ActivityIndicator color={SpruhaColors.primary} size="small" />
        ) : (
          <Text style={styles.statusIcon}>
            {status === 'success' ? '✓' : status === 'error' ? '✗' : '↑'}
          </Text>
        )}
        <Text style={styles.statusTitle}>
          {status === 'uploading'
            ? 'Uploading…'
            : status === 'success'
              ? 'Saved'
              : status === 'error'
                ? 'Upload failed'
                : 'Ready'}
        </Text>
      </View>

      {message ? <Text style={styles.statusMessage}>{message}</Text> : null}

      {status === 'success' && hasNext && onNext ? (
        <Pressable
          onPress={onNext}
          style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}>
          <Text style={styles.nextButtonText}>Next phrase →</Text>
        </Pressable>
      ) : null}

      {status === 'error' && onRetry ? (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
          <Text style={styles.retryButtonText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function RecordScreen() {
  const router = useRouter();
  const { logout, token, user } = useAuth();

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [sessionContext, setSessionContext] = useState<SessionContext | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [contextError, setContextError] = useState<string | null>(null);
  const [contextLoading, setContextLoading] = useState(false);

  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const currentPhrase = sessionContext?.phrases[phraseIndex] ?? null;
  const phraseCount = sessionContext?.phrases.length ?? 0;
  const hasNextPhrase = phraseIndex < phraseCount - 1;

  const loadSessionContext = useCallback(async () => {
    if (!token) return;
    setContextLoading(true);
    setContextError(null);
    try {
      const ctx = await fetchSessionContext(token);
      setSessionContext(ctx);
      setPhraseIndex(0);
    } catch (err) {
      setSessionContext(null);
      setContextError(err instanceof Error ? err.message : 'Could not load session.');
    } finally {
      setContextLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSessionContext();
  }, [loadSessionContext]);

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionGranted(status.granted);
      if (!status.granted) {
        Alert.alert('Microphone access needed', 'Please allow microphone access to record.');
        return;
      }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    })();
  }, []);

  const performUpload = async (uri: string) => {
    if (!token || !user || !sessionContext || !currentPhrase) {
      setUploadStatus('error');
      setUploadMessage('Session not ready. Please wait.');
      return;
    }

    setUploadStatus('uploading');
    setUploadMessage(null);

    try {
      const result = await uploadRecording(
        token,
        uri,
        user.id,
        currentPhrase.id,
        sessionContext.talkerId,
      );
      setUploadStatus('success');
      setUploadMessage(`Audio #${result.id} saved.`);
    } catch (err) {
      setUploadStatus('error');
      setUploadMessage(
        err instanceof ApiError || err instanceof Error ? err.message : 'Upload failed.',
      );
    }
  };

  const handleRecordPress = async () => {
    if (!permissionGranted) {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionGranted(status.granted);
      if (!status.granted) return;
    }

    if (uploadStatus === 'uploading') return;

    if (recorderState.isRecording) {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (uri) {
        setRecordedUri(uri);
        await performUpload(uri);
      }
      return;
    }

    setRecordedUri(null);
    setUploadStatus('idle');
    setUploadMessage(null);
    await audioRecorder.prepareToRecordAsync();
    audioRecorder.record();
  };

  const handleNextPhrase = () => {
    setRecordedUri(null);
    setUploadStatus('idle');
    setUploadMessage(null);
    setPhraseIndex((i) => i + 1);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login' as Href);
  };

  const isRecording = recorderState.isRecording;
  const isUploading = uploadStatus === 'uploading';
  const duration = isRecording ? recorderState.durationMillis / 1000 : 0;
  const canRecord = permissionGranted !== false && !isUploading && !contextLoading && !!sessionContext;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Record</Text>
              {user ? (
                <Text style={styles.headerSubtitle}>Signed in as {user.username}</Text>
              ) : null}
            </View>
            <Pressable onPress={handleLogout} style={({ pressed }) => pressed && styles.pressed}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>

        {/* Phrase context card */}
        <View style={styles.contextSection}>
          {contextLoading ? (
            <View style={styles.contextCard}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.contextLoadingText}>Loading phrases…</Text>
            </View>
          ) : sessionContext && currentPhrase ? (
            <View style={styles.contextCard}>
              <View style={styles.contextCardRow}>
                <Text style={styles.contextLabel}>Phrase</Text>
                <Text style={styles.contextProgress}>
                  {phraseIndex + 1} / {phraseCount}
                </Text>
              </View>
              <Text style={styles.contextPhrase}>{currentPhrase.text}</Text>
              <Text style={styles.contextMeta}>Talker · {sessionContext.talkerName}</Text>
            </View>
          ) : (
            <View style={[styles.contextCard, styles.contextCardError]}>
              <Text style={styles.contextErrorText}>
                {contextError ?? 'Session unavailable.'}
              </Text>
              <Pressable
                onPress={loadSessionContext}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <Text style={styles.retryButtonText}>Reload</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Record button */}
        <View style={styles.center}>
          {isUploading ? (
            <View style={styles.uploadingIndicator}>
              <ActivityIndicator color="#fff" size="large" />
            </View>
          ) : (
            <RecordButton3D
              disabled={!canRecord}
              isRecording={isRecording}
              onPress={handleRecordPress}
            />
          )}

          <Text style={styles.hint}>
            {isUploading
              ? 'Uploading…'
              : isRecording
                ? 'Tap to stop & upload'
                : canRecord
                  ? 'Tap to record'
                  : 'Waiting for session…'}
          </Text>

          {isRecording ? (
            <Text style={styles.timer}>{formatDuration(duration)}</Text>
          ) : null}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {permissionGranted === false ? (
            <View style={styles.permissionBanner}>
              <Text style={styles.permissionText}>Microphone permission is required.</Text>
            </View>
          ) : null}

          <UploadStatusCard
            hasNext={hasNextPhrase}
            message={uploadMessage}
            onNext={handleNextPhrase}
            onRetry={recordedUri ? () => performUpload(recordedUri) : undefined}
            status={uploadStatus}
          />

          {recordedUri && !isRecording && !isUploading ? (
            <PlaybackCard uri={recordedUri} />
          ) : null}
        </View>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1e1a4a',
  },
  safeArea: {
    flex: 1,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  signOutText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
    paddingTop: Spacing.one,
  },
  contextSection: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  contextCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.one,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  contextCardError: {
    borderColor: 'rgba(253, 96, 116, 0.5)',
  },
  contextCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contextLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  contextProgress: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontWeight: '600',
  },
  contextPhrase: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    marginTop: Spacing.one,
  },
  contextMeta: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    marginTop: Spacing.one,
  },
  contextLoadingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  contextErrorText: {
    color: '#fca5a5',
    fontSize: 14,
    lineHeight: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  uploadingIndicator: {
    width: 96 + 48,
    height: 96 + 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
    fontWeight: '500',
  },
  timer: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 22,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  permissionBanner: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  permissionText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    textAlign: 'center',
  },
  statusCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  statusCardSuccess: {
    borderWidth: 1,
    borderColor: 'rgba(22, 163, 74, 0.25)',
  },
  statusCardError: {
    borderWidth: 1,
    borderColor: 'rgba(253, 96, 116, 0.35)',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  statusIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: SpruhaColors.primary,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: SpruhaColors.text,
  },
  statusMessage: {
    fontSize: 14,
    color: SpruhaColors.textMuted,
    lineHeight: 20,
  },
  nextButton: {
    alignSelf: 'flex-start',
    backgroundColor: SpruhaColors.primary,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    marginTop: Spacing.one,
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: SpruhaColors.danger,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    marginTop: Spacing.one,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  playbackCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  playbackLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: SpruhaColors.text,
  },
  playbackTime: {
    fontSize: 28,
    fontWeight: '300',
    color: SpruhaColors.primary,
    fontVariant: ['tabular-nums'],
  },
  playButton: {
    backgroundColor: SpruhaColors.primary,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.two,
    borderRadius: 12,
    marginTop: Spacing.one,
  },
  playButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.85,
  },
});
