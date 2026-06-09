import { Href, Redirect } from 'expo-router';

import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/contexts/auth-context';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e1a4a' }}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href={'/record' as Href} />;
  }

  return <Redirect href={'/login' as Href} />;
}
