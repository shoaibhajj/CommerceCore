import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * uiSlice manages global UI state that needs to be shared
 * across multiple components (not local component state).
 *
 * Examples: sidebar open/close, active modals, global loading
 */
type UiState = {
  isSidebarOpen: boolean;
  activeModal: string | null; // modal ID or null
};

const initialState: UiState = {
  isSidebarOpen: true,
  activeModal: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    openModal: (state, action: PayloadAction<string>) => {
      state.activeModal = action.payload;
    },
    closeModal: (state) => {
      state.activeModal = null;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;
