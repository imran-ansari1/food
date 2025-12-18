import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/logo_meal24x7.png";
import { useDispatch } from "react-redux";
import { logout } from "../../store/authSlice";

const MobileNavbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("userType");
    setUserRole(user);
    setMenuOpen(false); 
  }, [location.pathname]);

  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getDashboardPath = (role: string | null): string => {
    switch (role) {
      case "admin":
        return "/admindashboard";
      case "user":
        return "/dashboard";
      case "restaurant":
        return "/restaurant-dashboard";
      default:
        return "/dashboard";
    }
  };

  const navLinks = (
    <>
      <li>
        <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
          Home
        </Link>
      </li>
      <li>
        <Link
          to="/about"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          About
        </Link>
      </li>
      <li>
        <Link
          to="/chefs"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          Chefs
        </Link>
      </li>
      <li>
        <Link
          to="/menu"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          Menu
        </Link>
      </li>
      <li>
        <Link
          to="/restaurants"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          Restaurants
        </Link>
      </li>
      <li>
        <Link
          to="/blogs"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          Blog
        </Link>
      </li>
      <li>
        <Link
          to="/contact-us"
          className="nav-link"
          onClick={() => setMenuOpen(false)}
        >
          Contact
        </Link>
      </li>

      {userRole ? (
        <>
          <li>
            <Link
              to={getDashboardPath(userRole)}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
          </li>
          <li>
            <button onClick={handleLogout} className="nav-link">
              Logout
            </button>
          </li>
        </>
      ) : (
        <>
          <li>
            <Link
              to="/login"
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
          </li>
          <li>
            <Link
              to="/signup"
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Sign Up
            </Link>
          </li>
        </>
      )}
    </>
  );

  return (
    <nav className="bg-white text-dark lg:hidden block shadow-md relative z-50">
      <div className="flex justify-between items-center px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Logo" className="h-8 w-auto" />
        </Link>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl text-dark focus:outline-none"
        >
          {menuOpen ? <span>&times;</span> : <i className="fas fa-bars"></i>}
        </button>
      </div>

      {menuOpen && (
        <div className="absolute w-full bg-dark text-white shadow-xl top-full left-0 px-4 py-2">
          <ul className="flex flex-col gap-3">{navLinks}</ul>
        </div>
      )}
    </nav>
  );
};

export default MobileNavbar;
