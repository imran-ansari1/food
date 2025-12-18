import { useState ,useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { DishCartItems } from "../../utils";

interface DishCardProps {
  dish: DishCartItems;
  onSave: (menu_id: string) => void;
  onDelete: (menu_id: string) => void;
  onAddToCart: (menu_id: string, forceClear?: boolean | undefined) => void;
}

const DishCard: React.FC<DishCardProps> = ({
  dish,
  onSave,
  onDelete,
  onAddToCart,
}) => {
  const userId = localStorage.getItem("userid");
  const [isSavedState, setIsSavedState] = useState<boolean>(
    dish.isSaved || false
  );
  const [isInCartState, setIsInCartState] = useState<boolean>(
    dish.isInCart || false);
  
  useEffect(() => {
    setIsSavedState(dish.isSaved || false);
  }, [dish.isSaved]);

  useEffect(() => {
    setIsInCartState(dish.isInCart || false);
  }, [dish.isInCart]);

  const api: string = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();

  const handleAddToFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSave(dish.menu_id);
  };

  const handleRemoveFromFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(dish.menu_id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(dish.menu_id);
  };

  const handleCardClick = () => {
    navigate(`/dish/${dish.menu_id}`);
  };

  const truncateText = (
    text: string | null | undefined,
    maxLength: number
  ): string => {
    if (!text) return "";
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
  };

  //  discount percentage calculation
  const discountPercent =
    dish.price && dish.discounted_price && Number(dish.price) > 0
      ? Math.round(
          ((Number(dish.price) - Number(dish.discounted_price)) /
            Number(dish.price)) *
            100
        )
      : null;
  return (
      <div
  onClick={handleCardClick}
  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300 overflow-hidden flex flex-col cursor-pointer w-full max-w-[440px] mx-auto h-[500px]"
>


     <div className="relative w-full h-60 sm:h-72 overflow-hidden">
        <img
          src={
            dish.dish_img
              ? api + dish.dish_img
              : `https://placehold.co/600x400/e0e0e0/555555?text=Dish+Image`
          }
          alt={dish.dish_name}
          className="w-full h-full object-cover max-w-full max-h-full object-contain"
           onClick={() => window.scrollTo(0, 0)} 
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `https://placehold.co/600x400/e0e0e0/555555?text=Dish+Image`;
          }}
        />

        {/* Discount badge in theme color */}
        {discountPercent && discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-[#e52b34] text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
            {discountPercent}% OFF
          </span>
        )}

        {/*Save icon */}
        <button
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors duration-200 
            ${
              isSavedState
                ? "bg-red-500 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          aria-label={isSavedState ? "Remove from saved" : "Save dish"}
        >
          {isSavedState ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              onClick={handleRemoveFromFavorite}
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              onClick={handleAddToFavorite}
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          )}
        </button>
      </div>

      <div className="p-5 flex flex-col justify-between flex-grow">
        <div>
          <h4 className="text-xl font-semibold text-gray-800 mb-1">
            {dish.dish_name}
          </h4>
          <p className="text-gray-500 text-xs mb-1">
            {dish.category} • {dish.is_veg ? "🌱 Veg" : "🍖 Non-Veg"} •{" "}
            {dish.preparation_time} mins
          </p>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {truncateText(dish.description, 80)}
          </p>
        </div>

                <div className="mt-auto flex flex-col gap-2">

  <div className="text-xl font-bold text-red-600">
    ₹{Number(dish.discounted_price ?? dish.price).toFixed(2)}
    {dish.discount && Number(dish.discount) > 0 && (
      <span className="ml-2 text-sm line-through text-gray-500">
        ₹{Number(dish.price).toFixed(2)}
      </span>
    )}
  </div>
  {isInCartState ? (
    <button
      onClick={(e) => {
        e.stopPropagation();
        navigate("/cart");
      }}
      className="w-full bg-[#e52b34] text-white px-4 py-2 text-sm rounded-md hover:bg-red-700 transition"
    >
      Go to cart
    </button>
  ) : (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (userId) {
          setIsInCartState(true);
        }
        onAddToCart(dish.menu_id);
        onAddToCart(dish.menu_id);
      }}
      className="w-full bg-[#e52b34] text-white px-4 py-2 text-sm rounded-md hover:bg-red-700 transition"
    >
      Add to cart
    </button>
  )}
</div>
      </div>
    </div>
  );
};

export default DishCard;
