import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

interface Order {
  order_id: string;
  order_date: string;
  order_time: string;
  order_status: string;
  userid: string;
  name: string;
  mobile: string;
  payableAmount: number;
  coupondiscount: number;
  paymentstatus: string;
  payment_cash: number;
  payment_online: string;
}

const RestaurantOrdersList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
const restaurantId = localStorage.getItem("restaurant_id");
  const navigate = useNavigate();

  const fetchOrders = async (page: number, limit: number) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}orders/paginated-restaurant-orders/${restaurantId}`,
        {
          params: { page, limit },
        }
      );

      const {
        orders: fetchedOrders,
        totalOrders,
        totalPages,
        currentPage,
      } = response.data;

      setOrders(fetchedOrders);
      setTotalOrders(totalOrders);
      setTotalPages(totalPages);
      setCurrentPage(currentPage);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
      setTotalOrders(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(currentPage, itemsPerPage);
  }, [currentPage, itemsPerPage]);

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100  font-inter">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-xl p-6">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center">
           Orders
        </h1>

        {orders.length === 0 ? (
          <p className="text-center text-gray-600 text-lg py-10">
            No orders found.
          </p>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg mr-2 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  Previous
                </button>
                <select
                  value={currentPage}
                  onChange={(e) => handlePageChange(Number(e.target.value))}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNumber) => (
                      <option key={pageNumber} value={pageNumber}>
                        Page {pageNumber} of {totalPages}
                      </option>
                    )
                  )}
                </select>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg ml-2 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  Next
                </button>
              </div>
              <div className="text-gray-600 text-sm">
                Showing {orders.length} of {totalOrders} orders
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Order ID
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Date
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Time
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      User
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Mobile
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Status
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Coupon
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Payable
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">
                      Payment
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr
                      key={order.order_id}
                      onClick={() =>
                        navigate(`orderdetailsrestaurant/${order.order_id}`)
                      }
                      className="hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                    >
                      <td className="py-3 px-4 text-sm text-gray-800 font-semibold">
                        {order.order_id}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {new Date(order.order_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {order.order_time}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {order.name}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {order.mobile}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span
                          className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full ${
                            order.order_status === "Delivered"
                              ? "bg-green-100 text-green-800"
                              : order.order_status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {order.order_status}
                        </span>
                        </td>                        
                      <td className="py-3 px-4 text-sm text-green-700">
                        ₹{(order.coupondiscount ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600 font-bold">
                        ₹{(order.payableAmount ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {order.paymentstatus !== "Due" ? (
                          <>
                            <div>Cash: ₹{order.payment_cash ?? 0}</div>
                            <div>Online: ₹{order.payment_online ?? 0}</div>
                          </>
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RestaurantOrdersList;
