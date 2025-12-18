import React, { useEffect, useState } from "react";
import axios from "axios";
import Breadcrumb from "../../Components/shared/BreadCrumb";
import AdminDashboardNavigation from "../../Components/admin/AdminDashboardNavigation";
import { FaStar } from "react-icons/fa";

interface Feedback {
  name: string;
  email: string;
  mobile: string;
  rating: number;
  message: string;
}

const AllFeedback: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const { data } = await axios.get<Feedback[]>(
        "http://localhost:4000/feedback/getfeedbacks",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setFeedbacks(data);
    } catch (err: any) {
      console.error("Error fetching feedbacks:", err);
      const message =
        err.response?.data?.error ||
        err.message ||
        "Failed to fetch feedbacks";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <FaStar
          key={i}
          className={i < rating ? "text-yellow-500" : "text-gray-400"}
        />
      ))}
      <span
        className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full
          ${
            rating >= 4
              ? "bg-green-100 text-green-800"
              : rating >= 2
              ? "bg-yellow-100 text-yellow-800"
              : "bg-red-100 text-red-800"
          }`}
      >
        {rating}
      </span>
    </div>
  );

  return (
    <>
      <Breadcrumb
        title="All Feedback"
        paths={[{ name: "Home", url: "/" }, { name: "All Feedback" }]}
      />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4">Feedback List</h2>

              {loading && <p>Loading feedbacks...</p>}
              {error && <p className="text-red-500">{error}</p>}
              {!loading && !error && feedbacks.length === 0 && (
                <p>No feedback found.</p>
              )}

              {!loading && !error && feedbacks.length > 0 && (
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-200 text-black">
                      {["Name", "Email", "Mobile", "Rating", "Message"].map(
                        (header) => (
                          <th
                            key={header}
                            className="p-3 text-left font-semibold"
                          >
                            {header}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {feedbacks.map((fb, index) => (
                      <tr
                        key={`${fb.email}-${index}`}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-3 text-blue-700 font-medium">
                          {fb.name}
                        </td>
                        <td className="p-3 text-gray-600">{fb.email}</td>
                        <td className="p-3 text-green-600">{fb.mobile}</td>
                        <td className="p-4">{renderStars(fb.rating)}</td>
                        <td className="p-3 text-gray-800 italic">
                          {fb.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default AllFeedback;
