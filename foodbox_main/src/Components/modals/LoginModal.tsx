import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, AppDispatch } from "../../store";
import { useDispatch } from "react-redux";
import axios from "axios";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}users/login`,
        {
          usernameOrEmail,
          password,
        }
      );
      dispatch(
        login({
          token: response.data.token,
          user: {
            userId: Number(response.data.userId),
            userType: response.data.userType,
          },
        })
      );

      if (response.data.userType === "user") {
        onClose();
      } else if (response.data.userType === "restaurant") {
        localStorage.setItem("restaurant_id", response.data.restaurant_id);
        onClose();
        navigate("/restaurant-dashboard");
      } else if (response.data.userType === "admin") {
        onClose();
        navigate("/admindashboard");
      }
    } catch (err: any) {
      console.log(err);
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50  bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-sm animate-fade-in border border-gray-200">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Welcome Back!</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
            aria-label="Close"
          >
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>

        {/* Form */}
        <div className="space-y-5">
          {/* Username Field */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Username/Email/Mobile
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                <i className="fas fa-user" />
              </span>
              <input
                id="usernameOrEmail"
                type="text"
                placeholder="Enter username"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:outline-none text-gray-800 placeholder-gray-400 text-sm"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                <i className="fas fa-lock" />
              </span>
              <input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:outline-none text-gray-800 placeholder-gray-400 text-sm"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p
              className="text-red-600 text-sm font-medium text-center"
              aria-live="polite"
            >
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition duration-200 ease-in-out shadow-md flex items-center justify-center disabled:opacity-60"
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i> Logging In...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt mr-2"></i> Login
              </>
            )}
          </button>

          {/* Footer Links */}
          <div className="text-center text-sm text-gray-600 pt-2">
            <Link
              to={"/forgot-password"}
              className="text-blue-600 hover:underline"
            >
              Forgot Password?
            </Link>
            <span className="mx-2">|</span>
            <Link to={"signup"} className="text-blue-600 hover:underline">
              Create an Account
            </Link>
          </div>
        </div>
      </div>

      {/* Animation */}
      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default LoginModal;
