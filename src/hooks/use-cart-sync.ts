import { useEffect } from 'react';
import { useCartStore } from '@/stores/cart';
export function useCartSync() {
  const sync = useCartStore(state => state.sync);
  useEffect(() => {
    void Promise.resolve(useCartStore.persist?.rehydrate()).then(() => sync());
    const refresh = () => { if (document.visibilityState === 'visible') void sync(); };
    document.addEventListener('visibilitychange',refresh);
    return () => document.removeEventListener('visibilitychange',refresh);
  },[sync]);
}
