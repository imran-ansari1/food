import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { useNavigate } from 'react-router-dom';
import UserDashboardNavigation from '../../Components/user/UserDashboardNavigation';
import axios from 'axios';

interface OrderItem {
  dish_name: string;
  quantity: number;
}

interface Order {
  order_id: string;
  order_date: string;
  order_time: string;
  order_status: 'Placed' | 'Confirmed' | 'Ready' | 'Delivered' | 'Cancelled' | 'Pending';
  delivery_status: 'Pending' | 'Delivered';
  payableAmount: number;
  totalOriginalPrice: number;
  items: OrderItem[];
}

interface UserDashboardData {
  currentOrders: Order[];
  completedOrdersCount: number;
  totalSavings: number;
}

interface RawOrderRow {
  order_id: string;
  order_date: string;
  order_time: string;
  totalOriginalPrice: number;
  payableAmount: number;
  order_status: 'Placed' | 'Confirmed' | 'Ready' | 'Delivered' | 'Cancelled' | 'Pending';
  delivery_status: 'Pending' | 'Delivered';
  dish_name: string;
  quantity: number;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const fetchStructuredOrders = async (userId: string): Promise<Order[]> => {
  const response = await axios.get<{orders : RawOrderRow[]}>(`${API_BASE_URL}orders/user-dashboard/${userId}`);
  const rawData = response.data.orders;
  const orderMap = new Map<string, Order>();

  for (const row of rawData) {
    const existingOrder = orderMap.get(row.order_id);

    const item: OrderItem = {
      dish_name: row.dish_name,
      quantity: row.quantity,
    };

    if (existingOrder) {
      existingOrder.items.push(item);
    } else {
      orderMap.set(row.order_id, {
        order_id: row.order_id,
        order_date: row.order_date,
        order_time: row.order_time,
        totalOriginalPrice: row.totalOriginalPrice,
        payableAmount: row.payableAmount,
        order_status: row.order_status,
        delivery_status: row.delivery_status,
        items: [item],
      });
    }
  }

  return Array.from(orderMap.values());
};

  const fetchUserDashboardData = async (userId: string): Promise<UserDashboardData> => {
    const response1 = await axios.get(`${API_BASE_URL}orders/getByuserId/${userId}`);
    const completedOrders = response1.data.filter((order: Order) => order.order_status === 'Delivered' && order.delivery_status === 'Delivered');
    const completedOrdersCount = completedOrders.length;
    const totalSavings = completedOrders.reduce((total: number, order: Order) => {
      const saving = order.totalOriginalPrice - order.payableAmount;
      return total + saving;
    }, 0);

    const currentOrders = await fetchStructuredOrders(userId);
    
    return { currentOrders, completedOrdersCount, totalSavings };
  }

  const userId = localStorage.getItem('userid') || '';
  const [dashboardData, setDashboardData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchUserDashboardData(userId);
        setDashboardData(data);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    getDashboardData();
  }, [userId]);


  const getOrderStatusColor = (status: Order['order_status']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Placed':
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Ready':
        return 'bg-purple-100 text-purple-800';
      case 'Delivered':
        return 'bg-blue-100 text-blue-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <Breadcrumb title="User Dashboard" paths={[{ name: 'Home', url: '/' }, { name: 'Dashboard' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <UserDashboardNavigation/>
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 capitalize">
                User Dashboard
              </h2>

              {/* Conditional Rendering */}
              {loading ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-100">
                  <p className="text-xl text-gray-700">Loading your dashboard...</p>
                </div>
              ) : error ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-100">
                  <p className="text-xl text-red-600 text-center">{error}</p>
                </div>
              ) : !dashboardData ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-100">
                  <p className="text-xl text-gray-700">No dashboard data available.</p>
                </div>
              ) : (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-blue-50 rounded-lg shadow-md p-6 text-center border border-blue-200">
                      <i className="fas fa-check-circle text-blue-600 text-4xl mb-3"></i>
                      <p className="text-lg text-gray-700">Completed Orders</p>
                      <p className="text-4xl font-bold text-blue-900 mt-2">
                        {dashboardData.completedOrdersCount}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg shadow-md p-6 text-center border border-green-200">
                      <i className="fas fa-tags text-green-600 text-4xl mb-3"></i>
                      <p className="text-lg text-gray-700">Total Savings</p>
                      <p className="text-4xl font-bold text-green-800 mt-2">
                        ₹{dashboardData.totalSavings.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Current Orders Section */}
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b-2 border-red-600 pb-2">
                      Current Orders ({dashboardData.currentOrders.length})
                    </h2>

                    {dashboardData.currentOrders.length === 0 ? (
                      <p className="text-center text-gray-600 text-lg py-10">
                        You have no ongoing orders.
                      </p>
                    ) : (
                      <div className="space-y-6">
                        {dashboardData.currentOrders.map((order) => (
                          <div key={order.order_id} className="bg-white border border-gray-200 rounded-lg shadow-lg p-5">
                            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                              <div>
                                <h3 className="text-xl font-bold text-gray-800">
                                  Order ID: {order.order_id}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  {order.order_date} {order.order_time}
                                </p>
                              </div>
                              <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getOrderStatusColor(order.order_status)}`}>
                                {order.order_status}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-gray-700">
                              <div>
                                <p><strong>Payable Amount:</strong> <span className="font-bold text-red-600">₹{order.payableAmount.toFixed(2)}</span></p>
                              </div>
                            </div>

                            <div className="mb-4">
                              <h4 className="text-md font-semibold text-gray-700 mb-2">Items:</h4>
                              <ul className="list-disc list-inside text-gray-600">
                                {order.items.map((item, index) => (
                                  <li key={index}>
                                    {item.dish_name} (x{item.quantity})
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="text-right">
                              <button
                                onClick={() => navigate(`/order-details/${order.order_id}`)}
                                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 shadow-md"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
