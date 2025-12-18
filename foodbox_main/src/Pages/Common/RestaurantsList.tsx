import { useEffect, useState } from "react";
import Breadcrumb from "../../Components/shared/BreadCrumb";
import { RestaurantItems } from "../../utils";
import RestaurantCard from "../../Components/shared/RestaurantCard";
import axios from "axios";

const RestaurantsList: React.FC = () => {
  const [restaurants, setRestaurants] = useState<RestaurantItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("");
  const [foodTypeFilter, setFoodTypeFilter] = useState("");
  const [deliveryTimeFilter, setDeliveryTimeFilter] = useState("");

  const api: any = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const url = api + 'restaurant/restaurantlist';
        const response = await axios.get(url);
        setRestaurants(response.data);
      } catch (err) {
        setError("Failed to load restaurants. Please try again later.");
        console.error("Error fetching restaurants:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // Filter logic
  const filteredRestaurants = restaurants.filter((restaurant: any) => {
    const matchesSearch = restaurant.restaurant_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCuisine = cuisineFilter
      ? restaurant.cuisine_type?.toLowerCase().includes(cuisineFilter.toLowerCase())
      : true;
      console.log("Cuisine:", restaurant.cuisine_type);
    const matchesFoodType = foodTypeFilter
      ? restaurant.restaurant_type?.toLowerCase() === foodTypeFilter.toLowerCase()
      : true;
    const matchesDelivery = deliveryTimeFilter ? parseInt(restaurant.delivery_time) <= parseInt(deliveryTimeFilter) : true;
    return matchesSearch && matchesCuisine && matchesFoodType && matchesDelivery;
  });

  return (
    <>
      <Breadcrumb title="Restaurants" paths={[{ name: 'Home', url: '/' }, { name: 'Restaurants' }]} />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
            <h2 className="text-3xl font-semibold text-gray-800">Discover Local Restaurants</h2>

            <input
              type="text"
              placeholder="Search restaurants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          {/* Filter dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {/* Cuisine Filter */}
            <select
              value={cuisineFilter}
              onChange={(e) => setCuisineFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Cuisines</option>
              <option value="Indian">Indian</option>
              <option value="Chinese">Chinese</option>
              <option value="Italian">Italian</option>
              <option value="Mexican">Mexican</option>
              <option value="Thai">Thai</option>
            </select>

            {/* Rating Filter */}
            {/* Veg/Non-Veg Filter */}
            <select
              value={foodTypeFilter}
              onChange={(e) => setFoodTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Types</option>
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
              <option value="both">Both</option>
            </select>

            {/* Delivery Time Filter */}
            <select
              value={deliveryTimeFilter}
              onChange={(e) => setDeliveryTimeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Any Delivery Time</option>
              <option value="30">Under 30 mins</option>
              <option value="45">Under 45 mins</option>
              <option value="60">Under 60 mins</option>
            </select>
          </div>

          {loading && (
            <div className="text-center text-gray-600 text-lg">Loading restaurants...</div>
          )}

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-center">
              {error}
            </div>
          )}

          {!loading && !error && filteredRestaurants.length === 0 && (
            <div className="text-center text-gray-600 text-lg">No matching restaurants found.</div>
          )}

          {!loading && !error && filteredRestaurants.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRestaurants.map((restaurant: any) => (
                <RestaurantCard
                  key={restaurant.restaurant_id}
                  restaurant={restaurant}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default RestaurantsList;