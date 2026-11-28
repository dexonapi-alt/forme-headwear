import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mutateCart, readCart, type Cart } from '@/lib/shopify';

type CartState = { cart: Cart | null; cartId: string | null; open: boolean; busy: boolean; error: string | null; setOpen: (open: boolean) => void; add: (variantId: string, quantity: number) => Promise<void>; update: (lineId: string, quantity: number) => Promise<void>; remove: (lineId: string) => Promise<void>; sync: () => Promise<void> };
export const useCartStore = create<CartState>()(persist((set,get) => {
  const perform = async (action: () => Promise<Cart>) => {
    if (get().busy) return;
    set({ busy: true, error: null });
    try { const cart = await action(); set({ cart, cartId: cart.id }); }
    catch (error) { const message = error instanceof Error ? error.message : 'Please try again.'; if (/cart not found|does not exist/i.test(message)) set({ cart: null, cartId: null }); set({ error: message }); }
    finally { set({ busy: false }); }
  };
  return {
    cart: null, cartId: null, open: false, busy: false, error: null,
    setOpen: open => set({ open }),
    add: async (variantId,quantity) => {
      if (!useCartStore.persist?.hasHydrated()) await useCartStore.persist?.rehydrate();
      set({ open: true });
      await perform(() => { const { cartId,cart } = get(); const line = cart?.lines.nodes.find(l => l.merchandise.id === variantId);
        if (!cartId) return mutateCart('cartCreate', { input: { lines: [{ merchandiseId: variantId, quantity }] } });
        return line ? mutateCart('cartLinesUpdate', { cartId, lines: [{ id: line.id, quantity: line.quantity + quantity }] }) : mutateCart('cartLinesAdd', { cartId, lines: [{ merchandiseId: variantId, quantity }] });
      });
    },
    update: async (lineId,quantity) => { if (quantity <= 0) return get().remove(lineId); const cartId = get().cartId; if (cartId) await perform(() => mutateCart('cartLinesUpdate', { cartId, lines: [{ id: lineId, quantity }] })); },
    remove: async lineId => { const cartId = get().cartId; if (cartId) await perform(() => mutateCart('cartLinesRemove', { cartId, lineIds: [lineId] })); },
    sync: async () => { const { cartId,busy } = get(); if (!cartId || busy) return; set({ busy: true }); try { const cart = await readCart(cartId); set(cart && cart.totalQuantity > 0 ? { cart, error: null } : { cart: null, cartId: null }); } catch (error) { set({ error: error instanceof Error ? error.message : 'Could not refresh your bag.' }); } finally { set({ busy: false }); } },
  };
}, { name: 'forme-shopify-cart', storage: createJSONStorage(() => localStorage), skipHydration: true, partialize: state => ({ cart: state.cart, cartId: state.cartId }) }));
