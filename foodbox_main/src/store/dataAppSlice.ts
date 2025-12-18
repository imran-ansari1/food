import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export interface DataAppState {
  loginstatus: boolean;
  username: string;
  showmenu: boolean;
  bgColor: string;
  deviceWidth: number;
}

const initialState: DataAppState = {
  loginstatus: false,
  username: "User 1",
  showmenu: false,
  bgColor: "white",
  deviceWidth: window.innerWidth,
};

const dataAppSlice = createSlice({
  name: "dataApp",
  initialState,
  reducers: {
    setLoginStatus(state, action: PayloadAction<boolean>) {
      state.loginstatus = action.payload;
    },
    toggleLoginStatus(state) {
      state.loginstatus = !state.loginstatus;
    },
    loginUser(state) {
      state.loginstatus = true;
    },
    logoutUser(state) {
      state.loginstatus = false;
    },
    toggleMenu(state) {
      state.showmenu = !state.showmenu;
    },
    setBgColor(state, action: PayloadAction<string>) {
      state.bgColor = action.payload;
    },
    setUsername(state, action: PayloadAction<string>) {
      state.username = action.payload;
    },
    setDeviceWidth(state, action: PayloadAction<number>) {  // ← new
      state.deviceWidth = action.payload;
    },
  },
});

export const {
  setLoginStatus,
  toggleLoginStatus,
  loginUser,
  logoutUser,
  toggleMenu,
  setBgColor,
  setUsername,
  setDeviceWidth,
} = dataAppSlice.actions;

export const selectDataApp = (state: RootState) => state.dataApp;

export default dataAppSlice.reducer;
