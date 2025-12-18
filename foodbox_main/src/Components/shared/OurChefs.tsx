import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import defaultChefImage from "../../Assets/default.jpg";

interface Chef {
  chef_id: number;
  chef_name: string;
  chef_image: string;
  designation: string;
  description: string;
}

const OurChefs: React.FC = () => {
  const [chefs, setChefs] = useState<Chef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { restaurantId } = useParams();
  const baseURL = import.meta.env.VITE_API_BASE_URL;

  const fetchChefs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(
        `${baseURL}chefs/getchefsbyrestaurantid/${restaurantId}`
      );
      setChefs(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch chefs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchChefs();
    }
  }, [restaurantId]);

  if (!loading && !error && chefs.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading && <p className="text-center text-gray-500">Loading...</p>}
        {error && <p className="text-center text-red-500">{error}</p>}

        {!loading && !error && chefs.length > 0 && (
        <>
            <h2 className="text-3xl font-bold text-center mb-10">
              Meet Our Master Chefs
            </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {chefs.map((chef) => (
              <div
                key={chef.chef_id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-2xl hover:scale-105 hover:-translate-y-1 transition-transform transition-shadow duration-300"
              >
                <div className="relative group">
                  <img
                    src={
                      chef.chef_image &&
                      chef.chef_image !== "uploads/chefs/default.png"
                        ? `${baseURL}${chef.chef_image}`
                        : defaultChefImage
                    }
                    alt={chef.chef_name}
                    className="w-full h-64 object-cover"
                  />
                </div>
                <div className="p-4 text-center">
                  <h3 className="text-lg font-semibold">{chef.chef_name}</h3>
                  <p className="text-gray-500 text-sm">{chef.designation}</p>
                  {chef.description && (
                    <p className="text-xs mt-2 text-gray-400">
                      {chef.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>
    </section>
  );
};

export default OurChefs;
