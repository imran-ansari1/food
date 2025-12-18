// src/components/DataApp.tsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import {
  loginUser,
  logoutUser as dataAppLogout,
  toggleMenu,
  setDeviceWidth,
  selectDataApp,
} from "../../store/dataAppSlice";
import { logout as authLogout, selectAuth } from "../../store/authSlice";
import type { AppDispatch } from "../../store/store";

const DataApp: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Redux slices
  const { showmenu, bgColor, deviceWidth } = useSelector(selectDataApp);
  const { isAuthenticated } = useSelector(selectAuth);

  // On mount: subscribe to resize events
  useEffect(() => {
    const onResize = () => dispatch(setDeviceWidth(window.innerWidth));
    window.addEventListener("resize", onResize);
    // also set initial width once
    dispatch(setDeviceWidth(window.innerWidth));

    return () => window.removeEventListener("resize", onResize);
  }, [dispatch]);

  const handleLogout = () => {
    // 1) clear auth in authSlice (which also clears localStorage)
    dispatch(authLogout());
    // 2) clear any dataApp flags if needed
    dispatch(dataAppLogout());
    // 3) navigate to login
    navigate("/login");
  };

  // Example: you can still dispatch loginUser() if you need that flag anywhere
  const handleLoginFlag = () => {
    dispatch(loginUser());
  };

  const handleToggleMenu = () => {
    dispatch(toggleMenu());
  };

  const isMobile = deviceWidth < 768;

  return (
    <div
      className="app-wrapper"
      style={{
        backgroundColor: bgColor,
        flexDirection: isMobile ? "column" : "row",
      }}
    >
      {/* If you need to guard parts of the UI: */}
      {/* {!isAuthenticated && <p className="text-center mb-4">Please log in.</p>} */}

      {/* Otherwise render the app: */}
      {children}

      {/* Example controls (you can remove these): */}
      {/* 
      <button onClick={handleToggleMenu}>
        {showmenu ? 'Hide' : 'Show'} Menu
      </button>
      <button onClick={handleLogout}>Logout</button>
      */}
    </div>
  );
};

export default DataApp;
