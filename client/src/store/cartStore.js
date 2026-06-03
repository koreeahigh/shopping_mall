import { create } from 'zustand';
import axios from '@/api/axios';

const useCartStore = create((set) => ({
  items: [],
  total: 0,

  fetchCart: async () => {
    try {
      const res = await axios.get('/cart');
      set({ items: res.data.items, total: res.data.total });
    } catch {
      set({ items: [], total: 0 });
    }
  },

  setCart: (items, total) => set({ items, total }),

  clearCart: () => set({ items: [], total: 0 }),
}));

export default useCartStore;
