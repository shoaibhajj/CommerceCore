import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi';
import cartReducer from './slices/cartSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    // RTK Query reducer - handles all server state (products, categories, etc.)
    [baseApi.reducerPath]: baseApi.reducer,

    // Client state reducers
    cart: cartReducer,
    ui: uiReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      // RTK Query middleware handles: cache, invalidation, polling, etc.
      baseApi.middleware
    ),
});

// TypeScript types exported for use across the app
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
