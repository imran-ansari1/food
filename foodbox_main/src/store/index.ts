export { store } from "./store";
export type { RootState, AppDispatch } from "./store";
export { selectAuth, login, logout, restoreFromStorage } from "./authSlice";
export type { AuthState, PersistedUser } from "./authSlice";
export {
  selectDataApp,
  setLoginStatus,
  loginUser,
  logoutUser,
  toggleMenu,
  setBgColor,
  setUsername,
  setDeviceWidth,
} from "./dataAppSlice";
export type { DataAppState } from "./dataAppSlice";
