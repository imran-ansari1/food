import React, { useState } from "react";
import axios from "axios";
import Breadcrumb from "../../Components/shared/BreadCrumb";

const ForgotPassword: React.FC = () => {
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}users/forget-password`,
        {
          identifier,
        }
      );

      if (response.status === 200 && response.data.success) {
        setSuccess(
          response.data.msg || "Password reset instructions sent to your email."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.msg || "Forget Password request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Breadcrumb
        title="Forget Password"
        paths={[{ name: "Home", url: "/" }, { name: "Forget Password" }]}
      />

      <section className="bg-gray-100 py-12 h-100">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">
              Forget to Your Account
            </h2>

            {success && (
              <div className="mb-4 text-green-700 bg-green-100 border border-green-300 px-4 py-3 rounded-md">
                {success}
              </div>
            )}

            {error && (
              <div className="mb-4 text-red-700 bg-red-100 border border-red-300 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            <form onSubmit={handleForget} className="space-y-5">
              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Email or Username or Phone
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#e52b34] focus:outline-none"
                  placeholder="Enter email or username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>

              <div className="text-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#e52b34] hover:bg-red-700"
                  } text-white py-2 px-4 rounded-md transition`}
                >
                  {loading ? "Sending..." : "Reset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default ForgotPassword;