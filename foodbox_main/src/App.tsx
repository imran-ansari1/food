import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import "./App.css";
import "open-iconic/font/css/open-iconic-bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import axios from "axios";
import { useDispatch } from "react-redux";
import { restoreFromStorage, AppDispatch } from "./store";
import CookiePolicy from "./Pages/Common/CookiePolicy";
import Home from "./Pages/Common/Home";
import NavbarSwitcher from "./Components/shared/NavbarSwitcher";
import Footer from "./Components/shared/Footer";
import Login from "./Pages/Common/Login";
import RegisterUser from "./Pages/Users/RegisterUser";
import RegisterRestaurant from "./Pages/Restaurant/RegisterRestaurant";
import About from "./Pages/Common/About";
import Chef from "./Pages/Common/Chefs";
import Menu from "./Pages/Users/Menu";
import Blogs from "./Pages/Common/Blogs";
import Contact from "./Pages/Common/Contact";
import ForgotPassword from "./Pages/Common/ForgotPassword";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import Dashboard from "./Pages/Users/Dashboard";
import TermOfUse from "./Pages/Common/TermOfUse";
import RestaurantAddress from "./Pages/Restaurant/RestaurantAddress";
import Orders from "./Pages/Restaurant/Orders";
import MyMenu from "./Pages/Restaurant/MyMenu";
import DeleteAccount from "./Pages/Common/DeleteAccount";
import MyOrders from "./Pages/Users/MyOrders";
import UserAddress from "./Pages/Users/UserAddress";
import Cart from "./Pages/Users/Cart";
import ChangePassword from "./Pages/Common/ChangePassword";
import AllOrders from "./Pages/Admin/AllOrders";
import AllMenu from "./Pages/Admin/AllMenu";
import AllAddress from "./Pages/Admin/AllAdress";
import Cities from "./Pages/Admin/Cities";
import Testimonials from "./Pages/Admin/Testimonials";
import VenueList from "./Pages/Admin/VenueList";
import CategoryManagement from "./Pages/Admin/AllCategory";
import Users from "./Pages/Admin/Users";
import StatsAndReport from "./Pages/Admin/StatsAndReport";
import RestaurantsList from "./Pages/Common/RestaurantsList";
import RestaurantDetail from "./Pages/Common/RestaurantDetail";
import ItemDetails from "./Pages/Common/ItemDetails";
import Settings from "./Pages/Admin/AllSettings";
import AllCoupons from "./Pages/Admin/AllCoupons";
import CreateMenu from "./Components/restaurant/CreateMenu";
import Checkout from "./Components/user/Checkout";
import ProtectedRoute from "./Components/shared/ProtectedRoute";
import Faqs from "./Pages/Admin/FAQs";
import MobileNavbar from "./Components/shared/MobileNavbar";
import OrderSuccessfull from "./Components/user/OrderSuccessfull";
import OrderDetail from "./Components/admin/OrderDetail";
import Favourites from "./Pages/Users/Favourites";
import Teams from "./Pages/Admin/Teams";
import PageNotFoundError from "./Pages/Common/PageNotFoundError";
import FAQ from "./Pages/Common/FAQ";
import PrivacyPolicy from "./Pages/Common/PrivacyPolicy";
import RefundPolicy from "./Pages/Common/RefundPolicy";
import Restaurants from "./Pages/Admin/Restaurants";
import OrderDetailsRestaurantPage from "./Pages/Restaurant/OrderDetailsRestaurantPage";
import RestaurantDashboard from "./Components/restaurant/RestaurantDashboard";
import RestaurantProfile from "./Pages/Restaurant/RestaurantProfile";
import RestaurantChefs from './Pages/Restaurant/RestaurantChefs';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SalesCalculation from './Components/restaurant/salescalculation';
import RestaurantStatsAndReport from './Components/restaurant/RestaurantStatsAndReport';
import AllFeedback from "./Pages/Admin/AllFeedback";
import 'react-toastify/dist/ReactToastify.css';
import OurTeam from "./Pages/Common/OurTeam";
import ComplaintsPage from "./Pages/Admin/Complaints";
import FoodSafetyCompliance from "./Pages/Common/FoodSafetyCompliance";


