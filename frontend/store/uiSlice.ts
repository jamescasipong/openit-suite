import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  sidebarOpen: boolean;
  activeTab: string;
  notificationsCount: number;
}

const initialState: UIState = {
  sidebarOpen: true,
  activeTab: "dashboard",
  notificationsCount: 0,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    setNotificationsCount: (state, action: PayloadAction<number>) => {
      state.notificationsCount = action.payload;
    },
    incrementNotificationsCount: (state) => {
      state.notificationsCount += 1;
    },
    clearNotificationsCount: (state) => {
      state.notificationsCount = 0;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  setActiveTab,
  setNotificationsCount,
  incrementNotificationsCount,
  clearNotificationsCount,
} = uiSlice.actions;

export default uiSlice.reducer;
