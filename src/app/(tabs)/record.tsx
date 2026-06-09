import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MobileScreenBackground } from '@/components/ui/mobile-screen-background';
import { RecordButton3D } from '@/components/ui/record-button-3d';
import { BottomTabInset, Spacing } from '@/constants/theme';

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
      <Text style={styles.playbackLabel}>Last recording</Text>
      <Text style={styles.playbackTime}>{formatDuration(status.duration || 0)}</Text>
      <Pressable
        onPress={() => (status.playing ? player.pause() : player.play())}
        style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}>
        <Text style={styles.playButtonText}>{status.playing ? 'Pause' : 'Play'}</Text>
      </Pressable>
    </View>
  );
}

export default function RecordScreen() {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionGranted(status.granted);

      if (!status.granted) {
        Alert.alert(
          'Microphone access needed',
          'Please allow microphone access to record your voice.',
        );
        return;
      }

      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
    })();
  }, []);

  const handleRecordPress = async () => {
    if (!permissionGranted) {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionGranted(status.granted);
      if (!status.granted) {
        return;
      }
    }

    if (recorderState.isRecording) {
      await audioRecorder.stop();
      if (audioRecorder.uri) {
        setRecordedUri(audioRecorder.uri);
      }
      return;
    }

    setRecordedUri(null);
    await audioRecorder.prepareToRecordAsync();
    audioRecorder.record();
  };

  const isRecording = recorderState.isRecording;
  const duration = isRecording ? recorderState.durationMillis / 1000 : 0;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <MobileScreenBackground />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Record</Text>
          <Text style={styles.headerSubtitle}>
            {isRecording ? 'Tap to stop' : 'Hold your story in your voice'}
          </Text>
        </View>

        <View style={styles.center}>
          <Text style={styles.timer}>{formatDuration(duration)}</Text>
          <RecordButton3D
            disabled={permissionGranted === false}
            isRecording={isRecording}
            onPress={handleRecordPress}
          />
          <Text style={styles.hint}>{isRecording ? 'Recording…' : 'Tap to record'}</Text>
        </View>

        <View style={styles.footer}>
          {permissionGranted === false ? (
            <View style={styles.permissionBanner}>
              <Text style={styles.permissionText}>Microphone permission is required.</Text>
            </View>
          ) : null}
          {recordedUri && !isRecording ? <PlaybackCard uri={recordedUri} /> : null}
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
  headerTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 15,
    marginTop: Spacing.one,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  timer: {
    color: '#fff',
    fontSize: 56,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
    fontWeight: '500',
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
  playbackCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
    transform: [{ perspective: 800 }, { rotateX: '2deg' }],
  },
  playbackLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1d212f',
  },
  playbackTime: {
    fontSize: 28,
    fontWeight: '300',
    color: '#6259CA',
    fontVariant: ['tabular-nums'],
  },
  playButton: {
    backgroundColor: '#6259CA',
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
