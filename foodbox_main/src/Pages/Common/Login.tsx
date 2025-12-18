import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../Components/shared/BreadCrumb';

import { login, AppDispatch } from '../../store';
import { useDispatch } from 'react-redux';


const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}users/login`, {
        usernameOrEmail,
        password,
      });
      // localStorage.setItem('token', response.data.token);
      // localStorage.setItem('userType', response.data.userType);
      // localStorage.setItem('userid', response.data.userId);
      dispatch(login({
        token: response.data.token,
        user: {
          userId: Number(response.data.userId),
          userType: response.data.userType,
        }
      }));

      if (response.data.userType === "user") {
        navigate("/dashboard");
      } else if (response.data.userType === "restaurant") {
        localStorage.setItem("restaurant_id", response.data.restaurant_id);
        navigate("/restaurant-dashboard");
      }
      else if (response.data.userType === "admin") {
        navigate("/admindashboard");
      }
    } catch (err: any) {
      console.log(err)
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <>
      <Breadcrumb title="Login" paths={[{ name: 'Home', url: '/' }, { name: 'Login' }]} />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">
              Login to Your Account
            </h2>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block mb-1 font-medium text-gray-700">Email or Username</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                  placeholder="Enter email or username"
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <i className="far fa-eye-slash"></i>
                    ) : (
                      <i className="far fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 m-2 text-[#e52b34] focus:ring-[#e52b34]"
                    //  className="appearance-none h-5 w-5 border border-gray-300 rounded-sm checked:border-[#e52b34] focus:outline-none focus:ring-2 focus:ring-[#e52b34] transition-all"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}

                  />
                  <span className="m-2">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-[#e52b34] hover:underline">
                  Forgot password?
                </Link>
              </div>

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                  {error}
                </div>
              )}

              <div className="text-center">
                <button
                  type="submit"
                  className="w-full bg-[#e52b34] text-white py-2 px-4 rounded-md hover:bg-red-700 transition"
                >
                  Login
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm text-gray-700 space-y-2">
              <p>
                Don't have an account?{' '}
                <Link to="/signup" className="text-[#e52b34] hover:underline">
                  Sign Up
                </Link>
              </p>
              <p>
                Want to register a restaurant?{' '}
                <Link to="/register-restaurant" className="text-[#e52b34] hover:underline">
                  Register a Restaurant
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>

  );
};

export default Login;
