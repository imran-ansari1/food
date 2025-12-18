import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
// import logo from "../../assets/logoNinja.png";
import logo from "../../assets/logo_meal24x7.png";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectAuth } from "../../store/authSlice";
const NavbarSwitcher: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector(selectAuth);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const user = localStorage.getItem('userType'); 
  useEffect(() => {
    setUserRole(user);
  }, [user]);
  

  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  const getDashboardPath = (role: string | null): string => {
  switch (role) {
    case 'admin':
      return '/admindashboard';
    case 'user':
      return '/dashboard';
    case 'restaurant':
      return '/restaurant-dashboard';
    default:
      return '/dashboard';
  }
};


  const isActive = (path: string) =>
    location.pathname === path ? 'nav-item active' : 'nav-item';

  const navLinks = (
    <>
      <li className={isActive('/')}>
        <Link to="/" className="nav-link">Home</Link>
      </li>
      <li className={isActive('/about')}>
        <Link to="/about" className="nav-link">About</Link>
      </li>
      <li className={isActive('/chefs')}>
        <Link to="/chefs" className="nav-link">Chefs</Link>
      </li>
      <li className={isActive('/menu')}>
        <Link to="/menu" className="nav-link">Menu</Link>
      </li>
      <li className={isActive('/restaurants')}>
        <Link to="/restaurants" className="nav-link">Restaurants</Link>
      </li>
      <li className={isActive('/blogs')}>
        <Link to="/blogs" className="nav-link">Blog</Link>
      </li>
      <li className={isActive('/contact-us')}>
        <Link to="/contact-us" className="nav-link">Contact</Link>
      </li>

      {userRole ? (
  <>
    <li className={isActive(getDashboardPath(userRole))}>
      <Link to={getDashboardPath(userRole)} className="nav-link">Dashboard</Link>
    </li>
    <li className="nav-item">
      <button onClick={handleLogout} className="nav-link ">Logout</button>
    </li>
  </>
) : (
  <>
    <li className={isActive('/login')}>
      <Link to="/login" className="nav-link">Login</Link>
    </li>
    <li className={isActive('/signup')}>
      <Link to="/signup" className="nav-link">Sign Up</Link>
    </li>
  </>
)}

    </>
  );

  return (
    <>
      {scrolled ? (
        <nav
          className="navbar navbar-expand-lg navbar-dark ftco_navbar bg-dark ftco-navbar-light scrolled awake"
          id="ftco-navbar"
        >
          <div className="container">
            <Link className="navbar-brand flex items-center gap-2" to="/">
              <img
                src={logo}
                alt="meal24x7 Logo"
                className="h-8 w-auto" 
              />
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              data-toggle="collapse"
              data-target="#ftco-nav"
              aria-controls="ftco-nav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <i className="fas fa-bars"></i> Menu
            </button>

            <div className="navbar-collapse" id="ftco-nav">
              <ul className="navbar-nav ml-auto">{navLinks}</ul>
            </div>
          </div>
        </nav>
      ) : (
        <>
          <div className="wrap">
            <div className="container">
              <div className="row justify-content-between">
                <div className="col-12 col-md d-flex align-items-center">
                  <p className="mb-0 text-sm text-gray-700">
                    <span className="font-medium">Phone:</span>{" "}
                    <a
                      href="tel:+919876543210"
                      className="text-blue-600 hover:underline"
                    >
                      +91 9876543210
                    </a>{" "}
                    | <span className="font-medium">Email:</span>{" "}
                    <a
                      href="mailto:info@meal24x7.com"
                      className="text-blue-600 hover:underline"
                    >
                      info@meal24x7.com
                    </a>
                  </p>
                </div>
                <div className="col-12 col-md d-flex justify-content-md-end">
                  <p className="mb-0">
                    Mon - Fri / 9:00-21:00, Sat - Sun / 10:00-20:00
                  </p>
                  <div className="social-media">
                    <p className="mb-0 d-flex">
                      {["facebook", "twitter", "instagram", "dribbble"].map(
                        (icon) => (
                          <Link
                            key={icon}
                            to="#"
                            className="d-flex align-items-center justify-content-center"
                          >
                            <span>
                              <i
                                className={`fab fa-${icon}`}
                                aria-hidden="true"
                              ></i>
                            </span>
                          </Link>
                        )
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <nav
            className="navbar navbar-expand-lg navbar-dark ftco_navbar bg-dark ftco-navbar-light"
            id="ftco-navbar"
          >
            <div className="container">
              <Link className="navbar-brand" to="/">
              {/* <img
                src={logo}
                alt="meal24x7 Logo"
                className="h-8 w-auto" 
              /> */}
                Meal.<span>24X7</span>
              </Link>
              <button
                className="navbar-toggler"
                type="button"
                data-toggle="collapse"
                data-target="#ftco-nav"
                aria-controls="ftco-nav"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span className="oi oi-menu"></span> Menu
              </button>

              <div className="navbar-collapse" id="ftco-nav">
                <ul className="navbar-nav ml-auto">{navLinks}</ul>
              </div>
            </div>
          </nav>
        </>
      )}
    </>
  );
};

export default NavbarSwitcher;