const App: React.FC = () => {
  const api: string = import.meta.env.VITE_API_BASE_URL;
  // Temp Code To Run BE Server Continueously  
  const callApiQsList = async () => {
    try {
      const url = api + "settings/allsettings";
      await axios.get(url);
    } catch (error) {
      console.log(error);
    }
  };

  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(restoreFromStorage());
  }, [dispatch]);

  useEffect(() => {
    setInterval(() => callApiQsList(), 30000);
  });

  return (
    <>
      <div className="hidden lg:block">
        <NavbarSwitcher />
      </div>

      <div className="block lg:hidden">
        <MobileNavbar />
      </div>

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/chefs" element={<Chef />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact-us" element={<Contact />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/term-of-use" element={<TermOfUse />} />
        <Route path="/restaurants" element={<RestaurantsList />} />
        <Route path="/ourteam" element={<OurTeam />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/complaints" element={<ComplaintsPage/>} />
        <Route path="/food-safety-compliance" element={<FoodSafetyCompliance />} />
        <Route
          path="/restaurantdetails/:restaurantName/:restaurantId"
          element={<RestaurantDetail />}
        />
        <Route path="/dish/:menu_id" element={<ItemDetails />} />
        <Route path="*" element={<PageNotFoundError />} />

        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<RegisterUser />} />
        <Route path="/register-restaurant" element={<RegisterRestaurant />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* User Routes */}
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />
        <Route path="/cookie-policy" element={<CookiePolicy />}
        />
        <Route
          path="/delete-account"
          element={
            <ProtectedRoute>
              <DeleteAccount />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="user">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute requiredRole="user">
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favourites"
          element={
            <ProtectedRoute requiredRole="user">
              <Favourites />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute requiredRole="user">
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/myorders"
          element={
            <ProtectedRoute requiredRole="user">
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-details/:order_id"
          element={
            <ProtectedRoute requiredRole="user">
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/myaddress"
          element={
            <ProtectedRoute requiredRole="user">
              <UserAddress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orderplacedsuccessfully/:orderId"
          element={
            <ProtectedRoute requiredRole="user">
              <OrderSuccessfull />
            </ProtectedRoute>
          }
        />

        {/* Restaurant Routes */}
        <Route path="/restaurant-chefs" element={<ProtectedRoute requiredRole="restaurant"><RestaurantChefs /></ProtectedRoute>} />
        <Route
          path="/restaurant-profile"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant-venue"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantAddress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/orderdetailsrestaurant/:order_id"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <OrderDetailsRestaurantPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-menu"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <MyMenu />
            </ProtectedRoute>
          }
        />
        <Route
          path="/createmenu"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <CreateMenu onBack={() => window.history.back()} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/myorders"
          element={
            <ProtectedRoute requiredRole="user">
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/myaddress"
          element={
            <ProtectedRoute requiredRole="user">
              <UserAddress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orderplacedsuccessfully/:orderId"
          element={
            <ProtectedRoute requiredRole="user">
              <OrderSuccessfull />
            </ProtectedRoute>
          }
        />
        
      
        {/*  Protected Routes for restaurant */}
        <Route
          path="/restaurant/:id/sales"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <SalesCalculation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant-dashboard"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant-venue"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantAddress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/orderdetailsrestaurant/:order_id"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <OrderDetailsRestaurantPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-menu"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <MyMenu />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant-chefs"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantChefs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/createmenu"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <CreateMenu onBack={() => window.history.back()} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/restaurant-statsandreport"
          element={
            <ProtectedRoute requiredRole="restaurant">
              <RestaurantStatsAndReport />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route 
          path="/teams" 
          element={
          <ProtectedRoute requiredRole="admin">
          <Teams />
          </ProtectedRoute>
          } />

        <Route
          path="/admindashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
         <Route path="/all-feedback" element={
          <ProtectedRoute requiredRole="admin">
            <AllFeedback />
          </ProtectedRoute>
          } />
        <Route
          path="/category"
          element={
            <ProtectedRoute requiredRole="admin">
              <CategoryManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute requiredRole="admin">
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/FAQs"
          element={
            <ProtectedRoute requiredRole="admin">
              <Faqs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/coupons"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllCoupons />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cities"
          element={
            <ProtectedRoute requiredRole="admin">
              <Cities />
            </ProtectedRoute>
          }
        />
        <Route
          path="/testimonials"
          element={
            <ProtectedRoute requiredRole="admin">
              <Testimonials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/venues"
          element={
            <ProtectedRoute requiredRole="admin">
              <VenueList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-orders"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-menu"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllMenu />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adminrestaurants"
          element={
            <ProtectedRoute requiredRole="admin">
              <Restaurants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-address"
          element={
            <ProtectedRoute requiredRole="admin">
              <AllAddress />
            </ProtectedRoute>
          }
        />

        <Route
          path="/stats"
          element={
            <ProtectedRoute requiredRole="admin">
              <StatsAndReport />
            </ProtectedRoute>
          }
        />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
        
      <Footer />
    </>
  );
};

export default App;
