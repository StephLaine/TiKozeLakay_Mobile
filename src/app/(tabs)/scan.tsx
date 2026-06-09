import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MobileScreenBackground } from '@/components/ui/mobile-screen-background';
import { Pressable3D } from '@/components/ui/pressable-3d';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { isDocumentScannerAvailable, scanDocumentPage } from '@/utils/document-scan';
import { isOcrSupported } from '@/utils/extract-text-from-image';
import { runOcrPipeline, type PipelineStep } from '@/utils/run-ocr-pipeline';

type ScanImage = {
  sourceUri: string;
  enhancedUri: string;
};

const STEP_LABELS: Record<PipelineStep | 'idle' | 'scan', string> = {
  idle: 'Ready',
  scan: 'Scanning document…',
  enhance: 'Enhancing image…',
  ocr: 'Reading text with ML Kit…',
};

export default function ScanScreen() {
  const [image, setImage] = useState<ScanImage | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [pipelineStep, setPipelineStep] = useState<PipelineStep | 'idle' | 'scan'>('idle');
  const [error, setError] = useState<string | null>(null);

  const ocrAvailable = isOcrSupported();
  const documentScannerAvailable = isDocumentScannerAvailable();
  const isBusy = pipelineStep !== 'idle';
  const ocrEngine = Platform.OS === 'web' ? 'Tesseract' : 'ML Kit';

  const processSourceUri = useCallback(async (sourceUri: string) => {
    setError(null);
    setExtractedText('');

    try {
      const result = await runOcrPipeline(sourceUri, setPipelineStep);
      setImage({ sourceUri: result.sourceUri, enhancedUri: result.enhancedUri });
      setExtractedText(result.text);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Could not read text from this image. Try another photo.';
      setError(message);
    } finally {
      setPipelineStep('idle');
    }
  }, []);

  const scanDocument = useCallback(async () => {
    if (!documentScannerAvailable) {
      return;
    }

    setPipelineStep('scan');

    try {
      const scanned = await scanDocumentPage();
      if (!scanned) {
        setPipelineStep('idle');
        return;
      }

      await processSourceUri(scanned.uri);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Document scan failed. Try again or upload from photos.';
      setError(message);
      setPipelineStep('idle');
    }
  }, [documentScannerAvailable, processSourceUri]);

  const pickImage = useCallback(async () => {
    if (!ocrAvailable) {
      Alert.alert(
        'Not supported',
        'This device does not support on-device text recognition (iOS 16+ or Android 5+ required).',
      );
      return;
    }

    setError(null);

    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Photos access needed',
            'Please allow access to your photo library to choose an image.',
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsEditing: false,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      await processSourceUri(result.assets[0].uri);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Could not open the selected image.';
      setError(message);
      setPipelineStep('idle');
    }
  }, [ocrAvailable, processSourceUri]);

  const clearAll = useCallback(() => {
    setImage(null);
    setExtractedText('');
    setError(null);
    setPipelineStep('idle');
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <MobileScreenBackground />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Scan text</Text>
          <Text style={styles.headerSubtitle}>
            Document scan → enhance → {ocrEngine} OCR
          </Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {!ocrAvailable ? (
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>Device not supported</Text>
              <Text style={styles.bannerText}>
                On-device OCR needs iOS 16+ or Android 5+.
              </Text>
            </View>
          ) : (
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>OCR pipeline</Text>
              <Text style={styles.bannerText}>
                {documentScannerAvailable
                  ? 'Scan crops and straightens the page, then we boost contrast before ML Kit reads the text.'
                  : 'Upload an image — we resize, grayscale, and boost contrast before OCR. On phone, use Scan document for best accuracy.'}
              </Text>
            </View>
          )}

          {isBusy ? (
            <View style={styles.statusCard}>
              <Text style={styles.statusText}>{STEP_LABELS[pipelineStep]}</Text>
            </View>
          ) : null}

          {documentScannerAvailable ? (
            <Pressable3D
              disabled={isBusy || !ocrAvailable}
              label="Scan document"
              loading={pipelineStep === 'scan'}
              onPress={scanDocument}
            />
          ) : null}

          <Pressable3D
            disabled={isBusy || !ocrAvailable}
            label={image ? 'Upload another image' : 'Upload from photos'}
            loading={pipelineStep === 'enhance' || pipelineStep === 'ocr'}
            onPress={pickImage}
          />

          {image ? (
            <View style={styles.previewCard}>
              <Text style={styles.previewLabel}>Enhanced for OCR</Text>
              <Image
                source={{ uri: image.enhancedUri }}
                style={styles.previewImage}
                contentFit="contain"
              />
              <Text style={styles.previewCaption}>Original capture</Text>
              <Image
                source={{ uri: image.sourceUri }}
                style={styles.sourcePreview}
                contentFit="contain"
              />
              <Pressable onPress={clearAll} style={({ pressed }) => pressed && styles.pressed}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>
                {documentScannerAvailable
                  ? 'Scan a document or upload a photo'
                  : 'Upload a photo with text'}
              </Text>
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {(extractedText || isBusy) && !error ? (
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Extracted text</Text>
              <Text style={styles.resultBody} selectable>
                {isBusy
                  ? STEP_LABELS[pipelineStep]
                  : extractedText || 'No text found in this image.'}
              </Text>
            </View>
          ) : null}
        </ScrollView>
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
    paddingBottom: Spacing.two,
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  banner: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    gap: Spacing.one,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  bannerText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: 'rgba(98, 89, 202, 0.35)',
    borderRadius: 14,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  placeholder: {
    minHeight: 160,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: Spacing.four,
  },
  placeholderText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 15,
    textAlign: 'center',
  },
  previewCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1d212f',
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#EAEDF7',
  },
  previewCaption: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8F8FB1',
    marginTop: Spacing.one,
  },
  sourcePreview: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F4F5FB',
  },
  clearText: {
    color: '#6259CA',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: Spacing.one,
  },
  errorBox: {
    backgroundColor: 'rgba(253, 96, 116, 0.2)',
    borderRadius: 14,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(253, 96, 116, 0.45)',
  },
  errorText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  resultCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1d212f',
  },
  resultBody: {
    fontSize: 16,
    lineHeight: 24,
    color: '#1d212f',
  },
  pressed: {
    opacity: 0.85,
  },
});
