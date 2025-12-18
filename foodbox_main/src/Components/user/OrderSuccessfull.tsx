import React, { useEffect, useState } from "react";
import axios from "axios";
import Breadcrumb from "../shared/BreadCrumb";
import { useParams, useNavigate } from "react-router-dom";
import { OrderDetailsData } from "../../utils";

const OrderSuccessfull: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [rating, setRating] = useState(0); 
  const [reviewMessage, setReviewMessage] = useState("");
  const api = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (!orderId) {
      setError("No order ID provided");
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get<OrderDetailsData>(`${api}orders/${orderId}`);
        if (res.data && res.data.order_id) {
          setOrder(res.data);
        } else {
          setError("No order found for ID " + orderId);
        }
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const getStatusColor = (
    status: OrderDetailsData["order_status"] | string
  ) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-800";
      case "Pending":
      case "Placed":
        return "bg-yellow-100 text-yellow-800";
      case "Delivered":
        return "bg-blue-100 text-blue-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleFeedbackSubmit = () => {
    console.log("Rating:", rating);
    console.log("Review Message:", reviewMessage);
    setShowFeedbackModal(false);
    setRating(0);
    setReviewMessage("");
    alert("Thank you for your feedback!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <p className="text-xl text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">No order data available.</p>
      </div>
    );
  }

  return (
    <>
      <Breadcrumb
        title="Order Placed"
        paths={[{ name: "Home", url: "/" }, { name: "Order Placed" }]}
      />
      <div className="min-h-screen bg-gray-100 p-4 font-inter flex items-center justify-center">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <i className="fas fa-check-circle text-green-500 text-6xl mb-4 animate-bounce-in"></i>
            <h1 className="text-4xl font-extrabold text-green-700 mb-2">
              Order Placed Successfully!
            </h1>
            <p className="text-gray-600 text-lg">
              Thank you for your purchase.
            </p>
          </div>

          <div className="mb-8 p-6 bg-green-50 rounded-lg border border-green-200 shadow-sm">
            <h2 className="text-2xl font-bold text-green-800 mb-4 border-b border-green-300 pb-2">
              Order Summary
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-gray-700">
              <p>
                <strong>Order ID:</strong>{" "}
                <span className="font-semibold text-gray-800">
                  {order.order_id}
                </span>
              </p>
              <p>
                <strong>Order Date:</strong> {order.order_date}
              </p>
              <p>
                <strong>Order Time:</strong> {order.order_time}
              </p>
              <p>
                <strong>Delivery Status:</strong>
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-sm font-semibold ${getStatusColor(
                    order.delivery_status
                  )}`}
                >
                  {order.delivery_status}
                </span>
              </p>
              <p className="sm:col-span-2">
                <strong>Total Amount:</strong>{" "}
                <span className="text-red-600 font-bold">
                  ₹{order.payableAmount.toFixed(2)}
                </span>
              </p>

            
             {order.customer_note && (
  <div className="sm:col-span-2 bg-yellow-50 border-l-4 border-yellow-200 p-4 rounded-md">
    <h3 className="text-md font-semibold text-yellow-500 mb-1">Order Note:</h3>
    <p className="text-gray-700">{order.customer_note}</p>
  </div>
)}
            </div>
          </div>

          <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-2xl font-bold text-red-600 mb-4 border-b border-red-200 pb-2">
              Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-gray-700">
              <p>
                <strong>Name:</strong> {order.name}
              </p>
              <p>
                <strong>Mobile:</strong> {order.mobile}
              </p>
              <p className="sm:col-span-2">
                <strong>Email:</strong> {order.email}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
            <button
              onClick={() => navigate("/")}
              className="px-8 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition duration-300 ease-in-out transform hover:scale-105 shadow-lg text-lg"
            >
              Back to Home
            </button>
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition duration-300 ease-in-out transform hover:scale-105 shadow-lg text-lg"
            >
              Give Feedback
            </button>
          </div>
        </div>
      </div>

      {showFeedbackModal && (
       <div
        className="fixed inset-0 flex justify-center items-center z-50"
        style={{ backdropFilter: "blur(1px)" }} 
      >
        <div className="bg-white p-6 rounded-lg w-96">
        <h2 className="text-xl font-bold mb-4 text-center">Give Your Feedback</h2>

        <div className="flex justify-center mb-4">
         {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-3xl cursor-pointer ${star <= rating ? "text-yellow-400" : "text-gray-300"}`}
            onClick={() => setRating(star)}
          >
            ★
          </span>
         ))}
       </div>

      <textarea
        className="border w-full p-2 mb-4 rounded"
        placeholder="Write a short message..."
        value={reviewMessage}
        onChange={(e) => setReviewMessage(e.target.value)}
      />

            <div className="flex justify-end">
              <button
                className="mr-2 px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
                onClick={() => setShowFeedbackModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-green-500 text-white hover:bg-green-600"
                onClick={handleFeedbackSubmit}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounceIn {
          0%, 20%, 40%, 60%, 80%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-bounce-in {
          animation: bounceIn 1s ease-in-out;
        }
      `}</style>
    </>
  );
};

export default OrderSuccessfull;



