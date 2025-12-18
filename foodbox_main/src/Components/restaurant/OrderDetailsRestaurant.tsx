import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ConfirmationModal from "../modals/ConfirmationModal";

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
  order_status:
    | "Placed"
    | "Confirmed"
    | "Ready"
    | "Delivered"
    | "Cancelled"
    | "Pending";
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
  restaurant_note: string | null;
  delivery_partner_note: string | null;
  delivery_partner: string | null;
  delivery_status: "Pending" | "Picked Up" | "Delivered" | "Cancelled";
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

const OrderDetailsRestaurant: React.FC = () => {
  const { order_id } = useParams<{ order_id: string }>();
  const [error, setError] = useState<string | null>(null);
  const [restaurantNote, setRestaurantNote] = useState<string>("");
  const navigate = useNavigate();
  const [adminNote, setAdminNote] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalOnConfirm, setModalOnConfirm] = useState<() => void>(() => {});
  const [paymentCash, setPaymentCash] = useState<number>(0);
  const [paymentUPI, setPaymentUPI] = useState<number>(0);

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

  const handleNotesSave = async () => {
    try {
      const response = await axios.post(`${api}orders/update-restaurant-note`, {
        order_id: order?.order_id,
        restaurant_note: restaurantNote,
      });
      alert("Notes saved successfully!");
    } catch (err) {
      console.error("Error saving notes:", err);
      setError("Failed to save notes.");
    }
  };

  const getStatusColor = (
    status:
      | OrderDetailData["order_status"]
      | OrderDetailData["delivery_status"]
      | string
  ) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-800";
      case "Placed":
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Ready":
      case "Picked Up":
        return "bg-purple-100 text-purple-800";
      case "Delivered":
        return "bg-blue-100 text-blue-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      case "Paid":
        return "bg-green-100 text-green-800";
      case "Due":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleOrderStatusChange = async (
    newStatus: OrderDetailData["order_status"]
  ) => {
    if (!order) return;

    const confirmChange = async () => {
      try {
        await axios.put(`${api}orders/update-order-status`, {
          order_id: order.order_id,
          order_status: newStatus,
        });
        setOrder((prevOrder) =>
          prevOrder ? { ...prevOrder, order_status: newStatus } : null
        );
      } catch (err) {
        console.error("Error updating order status:", err);
        setError("Failed to update order status.");
      } finally {
        setIsModalOpen(false);
      }
    };

    setModalTitle("Change Order Status");
    setModalMessage(
      `Are you sure you want to change the order status to "${newStatus}"?`
    );
    setModalOnConfirm(() => confirmChange);
    setIsModalOpen(true);
  };

  const handleDeliveryStatusChange = async (
    newStatus: OrderDetailData["delivery_status"]
  ) => {
    if (!order) return;

    const confirmDeliveryChange = async () => {
      try {
        await axios.put(`${api}orders/update-delivery-status`, {
          order_id: order.order_id,
          delivery_status: newStatus,
        });
        setOrder((prevOrder) =>
          prevOrder ? { ...prevOrder, delivery_status: newStatus } : null
        );
      } catch (err) {
        console.error("Error updating delivery status:", err);
        setError("Failed to update delivery status.");
      } finally {
        setIsModalOpen(false);
      }
    };
    setModalTitle("Change Delivery Status");
    setModalMessage(
      `Are you sure you want to change the delivery status to "${newStatus}"?`
    );
    setModalOnConfirm(() => confirmDeliveryChange);
    setIsModalOpen(true);
  };

  const handlePaymentStatusChange = async () => {
    if (!order) return;

    const { order_id, payment_cash, payment_online } = order;

    // Determine payment status
    let paymentstatus = "";
    if (payment_cash + parseFloat(payment_online) === order.payableAmount)
      paymentstatus = "Paid";
    else if (payment_cash + parseFloat(payment_online) < order.payableAmount)
      paymentstatus = "Due";
    else if (payment_cash + parseFloat(payment_online) > order.payableAmount)
      paymentstatus = "Overpaid";

    const confirmPaymentStatusChange = async () => {
      try {
        await axios.put(`${api}orders/addreceivedamount/${order_id}`, {
          cashPayment: payment_cash,
          onlinePayment: payment_online,
          paymentstatus,
        });

        order.paymentstatus = paymentstatus;
        // setOrder(prevOrder => prevOrder ? { ...prevOrder, paymentstatus: newStatus } : null);
        setIsModalOpen(false);
      } catch (err) {
        console.error("Error updating payment status:", err);
        setError("Failed to update payment status.");
      } finally {
        setIsModalOpen(false);
      }
    };

    setModalTitle("Change Payment Status");
    setModalMessage(`Are you sure you want to save the payment status"?`);
    setModalOnConfirm(() => confirmPaymentStatusChange);
    setIsModalOpen(true);
  };

  const handlePrintInvoice = () => {
    if (!order) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow popups to print the invoice");
      return;
    }

    const invoiceContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${order.order_id}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .order-info, .customer-info { margin-bottom: 20px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .items-table th { background-color: #f2f2f2; }
        .totals { margin-top: 20px; }
        .total-row { display: flex; justify-content: space-between; margin: 5px 0; }
        .final-total { font-weight: bold; border-top: 2px solid #000; padding-top: 10px; }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>INVOICE</h1>
        <h2>Order ID: ${order.order_id}</h2>
        <p>Date: ${order.order_date} | Time: ${order.order_time}</p>
      </div>

      <div class="customer-info">
        <h3>Customer Information:</h3>
        <p><strong>Name:</strong> ${order.name}</p>
        <p><strong>Mobile:</strong> ${order.mobile}</p>
        <p><strong>Email:</strong> ${order.email}</p>
        <p><strong>Address:</strong> ${order.full_address}</p>
        <p><strong>Venue:</strong> ${order.venue_name} (${order.type})</p>
      </div>

      <table class="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Category</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Discount</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${order.items
            .map(
              (item) => `
            <tr>
              <td>${item.dish_name}</td>
              <td>${item.category}</td>
              <td>₹${parseFloat(item.price).toFixed(2)}</td>
              <td>${item.quantity}</td>
              <td>${parseFloat(item.discount_percentage)}%</td>
              <td>₹${(
                parseFloat(item.discounted_price) * item.quantity
              ).toFixed(2)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>

      <div class="totals">
        <div class="total-row"><span>Total Original Price:</span><span>₹${order.totalOriginalPrice.toFixed(
          2
        )}</span></div>
        <div class="total-row"><span>Dish-Level Discount:</span><span>- ₹${order.totalDishDiscount.toFixed(
          2
        )}</span></div>
        ${
          order.promoCode
            ? `<div class="total-row"><span>Promo Code (${
                order.promoCode
              }):</span><span>- ₹${order.coupondiscount.toFixed(
                2
              )}</span></div>`
            : ""
        }
        ${
          order.additionaldiscount > 0
            ? `<div class="total-row"><span>Additional Discount:</span><span>- ₹${order.additionaldiscount.toFixed(
                2
              )}</span></div>`
            : ""
        }
        <div class="total-row final-total"><span>Payable Amount:</span><span>₹${order.payableAmount.toFixed(
          2
        )}</span></div>
        <div class="total-row"><span>Payment (Cash):</span><span>₹${order.payment_cash.toFixed(
          2
        )}</span></div>
        <div class="total-row"><span>Payment (Online):</span><span>₹${parseFloat(
          order.payment_online || "0"
        ).toFixed(2)}</span></div>
        <div class="total-row"><span>Total Paid:</span><span>₹${(
          order.payment_cash + parseFloat(order.payment_online || "0")
        ).toFixed(2)}</span></div>
        <div class="total-row"><span>Due Amount:</span><span>₹${(
          order.payableAmount -
          (order.payment_cash + parseFloat(order.payment_online || "0"))
        ).toFixed(2)}</span></div>
        <div class="total-row"><span>Payment Status:</span><span>${
          order.paymentstatus
        }</span></div>
      </div>

      <div style="margin-top: 30px;">
        <p><strong>Order Status:</strong> ${order.order_status}</p>
        ${
          order.customer_note
            ? `<p><strong>Customer Note:</strong> ${order.customer_note}</p>`
            : ""
        }
        ${
          order.restaurant_note
            ? `<p><strong>Restaurant Note:</strong> ${order.restaurant_note}</p>`
            : ""
        }
      </div>

      <div style="text-align: center; margin-top: 40px; font-size: 12px; color: #666;">
        <p>Generated on ${new Date().toLocaleString()}</p>
        <p>Thank you for your business!</p>
      </div>

      <script>
        window.onload = function() {
          window.print();
          window.onafterprint = function() {
            window.close();
          };
        };
      </script>
    </body>
    </html>
  `;

    printWindow.document.write(invoiceContent);
    printWindow.document.close();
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
    <div className="min-h-screen bg-gray-100 p-4 font-inter">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center">
          Order Details
        </h1>

        {/* Order Header & Status */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Order ID: {order.order_id}
            </h2>
            <p className="text-gray-600 text-sm">
              Placed on {order.order_date} at {order.order_time}
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex flex-col items-end">
            <div className="flex items-center mb-2">
              <span className="text-gray-700 mr-2">Order Status:</span>
              <select
                value={order.order_status}
                onChange={(e) =>
                  handleOrderStatusChange(
                    e.target.value as OrderDetailData["order_status"]
                  )
                }
                className={`px-3 py-1 rounded-full border focus:outline-none focus:ring-2 ${getStatusColor(
                  order.order_status
                )}`}
              >
                {["Placed", "Confirmed", "Ready", "Delivered", "Cancelled"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="flex items-center">
              <span className="text-gray-700 mr-2">Delivery Status:</span>
              <select
                value={order.delivery_status}
                onChange={(e) =>
                  handleDeliveryStatusChange(
                    e.target.value as OrderDetailData["delivery_status"]
                  )
                }
                className={`px-3 py-1 rounded-full border focus:outline-none focus:ring-2 ${getStatusColor(
                  order.delivery_status
                )}`}
              >
                {["Pending", "Picked Up", "Delivered", "Cancelled"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Dummy  */}

        {/* Customer & Delivery Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
              Customer Information
            </h3>
            <div className="space-y-2 text-gray-700">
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

          <div className="p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
              Delivery Details
            </h3>
            <div className="space-y-2 text-gray-700">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-gray-700">
            {/* Total Amount */}
            <div>
              <label className="block mb-1 font-medium">Total Amount</label>
              <p className="text-lg font-semibold">
                ₹{(order.totalOriginalPrice ?? 0).toFixed(2)}
              </p>
            </div>

            {/* Discount */}
            <div>
              <label className="block mb-1 font-medium">Discount</label>
              <p className="text-lg font-semibold text-green-600">
                - ₹{(order.discount ?? 0).toFixed(2)}
              </p>
            </div>

            {/* Additional Discount */}
            <div>
              <label className="block mb-1 font-medium">
                Additional Discount
              </label>
              <p className="text-lg font-semibold text-green-600">
                - ₹{(order.additionaldiscount ?? 0).toFixed(2)}
              </p>
            </div>

            {/* Payable Amount */}
            <div>
              <label className="block mb-1 font-medium">Payable Amount</label>
              <p className="text-lg font-semibold">
                ₹{(order.payableAmount ?? 0).toFixed(2)}
              </p>
            </div>

            {/* Payment by Cash */}
            <div>
              <label className="block mb-1 font-medium">Payment (Cash)</label>
              <input
                type="text"
                inputMode="numeric"
                className="... ml-3"
                value={order.payment_cash ?? 0}
                onChange={(e) => {
                  const updatedCash = parseFloat(e.target.value) || 0;
                  setOrder((prev) =>
                    prev ? { ...prev, payment_cash: updatedCash } : null
                  );
                }}
              />
            </div>

            {/* Payment by UPI */}
            <div>
              <label className="block mb-1 font-medium">Payment (UPI)</label>
              <input
                type="number"
                className="... ml-3"
                value={order.payment_online ?? 0}
                onChange={(e) => {
                  const updatedOnline = parseFloat(e.target.value) || 0;
                  setOrder((prev) =>
                    prev
                      ? { ...prev, payment_online: updatedOnline.toString() }
                      : null
                  );
                }}
              />
            </div>

            {/* Total Paid */}
            <div>
              <label className="block mb-1 font-medium">Total Paid</label>
              <p className="text-lg font-semibold">
                ₹{order.payment_cash + parseFloat(order.payment_online ?? 0)}
              </p>
            </div>

            {/* Due Amount */}
            <div>
              <label className="block mb-1 font-medium">Due Amount</label>
              <p className="text-lg font-semibold text-red-600">
                ₹
                {order.payableAmount -
                  (order.payment_cash + parseFloat(order.payment_online ?? 0))}
              </p>
            </div>

            {/* Payment Status */}
            <div>
              <label className="block mb-1 font-medium">Payment Status</label>
              {/* <select
                value={order.paymentstatus}
                onChange={(e) => handlePaymentStatusChange(e.target.value as OrderDetailData["paymentstatus"])}
                className={`w-full px-3 py-1 rounded-md border focus:outline-none focus:ring-2 ${getStatusColor(order.paymentstatus)}`}
              >
                <option value="Due">Due</option>
                <option value="Paid">Paid</option>
              </select> */}
              <p>{order.paymentstatus}</p>
            </div>

            {/* Bill Status */}
            {/* <div>
              <label className="block mb-1 font-medium">Bill Status</label>
              <p>{order.billstatus === 1 ? "Generated" : "Pending"}</p>
            </div> */}

            {/* Cost Amount */}
            {/* <div>
              <label className="block mb-1 font-medium">Cost Amount</label>
              <p>₹{(order.costamount ?? 0).toFixed(2)}</p>
            </div> */}
          </div>

          {/* Update Button */}
          {/* Update Button */}
          <div className="mt-4 flex">
            <button
              onClick={() => handlePaymentStatusChange()}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md shadow-sm transition"
            >
              Update Status
            </button>
            <button
              onClick={handlePrintInvoice}
              className="ml-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md shadow-sm transition"
            >
              Print Invoice
            </button>
          </div>
        </div>

        {/* Notes */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-bold text-red-600 mb-3 border-b border-red-600 pb-1">
            Notes
          </h3>
          <div className="space-y-4 text-gray-700">
            <div>
              <label
                htmlFor="customerNote"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Customer Note:
              </label>
              <textarea
                id="customerNote"
                className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                rows={2}
                value={order.customer_note || ""}
                readOnly
              ></textarea>
            </div>
            <div>
              <label
                htmlFor="adminNote"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Admin Note:
              </label>
              <textarea
                id="adminNote"
                className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                rows={2}
                value={order.admin_note || ""}
                readOnly
              ></textarea>
            </div>
            <div>
              <label
                htmlFor="deliveryPartnerNote"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Delivery Partner Note:
              </label>
              <textarea
                id="deliveryPartnerNote"
                className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                rows={2}
                readOnly
                value={order.delivery_partner_note || ""}
              ></textarea>
            </div>
            <div>
              <label
                htmlFor="restaurantNote"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Restaurant Note:
              </label>
              <textarea
                id="restaurantNote"
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                rows={2}
                value={order.restaurant_note || restaurantNote}
                onChange={(e) => setRestaurantNote(e.target.value)}
                placeholder="Add notes for the restaurant"
              ></textarea>
            </div>
            <div className="text-right">
              <button
                onClick={handleNotesSave}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 shadow-md"
              >
                Save Notes
              </button>
            </div>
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
      <ConfirmationModal
        isOpen={isModalOpen}
        title={modalTitle}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
        onConfirm={modalOnConfirm}
      />
    </div>
  );
};

export default OrderDetailsRestaurant;
