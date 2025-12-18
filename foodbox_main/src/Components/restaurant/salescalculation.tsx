import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';

// --- Interfaces ---
interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface ChartDataPoint {
  name: string;
  revenue: number;
  orders: number;
}

interface SalesData {
  summary: SalesMetrics;
  chartData: ChartDataPoint[];
  dataSource?: 'database' | 'demo';
}

// --- API URL ---
const API_BASE_URL = "http://localhost:4000/restaurant";

const SalesCalculation: React.FC = () => {
  const restaurantId = localStorage.getItem('restaurant_id');

  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'yearly' | 'overall' | 'custom'>('monthly');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Set default custom range to last 7 days
  useEffect(() => {
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);

    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(lastWeek.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (!restaurantId) return;

    const fetchSalesData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`${API_BASE_URL}/${restaurantId}/sales`, {
          params: {
            period: selectedPeriod,
            ...(selectedPeriod === 'custom' && { start: startDate, end: endDate })
          }
        });

        setSalesData(response.data);
      } catch (err: any) {
        console.error("Error fetching sales data:", err.response?.data || err.message);
        setError("Failed to load sales data. Please try again.");
        setSalesData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSalesData();
  }, [restaurantId, selectedPeriod, startDate, endDate]);

  return (
    <>
      <Breadcrumb title="Sales Analytics" paths={[{ name: 'Home', url: '/' }, { name: 'Sales Analytics' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />
            
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-6">
             

              {/* Filters */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-3">Select Period</h2>
                <div className="flex flex-wrap gap-2">
                  {['monthly', 'yearly', 'overall', 'custom'].map(p => (
                    <button
                      key={p}
                      onClick={() => setSelectedPeriod(p as any)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        selectedPeriod === p 
                          ? 'bg-red-600 text-white hover:bg-red-700' 
                          : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>

                {selectedPeriod === 'custom' && (
                  <div className="flex gap-4 mt-4 items-center">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="border p-2 rounded w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="border p-2 rounded w-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Loading */}
              {loading && (
                <div className="text-center py-8">
                  <div className="animate-spin h-8 w-8 rounded-full border-4 border-red-600 border-t-transparent mx-auto mb-2" />
                  <p className="text-gray-600">Loading sales data...</p>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 mb-4">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Sales Summary */}
              {salesData && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-green-50 p-6 rounded-lg border border-green-100 shadow-sm">
                      <h3 className="text-lg font-medium text-gray-700">Total Revenue</h3>
                      <p className="text-3xl font-bold text-green-600 mt-2">
                        ₹{salesData.summary.totalRevenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 shadow-sm">
                      <h3 className="text-lg font-medium text-gray-700">Total Orders</h3>
                      <p className="text-3xl font-bold text-blue-600 mt-2">
                        {salesData.summary.totalOrders}
                      </p>
                    </div>
                    <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-100 shadow-sm">
                      <h3 className="text-lg font-medium text-gray-700">Avg Order Value</h3>
                      <p className="text-3xl font-bold text-yellow-600 mt-2">
                        ₹{salesData.summary.averageOrderValue.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Sales Trend</h2>
                    {salesData.chartData.length > 0 ? (
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={salesData.chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis 
                              dataKey="name" 
                              tick={{ fill: '#6b7280' }}
                              axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <YAxis 
                              yAxisId="left" 
                              tick={{ fill: '#6b7280' }}
                              axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <YAxis 
                              yAxisId="right" 
                              orientation="right" 
                              tick={{ fill: '#6b7280' }}
                              axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <Tooltip 
                              contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                              }}
                            />
                            <Legend />
                            <Line 
                              yAxisId="left" 
                              type="monotone" 
                              dataKey="revenue" 
                              stroke="#8884d8" 
                              strokeWidth={2}
                              name="Revenue (₹)" 
                              dot={{ r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                            <Line 
                              yAxisId="right" 
                              type="monotone" 
                              dataKey="orders" 
                              stroke="#82ca9d" 
                              strokeWidth={2}
                              name="Orders" 
                              dot={{ r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No chart data available for the selected period.</p>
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

export default SalesCalculation;