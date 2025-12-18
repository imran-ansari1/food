import { RestaurantItems } from '../../utils';
import { useNavigate } from 'react-router-dom';
import TypeIndicator from '../shared/TypeIndicator';

interface RestaurantCardProps {
  restaurant: RestaurantItems;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const api: any = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();
  const formattedRating = restaurant.average_rating
  ? Number(restaurant.average_rating).toFixed(1).replace(/\.00$/, "")
  : "0";
  const imageUrl = restaurant.logo
    ? `${api}${restaurant.logo}`
    : 'https://placehold.co/600x400/FFDDDD/FF0000?text=No+Image';
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col h-full">
      <div className="relative w-full h-48 sm:h-56 overflow-hidden">
        <img
          src={imageUrl}
          alt={restaurant.restaurant_name}
          className="w-full h-full object-cover rounded-t-2xl"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://placehold.co/600x400/FFDDDD/FF0000?text=No+Image';
          }}
        />
        <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
          {restaurant.cuisine_type || 'Cuisine'}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          {restaurant.restaurant_name}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {restaurant.description || 'No description available.'}
        </p>

        <div className="flex items-center justify-between text-gray-700 text-sm mb-4 mt-auto">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.538 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.783.57-1.838-.197-1.538-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.92 8.725c-.783-.57-.381-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
            </svg>
            <span className="font-medium">{formattedRating}</span>
            <span className="text-gray-500 ml-1">({restaurant.total_ratings})</span>
          </div>
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>30 min</span>
          </div>
        </div>

        <div className="text-sm text-gray-700 mb-2 flex items-center gap-2">
          Type: <TypeIndicator type={restaurant.restaurant_type} />
        </div>

        <div className="text-sm text-gray-700">
          Location: <span className="font-medium">{restaurant.venue_name}, {restaurant.cityname}</span>
        </div>

        <button
          className="mt-5 w-full bg-[#e52b34] text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors duration-200"
          onClick={() => {
              const slug = restaurant.restaurant_name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')    // collapse all non‑alphanumerics to '-'
                .replace(/^-+|-+$/g, '');       // trim leading/trailing '-'
              navigate(`/restaurantdetails/${slug}/${restaurant.restaurant_id}`);
            }}

        >
          View Restaurant
        </button>
      </div>
    </div>
  );
};

export default RestaurantCard;
