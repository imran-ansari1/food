import React from "react";
import { Link } from "react-router-dom";
import Breadcrumb from "../../Components/shared/BreadCrumb";

const PageNotFoundError: React.FC = () => (
  <>
    <Breadcrumb
      title="Page Not Found"
      paths={[{ name: "Home", url: "/" }, { name: "404" }]}
    />

    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center px-4">
      <div className="text-[120px] font-bold text-red-600 mb-4">Error 404</div>
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
        Page Not Found
      </h2>
      <p className="text-gray-600 mb-8">
        Oops! The page you are looking for does not exist or has been moved.
        <br />
        Please check the URL or return to the homepage.
      </p>
      <Link
        style={{ backgroundColor: "#e52b34" }}
        to="/"
        className="text-white py-3 px-8 rounded-lg font-bold text-lg shadow-md transition duration-300"
      >
        Go to Home
      </Link>
    </div>
  </>
);

export default PageNotFoundError;
