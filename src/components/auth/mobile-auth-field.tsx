import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SpruhaColors } from '@/constants/spruha-theme';

type MobileAuthFieldProps = TextInputProps & {
  label: string;
};

export function MobileAuthField({ label, style, ...props }: MobileAuthFieldProps) {
  return (
    <View style={styles.wrapper}>
      <ThemedText type="smallBold" style={styles.label}>
        {label}
      </ThemedText>
      <View style={styles.inputShell}>
        <TextInput
          placeholderTextColor="rgba(29, 33, 47, 0.45)"
          style={[styles.input, style]}
          {...props}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    color: SpruhaColors.text,
    marginBottom: 8,
    fontSize: 13,
    textAlign: 'left',
  },
  inputShell: {
    backgroundColor: '#f4f5fc',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(98, 89, 202, 0.12)',
    shadowColor: '#6259CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: SpruhaColors.text,
  },
});
