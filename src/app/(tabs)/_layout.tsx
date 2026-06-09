import { Href, Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useAuth } from '@/contexts/auth-context';

export default function TabsLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect href={'/login' as Href} />;
  }

  return <AppTabs />;
}
