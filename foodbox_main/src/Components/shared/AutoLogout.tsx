import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { FaExclamationTriangle } from "react-icons/fa";
import type { RootState, AppDispatch } from "../../store/store";
import { logout } from "../../store/authSlice";

const AutoLogout: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const checkExpiration = () => {
      try {
        const { exp }: { exp: number } = jwtDecode(token);
        if (exp < Date.now() / 1000) {
          setShowModal(true);
        }
      } catch {
        dispatch(logout());
        navigate("/login");
      }
    };

    const intervalId = setInterval(checkExpiration, 5000);
    return () => clearInterval(intervalId);
  }, [isAuthenticated, token, dispatch, navigate]);

  const handleLogout = () => {
    setShowModal(false);
    dispatch(logout());
    navigate("/login"); 
  };

  if (!showModal) return null;

  return (
    <div
      className="fixed inset-0 bg-white/40 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={handleLogout}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <div className="bg-[#ffe5e7] p-4 rounded-full">
            <FaExclamationTriangle className="text-[#e52b34] text-3xl" />
          </div>
        </div>

        <h5 className="text-2xl font-bold text-gray-800 text-center mb-2">
          Session Expired
        </h5>
        <p className="text-gray-600 text-center mb-6 text-sm">
          Your session has ended. Please log in again to continue.
        </p>

        <div className="flex justify-center">
          <button
            onClick={handleLogout}
            className="bg-[#e52b34] hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-md transition duration-200"
          >
            Login Again
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoLogout;
