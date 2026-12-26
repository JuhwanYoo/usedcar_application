import { useRouter } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen safeBottom>
      <EmptyState
        icon="help-circle-outline"
        title="화면을 찾을 수 없어요"
        description="주소가 바뀌었거나 없는 화면이에요."
        action={<Button label="처음으로" onPress={() => router.replace('/')} />}
      />
    </Screen>
  );
}
