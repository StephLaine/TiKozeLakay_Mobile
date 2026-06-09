import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** Dev machine IP from Expo (works on physical device over Wi‑Fi). */
function resolveDevHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) {
    return null;
  }
  return hostUri.split(':')[0] ?? null;
}

/** Base URL for the FastAPI backend (includes `/api`). */
export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  const host = resolveDevHost();
  if (host) {
    return `http://${host}:8000/api`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api';
  }

  return 'http://127.0.0.1:8000/api';
}

export const AUTH_TOKEN_KEY = 'tikozelakay_access_token';
