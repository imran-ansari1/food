import axios from 'axios';
import React, { useEffect, useState } from 'react';
import Breadcrumb from '../shared/BreadCrumb';
import LoaderUltra from '../shared/LoaderUltra';
import RestaurantDashbaordNavigation from './RestaurantDashbaordNavigation';

const RestaurantDashboard: React.FC = () => {
  const restaurantId = localStorage.getItem('restaurant_id');
  const [incomingOrders, setIncomingOrders] = useState([]);
  const [todaySales, setTodaySales] = useState({
    totalSalesToday: 0,
    totalOrdersToday: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const fetchData = async (isRefresh = false) => {
    //console.log('🔄 Fetching fresh data...');
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const response = await axios.get(`${apiUrl}orders/restaurant-dashboard/${restaurantId}`);
      const data = response.data;
      //console.log('✅ Data fetched successfully:', data);
      setIncomingOrders(data.orders);
      setTodaySales(data.salesData);
    } catch (err) {
      console.error('❌ Error fetching data:', err);
      setError('Error fetching dashboard data.');
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
      //console.log('🏁 Data fetch completed');
    }
  };
  
  useEffect(() => {
    if (!restaurantId) {
      setError('Restaurant ID not found in localStorage.');
      setLoading(false);
      return;
    }

    fetchData();
  }, [restaurantId]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await axios.put(`${apiUrl}orders/update-status/${orderId}`, {
        status: newStatus,
      });
      fetchData();
    } catch (err) {
      alert('Failed to update order status.');
    }
  };

  const handleRefreshClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    //console.log('🔄 Refresh button clicked - calling fetchData');
    fetchData();
  };

  return (
    <>
      <Breadcrumb title="Restaurant Dashboard" paths={[{ name: 'Home', url: '/' }, { name: 'Dashboard' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />
            
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8 relative">
              {loading ? (
                <div className="flex justify-center items-center min-h-[200px]">
                  <LoaderUltra />
                </div>
              ) : error ? (
                <div className="text-center mt-10 text-red-600 text-lg">{error}</div>
              ) : (
                <>
                  <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">🍽️ Restaurant Dashboard</h1>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="bg-green-100 rounded-2xl shadow-md p-6 text-center">
                      <h2 className="text-lg font-semibold text-gray-700">Total Orders Today</h2>
                      <p className="text-3xl font-bold text-green-600 mt-2">{todaySales.totalOrdersToday}</p>
                    </div>
                    <div className="bg-yellow-100 rounded-2xl shadow-md p-6 text-center">
                      <h2 className="text-lg font-semibold text-gray-700">Total Sales Today</h2>
                      <p className="text-3xl font-bold text-yellow-700 mt-2">₹{todaySales.totalSalesToday}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-700">📦 Incoming Orders</h2>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        //console.log(' Refresh button clicked - calling fetchData');
                        fetchData(true);
                      }}
                      disabled={loading || refreshing}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-xl text-sm flex items-center gap-2 transition-colors"
                    >
                      <svg 
                        className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                        />
                      </svg>
                      {refreshing ? 'Refreshing...' : 'Refresh'}
                    </button>
                  </div>

                  {incomingOrders.length === 0 ? (
                    <p className="text-gray-500 text-center">No orders placed today.</p>
                  ) : (
                    <div className="space-y-4">
                      {incomingOrders.map((order: any) => (
                        <div
                          key={order.order_id}
                          className="bg-white rounded-xl shadow-md p-4 border border-gray-100 hover:shadow-lg transition-all"
                        >
                          <div className="mb-2">
                            <p className="text-sm text-gray-500">Order ID: <span className="font-semibold">{order.order_id}</span></p>
                            <p className="text-gray-700 font-medium">Customer: {order.customer_name} ({order.customer_mobile})</p>
                            {order.delivery_address && (
                              <p className="text-sm text-gray-600">Address: {order.delivery_address}</p>
                            )}
                            {order.customer_note && (
                              <p className="text-sm italic text-gray-500">Note: {order.customer_note}</p>
                            )}
                          </div>

                          <div className="mb-2">
                            <h4 className="text-sm font-semibold text-gray-700 mb-1">🧾 Items:</h4>
                            <ul className="pl-4 list-disc text-sm text-gray-600">
                              {order.items.map((item: any, idx: number) => (
                                <li key={idx}>
                                  {item.dish_name} x {item.quantity} - ₹{item.discounted_price}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex justify-between items-center mt-3">
                            <span className="text-lg font-bold text-green-700">Total: ₹{order.payableAmount}</span>
                            <span className="bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full">
                              {order.order_status}
                            </span>
                          </div>

                          {/* Accept/Reject Buttons */}
                          {order.order_status === 'Placed' && (
                            <div className="mt-4 flex gap-4">
                              <button
                                onClick={() => updateOrderStatus(order.order_id, 'Confirmed')}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => updateOrderStatus(order.order_id, 'Rejected')}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default RestaurantDashboard;