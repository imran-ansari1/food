import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from "react-redux";
import { logout } from "../../store/authSlice";
const menuItems = [
  { label: 'My Profile', path: '/dashboard', icon: 'fas fa-user' },
  { label: 'Orders', path: '/myorders', icon: 'fas fa-box' },
  { label: 'Cart', path: '/cart', icon: 'fas fa-shopping-cart' },
  { label: 'Favourites', path: '/favourites', icon: 'fas fa-heart' },
  { label: 'Address', path: '/myaddress', icon: 'fas fa-map-marker-alt' },
  { label: 'Change Password', path: '/change-password', icon: 'fas fa-lock' },
];

const UserDashboardNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useDispatch();
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    navigate('/delete-account');
  };

  return (
    <aside className="w-full lg:w-1/4 bg-white rounded-2xl shadow-lg p-6 flex flex-col justify-between max-h-[90vh] overflow-y-auto">
      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-6">User Dashboard</h3>
        <ul className="space-y-3">
          {menuItems.map(item => (
            <li key={item.path}>
              <button
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-4 px-5 py-3 rounded-xl text-left text-base transition ${
                  location.pathname === item.path
                    ? 'bg-[#e52b34] text-white'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                <i className={`${item.icon} text-lg`}></i>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 space-y-3 border-t border-gray-200 pt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-5 py-3 text-base text-gray-700 hover:text-red-600 transition rounded-xl"
        >
          <i className="fas fa-sign-out-alt text-lg"></i> Logout
        </button>
        {/* <button
          onClick={handleDeleteAccount}
          className="w-full flex items-center gap-4 px-5 py-3 text-base text-red-600 hover:bg-red-50 hover:text-red-800 transition rounded-xl"
        >
          <i className="fas fa-trash text-lg"></i> Delete Account
        </button> */}
      </div>
    </aside>
  );
};

export default UserDashboardNavigation;
