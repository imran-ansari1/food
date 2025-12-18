import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

interface OrderItem {
  srno: number;
  order_id: string;
  restaurant_id: string;
  menu_id: string;
  price: string;
  discounted_price: string;
  quantity: number;
  discount_percentage: string;
  payment_upi: string;
  payment_cash: string;
  isactive: number;
  createdon: string;
  updatedon: string;
  dish_name: string;
  description: string;
  menu_price: string;
  discount: string;
  category: string;
  dish_img: string;
}

interface OrderDetailData {
  srno: number;
  order_id: string;
  order_date: string;
  order_time: string;
  order_status: string;
  userid: string;
  totalOriginalPrice: number;
  totalDishDiscount: number;
  promoCode: string;
  coupondiscount: number;
  additionaldiscount: number;
  payableAmount: number;
  payment_cash: number;
  payment_online: string;
  paymentstatus: string;
  billstatus: number;
  costamount: number;
  customer_note: string | null;
  admin_note: string | null;
  delivery_partner_note: string | null;
  delivery_partner: string | null;
  delivery_status: string;
  isactive: number;
  createdon: string;
  createdby: string;
  updatedon: string;
  updatedby: string;

  // User info
  username: string;
  name: string;
  email: string;
  gender: string | null;
  mobile: string;
  usertype: string;
  profile_url?: string;

  // Venue & address info
  restaurant_id: string;
  venue_id: string;
  venue_name: string;
  type: string;
  address_id: string;
  full_address: string;
  city_id: string;
  is_default: number;

  items: OrderItem[];
}

const OrderDetail: React.FC = () => {
  const { order_id } = useParams<{ order_id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
        const api = import.meta.env.VITE_API_BASE_URL;
  useEffect(() => {
    if (!order_id) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get<OrderDetailData>(
          `${api}orders/${order_id}`
        );
        setOrder(data);
      } catch (err) {
        console.error("Failed to fetch order details:", err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [order_id]);

    const getStatusColor = (status: OrderDetailData["order_status"] | string) => {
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


 if (loading) {
   return (
     <div className="min-h-screen flex items-center justify-center bg-gray-100">
       <p className="text-xl text-gray-700">Loading order details...</p>
     </div>
   );
 }

 
  if (!order && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-red-600">Failed to fetch order details.</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">Order not found.</p>
      </div>
    );
  }


  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-red-600">Order not found.</p>
      </div>
    );
  }

  return (
   <div className="min-h-screen bg-gray-100 pt-40 px-4 font-inter">

      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center">
          Order Details
        </h1>

        {/* Order Header & Status */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Order ID: {order.order_id}
            </h2>
            <p className="text-gray-600 text-sm">
              Placed on {order.order_date} at {order.order_time}
            </p>
          </div>
          <span
            className={`px-3 py-1 inline-flex text-lg leading-5 font-semibold rounded-full ${getStatusColor(
              order.order_status
            )}`}
          >
            {order.order_status}
          </span>
        </div>

        {/* Customer Details */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Customer Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-gray-700">
            <p>
              <strong>Name:</strong> {order.name}
            </p>
            <p>
              <strong>Mobile:</strong> {order.mobile}
            </p>
            <p>
              <strong>Email:</strong> {order.email}
            </p>
            <p>
              <strong>User ID:</strong> {order.userid}
            </p>
          </div>
        </div>

        {/* Delivery Address & Venue Details */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Delivery Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-gray-700">
            <p>
              <strong>Venue:</strong> {order.venue_name} ({order.type})
            </p>
            <p>
              <strong>Address:</strong> {order.full_address}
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
            {order.delivery_partner && (
              <p>
                <strong>Delivery Partner:</strong> {order.delivery_partner}
              </p>
            )}
            {order.delivery_partner_note && (
              <p className="md:col-span-2">
                <strong>Partner Note:</strong> {order.delivery_partner_note}
              </p>
            )}
          </div>
        </div>

        {/* Order Items */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Order Items
          </h3>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex items-center bg-gray-50 p-3 rounded-lg shadow-sm"
              >
                <img
                  src={`${api}${item.dish_img}`}
                  alt={item.dish_name}
                  className="w-16 h-16 object-cover rounded-md mr-4"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/80x80?text=Dish";
                    e.currentTarget.onerror = null;
                  }}
                />
                <div className="flex-grow">
                  <p className="text-lg font-semibold text-gray-800">
                    {item.dish_name} (x{item.quantity})
                  </p>
                  <p className="text-sm text-gray-600">{item.category}</p>
                  <p className="text-sm text-gray-700 mt-1">
                    Original: ₹{parseFloat(item.price).toFixed(2)}{" "}
                    {parseFloat(item.discount_percentage) > 0 && (
                      <>
                        <span className="line-through text-gray-500"></span>{" "}
                        Discounted: ₹
                        {parseFloat(item.discounted_price).toFixed(2)} (
                        {parseFloat(item.discount_percentage)}% off)
                      </>
                    )}
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-800">
                  ₹
                  {(parseFloat(item.discounted_price) * item.quantity).toFixed(
                    2
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Price Details */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Price Details
          </h3>
          <div className="space-y-2 text-gray-700">
            <div className="flex justify-between">
              <span>Total Original Price</span>
              <span>₹{order.totalOriginalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Dish-Level Discount</span>
              <span>- ₹{order.totalDishDiscount.toFixed(2)}</span>
            </div>
            {order.promoCode && (
              <div className="flex justify-between">
                <span>Promo Code ({order.promoCode})</span>
                <span>- ₹{order.coupondiscount.toFixed(2)}</span>
              </div>
            )}
            {order.additionaldiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Additional Discount</span>
                <span>- ₹{order.additionaldiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
              <span>Payable Amount</span>
              <span>₹{order.payableAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment & Bill Status */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Payment & Bill Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-gray-700">
            <p>
              <strong>Payment Status:</strong> {order.paymentstatus}
            </p>
            <p>
              <strong>Payment (Cash):</strong> ₹{order.payment_cash.toFixed(2)}
            </p>
            <p>
              <strong>Payment (Online):</strong> ₹
              {parseFloat(order.payment_online).toFixed(2)}
            </p>
            <p>
              <strong>Bill Status:</strong>{" "}
              {order.billstatus === 1 ? "Generated" : "Pending"}
            </p>
            <p>
              <strong>Cost Amount:</strong> ₹{order.costamount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Notes */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Notes
          </h3>
          <div className="space-y-2 text-gray-700">
            <p>
              <strong>Customer Note:</strong> {order.customer_note || "N/A"}
            </p>
            <p>
              <strong>Admin Note:</strong> {order.admin_note || "N/A"}
            </p>
          </div>
        </div>

        {/* Created/Updated By */}
        <div className="text-sm text-gray-500 text-right mt-8 border-t pt-4">
          <p>
            Created by {order.createdby} on{" "}
            {new Date(order.createdon).toLocaleString()}
          </p>
          <p>
            Last updated by {order.updatedby} on{" "}
            {new Date(order.updatedon).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
