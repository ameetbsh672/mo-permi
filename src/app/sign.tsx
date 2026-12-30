import { useLocalSearchParams } from 'expo-router';

import { SignScreen } from '@/screens/sign';

export default function Sign() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SignScreen id={id} />;
}
