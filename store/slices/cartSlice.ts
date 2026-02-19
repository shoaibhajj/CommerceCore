import { createSlice, createSelector, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

// Types defined close to where they're used (colocation principle)
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sku?: string;
};

type CartState = {
  items: CartItem[];
  isDrawerOpen: boolean;
};

const initialState: CartState = {
  items: [],
  isDrawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<Omit<CartItem, 'quantity'>>) => {
      // Check if item already exists in cart
      const existingItem = state.items.find((item) => item.id === action.payload.id);

      if (existingItem) {
        // If exists, just increment quantity (immutable update via Immer under the hood)
        existingItem.quantity += 1;
      } else {
        // If new, push with quantity: 1
        state.items.push({ ...action.payload, quantity: 1 });
      }
    },

    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },

    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((item) => item.id === action.payload.id);
      if (item) {
        // If quantity reaches 0, remove the item
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter((i) => i.id !== action.payload.id);
        } else {
          item.quantity = action.payload.quantity;
        }
      }
    },

    toggleCartDrawer: (state) => {
      state.isDrawerOpen = !state.isDrawerOpen;
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addItem, removeItem, updateQuantity, toggleCartDrawer, clearCart } =
  cartSlice.actions;

// ============ SELECTORS ============
/**
 * Memoized selectors using createSelector (Reselect pattern).
 * These only recompute when their input selectors change.
 *
 * BAD:  const total = useSelector(state => state.cart.items.reduce(...))
 *       → recalculates on EVERY render
 *
 * GOOD: const total = useSelector(selectCartTotal)
 *       → only recalculates when cart.items changes
 */

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartDrawerOpen = (state: RootState) => state.cart.isDrawerOpen;

export const selectCartItemCount = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartTotal = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0)
);

export default cartSlice.reducer;
