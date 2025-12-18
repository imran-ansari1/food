import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectAuth } from "../../store/authSlice";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

interface CreateComplaintProps {
  onBack: () => void;
  isEdit?: boolean;
  initialValues?: any;
}

const CreateComplaint: React.FC<CreateComplaintProps> = ({ 
  onBack, 
  isEdit = false, 
  initialValues 
}) => {
  const { user, userRole } = useSelector(selectAuth);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [userDataLoaded, setUserDataLoaded] = useState(false);

  const [formData, setFormData] = useState({
    user_id: "",
    order_id: "",
    email: "",
    mobile: "",
    subject: "",
    message: "",
    name: "",
  });

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  useEffect(() => {
    if (initialValues) {
      setFormData(initialValues);
      setUserDataLoaded(true);
    } else if (userRole === "user" && user) {
      // Initialize form with only user ID from Redux
      setFormData((prev) => ({
        ...prev,
        user_id: String(user.userId),
      }));

      // Fetch user details to populate other fields
      fetchUserDetails(user.userId);
    } else {
      setUserDataLoaded(true);
    }
  }, [initialValues, userRole, user]);

  const fetchUserDetails = async (userId: number) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}users/${userId}`);
      const userData = res.data;

      setFormData((prev) => ({
        ...prev,
        user_id: String(userId),
        email: userData.email || "",
        mobile: userData.mobile || "",
        name: userData.name || "",
      }));
      setUserDataLoaded(true);
    } catch (err) {
      console.error("Error fetching user details:", err);
      setUserDataLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.message.trim()) {
      setError("Message is required");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!formData.mobile.trim()) {
      setError("Mobile number is required");
      return false;
    }
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }

    // Mobile validation (basic)
    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(formData.mobile.replace(/\s+/g, ""))) {
      setError("Please enter a valid 10-digit mobile number");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      
      if (isEdit) {
        // Handle edit logic here if needed
        setSuccess("Complaint updated successfully!");
      } else {
        await axios.post(`${API_BASE}complaints/createcomplaint`, formData);
        setSuccess("Complaint submitted successfully!");
      }

      // Clear only the complaint-specific fields
      setFormData((prev) => ({
        ...prev,
        subject: "",
        message: "",
        order_id: "",
      }));

      // Auto redirect back to list after success
      setTimeout(() => {
        onBack();
      }, 2000);
    } catch (err: any) {
      console.error("Error submitting complaint:", err);
      const errorMessage =
        err.response?.data?.error ||
        "Failed to submit complaint. Please try again.";
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">
          {isEdit ? "Edit Complaint" : "Create New Complaint"}
        </h2>
        <button
          onClick={onBack}
          className="bg-gray-600 hover:bg-gray-700 text-white font-medium px-6 py-2 rounded-lg transition duration-200"
        >
          Back to List
        </button>
      </div>

      {/* Error and Success Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          {success}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="mb-4 text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading user data...</p>
        </div>
      )}

      {/* Complaint Form */}
      {!loading && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User ID
            </label>
            <input
              className={`w-full border border-gray-300 p-3 rounded-lg ${
                userRole === "user" ? "bg-gray-50" : "focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              }`}
              type="text"
              name="user_id"
              value={formData.user_id}
              onChange={handleChange}
              readOnly={userRole === "user"}
              placeholder={userRole === "admin" ? "Enter user ID" : ""}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Order ID
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              type="text"
              name="order_id"
              value={formData.order_id}
              onChange={handleChange}
              placeholder="Enter your order ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mobile Number *
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Enter your mobile number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject (Optional)
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Enter complaint subject"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Complaint Message *
            </label>
            <textarea
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Describe your complaint in detail"
              rows={5}
              required
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium px-6 py-3 rounded-lg transition duration-200"
            >
              {submitting 
                ? (isEdit ? "Updating..." : "Submitting...") 
                : (isEdit ? "Update Complaint" : "Submit Complaint")
              }
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
};

export default CreateComplaint;