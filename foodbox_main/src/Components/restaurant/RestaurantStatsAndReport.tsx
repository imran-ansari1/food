import React, { useEffect, useState } from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

interface ChartDataType {
    salesData?: { label: string; value: number }[];
    paymentData?: {
        total_cash: string;
        total_online: number;
    }[];
    categoryRevenue?: { category: string; amount: number }[];

    orderOverTime?: { label: string; count: number }[];
    orderStatus?: { OrderStatus: string; value: number }[];

    peakHours?: { day_of_week: string; hour_of_day: number; order_count: number }[];

    menuData?: { menuName: string; totalOrders: number }[];
}
const RestaurantStatsAndReport: React.FC = () => {
    const navItems = [
        { id: "daily", label: "Daily" },
        { id: "weekly", label: "Weekly" },
        { id: "monthly", label: "Monthly" },
        { id: "yearly", label: "Yearly" },
    ];

    const [active, setActive] = useState(navItems[0].id);
    const [dateRange, setDateRange] = useState({
        from: "2000-01-01",
        to: new Date().toISOString().slice(0, 10),
    });
    const [chartData, setChartData] = useState<ChartDataType>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const restaurantId = localStorage.getItem('restaurant_id');
        if (!restaurantId) {
            return;
        }
        const fetchData = async () => {
            if (!dateRange.from || !dateRange.to) {
                return;
            };

            setLoading(true);
            setError(null);

            try {

                const base_api_url = import.meta.env.VITE_API_BASE_URL;
                const url = `${base_api_url}restaurant/${restaurantId}/statsandreport?granularity=${active}&from=${dateRange.from}&to=${dateRange.to}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error("Failed to fetch data");

                const data = await res.json();
                setChartData(data);
            } catch (e: any) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [active, dateRange.from, dateRange.to]);

    const renderCharts = () => {
        const { total_cash = "0", total_online = 0 } = chartData?.paymentData?.[0] || {};

        const paymentChartData = [
            { name: "Cash", value: Number(total_cash) },
            { name: "Online", value: Number(total_online) },
        ];

        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        const hours = Array.from({ length: 24 }, (_, i) => i);

        const heatMap = new Map();
        chartData?.peakHours?.forEach(({ day_of_week, hour_of_day, order_count }) => {
            heatMap.set(`${day_of_week}-${hour_of_day}`, order_count);
        });

        // Color intensity function
        const getColor = (count: number) => {
            if (count === 0) return "#f1f1f1";
            if (count <= 1) return "#d1fae5";
            if (count <= 3) return "#6ee7b7";
            if (count <= 5) return "#34d399";
            return "#059669";
        };
        return (
            <>
                {/* Sales Line Chart */}
                <h3 className="font-semibold text-lg my-2">Sales Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData.salesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="label" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#8884d8" />
                    </LineChart>
                </ResponsiveContainer>

                {/* Payment Pie Chart */}
                <h3 className="font-semibold text-lg mt-6 mb-2">Payment Methods</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart width={400} height={300}>
                        <Pie
                            data={paymentChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            label
                        >
                            <Cell fill="#00C49F" />
                            <Cell fill="#FF8042" />
                        </Pie>
                        <Tooltip />
                    </PieChart>

                </ResponsiveContainer>

                {/* Revenue by Category */}
                <h3 className="font-semibold text-lg mt-6 mb-2">Revenue by Category</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData.categoryRevenue}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#82ca9d" />
                    </BarChart>
                </ResponsiveContainer>



                {/* Orders Line Chart */}
                <h3 className="font-semibold text-lg my-2">Orders Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData.orderOverTime}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="Date" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="totalOrders" stroke="#8884d8" />
                    </LineChart>
                </ResponsiveContainer>

                {/* Order Status Donut */}
                <h3 className="font-semibold text-lg mt-6 mb-2">Order Status</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={chartData.orderStatus}
                            dataKey="value"
                            nameKey="Orderstatus"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            label
                        >
                            {chartData.orderStatus?.map((_, i) => (
                                <Cell key={i} fill={['#00C49F', '#FFBB28', '#FF8042'][i % 3]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>

                {/* Peak Hour Heatmap */}
                <h3 className="font-semibold text-lg my-2">Peak Hours</h3>
                <div className="overflow-x-auto">
                    <table className="border-collapse table-fixed">
                        <thead>
                            <tr>
                                <th className="border px-2 py-1 bg-gray-100 text-left">Day</th>
                                {hours.map((h) => (
                                    <th key={h} className="border px-1 text-xs text-center bg-gray-100">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {days.map((day) => (
                                <tr key={day}>
                                    <td className="border px-2 py-1 text-sm font-medium">{day}</td>
                                    {hours.map((hour) => {
                                        const count = heatMap.get(`${day}-${hour}`) || 0;
                                        const color = getColor(count);
                                        return (
                                            <td
                                                key={`${day}-${hour}`}
                                                title={`${count} orders`}
                                                className="border w-6 h-6"
                                                style={{ backgroundColor: color }}
                                            />
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Top Items */}
                <h3 className="font-semibold text-lg my-2">Top Selling Items</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData.menuData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="menuName" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="totalOrders" fill="#8884d8" />
                    </BarChart>
                </ResponsiveContainer>
            </>
        );



    };

    return (
        <>
            <Breadcrumb title="Sales Analytics" paths={[{ name: 'Home', url: '/' }, { name: 'Sales Analytics' }]} />

            <section className="bg-gray-100 py-12 min-h-screen">
                <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
                    <div className="flex flex-col lg:flex-row gap-8">
                        <RestaurantDashbaordNavigation />

                        <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-6">
                            <nav className="bg-white p-4">
                                <div className="flex flex-wrap gap-2">
                                    {navItems.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => setActive(item.id)}
                                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors
                      ${active === item.id
                                                    ? "bg-red-500 text-white"
                                                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                                }`}
                                        >
                                            {item.label}
                                        </button>
                                    ))}

                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="date"
                                            value={dateRange.from}
                                            onChange={(e) =>
                                                setDateRange((d) => ({ ...d, from: e.target.value }))
                                            }
                                            className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                                        />
                                        <span className="text-gray-500 text-sm">to</span>
                                        <input
                                            type="date"
                                            value={dateRange.to}
                                            onChange={(e) =>
                                                setDateRange((d) => ({ ...d, to: e.target.value }))
                                            }
                                            className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                                        />
                                    </div>
                                </div>
                            </nav>

                            {/* charts */}
                            <div className="px-4 pb-6">
                                {loading ? (
                                    <p>Loading...</p>
                                ) : error ? (
                                    <p className="text-red-500">Error: {error}</p>
                                ) : (
                                    renderCharts()
                                )}
                            </div>
                        </main>
                    </div>
                </div>
            </section>
        </>
    )
}

export default RestaurantStatsAndReport