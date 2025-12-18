// src/store/authSlice.ts
import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

// Export the interfaces so they can be used elsewhere
export interface PersistedUser {
  userId: number;
  userType: "admin" | "restaurant" | "user";
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: PersistedUser | null;
  loginStatus: boolean;
  userRole: PersistedUser["userType"] | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  loginStatus: false,
  userRole: null,
};

export const restoreFromStorage = createAsyncThunk(
  "auth/restoreFromStorage",
  async (_, { dispatch }) => {
    const rawToken = localStorage.getItem("token");
    const rawUserId = localStorage.getItem("userid");
    const rawUserType = localStorage.getItem("userType");
    if (!rawToken || !rawUserId || !rawUserType) return;

    try {
      const { exp }: { exp: number } = jwtDecode(rawToken);
      if (exp * 1000 > Date.now()) {
        dispatch(
          authSlice.actions.login({
            token: rawToken,
            user: {
              userId: Number(rawUserId),
              userType: rawUserType as PersistedUser["userType"],
            },
          })
        );
      } else {
        dispatch(authSlice.actions.logout());
      }
    } catch {
      dispatch(authSlice.actions.logout());
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login(
      state,
      action: PayloadAction<{ token: string; user: PersistedUser }>
    ) {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.userRole = action.payload.user.userType;
      state.loginStatus = true;

      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("userid", String(action.payload.user.userId));
      localStorage.setItem("userType", action.payload.user.userType);
    },
    logout(state) {
      Object.assign(state, initialState);
      state.loginStatus = false;
      localStorage.removeItem("token");
      localStorage.removeItem("userid");
      localStorage.removeItem("userType");
      localStorage.removeItem("restaurant_id");
    },
    setLoginStatus(state, action: PayloadAction<AuthState["loginStatus"]>) {
      state.loginStatus = action.payload;
    },
  },
});

export const { login, logout, setLoginStatus } = authSlice.actions;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectUserRole = (state: { auth: AuthState }) => state.auth.userRole;
export const selectLoginStatus = (state: { auth: AuthState }) => state.auth.loginStatus;

export default authSlice.reducer;
