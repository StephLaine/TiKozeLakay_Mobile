import type { SymbolViewProps } from 'expo-symbols';
import { Platform } from 'react-native';

/** Pick the correct SF Symbol / Material icon name per platform. */
export function symbolName(
  ios: string,
  android = ios,
  web = android,
): SymbolViewProps['name'] {
  if (Platform.OS === 'ios') {
    return ios as SymbolViewProps['name'];
  }
  if (Platform.OS === 'android') {
    return android as SymbolViewProps['name'];
  }
  return web as SymbolViewProps['name'];
}
