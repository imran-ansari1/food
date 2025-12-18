import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { addToCart } from '../../utils/utilityFunctions';
import DishCard from '../../Components/shared/DishCard';
import ConfirmationModal from '../../Components/modals/ConfirmationModal';
import { useNavigate } from 'react-router-dom';
import LoginModal from '../../Components/modals/LoginModal';
import ShareMenuPopup from '../../Components/shared/ShareMenuPopup';
import { toast } from 'react-toastify';

interface Dish {
  menu_id: string;
  restaurant_id: string;
  dish_name: string;
  description: string;
  price: string;
  category: string;
  discount: number | null;
  discounted_price: number | null;
  preparation_time: string | null;
  dish_img: string | null;
  num_of_order: number;
  is_veg: 0 | 1;
}
const ItemDetails: React.FC = () => {
  const { menu_id } = useParams<{ menu_id: string }>();
  const [dish, setDish] = useState<Dish | null>(null);
  const [similarDishes, setSimilarDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [currentRestaurantId, setCurrentRestaurantId] = useState<string | null>(null);
  const apiBase = import.meta.env.VITE_API_BASE_URL;
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!menu_id) return;
    const fetchDishAndSimilar = async () => {
      try {
        setLoading(true);
        const userid = localStorage.getItem('userid');
        let favouriteMenuIds: string[] = [];
        if (userid) {
          const response3 = await axios.get(`${apiBase}favorite/byuser/${userid}`);
          favouriteMenuIds = response3.data.map((item: { menu_id: number; }) => item.menu_id);
          setFavourites(favouriteMenuIds);
        }
        const response1 = await axios.get(`${apiBase}menu/${menu_id}`);
        const dishData: Dish = response1.data;
        setDish(dishData);
        if (userid) {
          try {
            const cartResponse = await axios.get(`${apiBase}cart/byuser/${userid}`);
            if (cartResponse.data.length > 0) {
              setCurrentRestaurantId(cartResponse.data[0].restaurant_id);
            }
          } catch (error) {
            console.log('No cart items or error fetching cart:', error);
          }
        }

        if (dishData?.category) {
          const response2 = await axios.get(
            `${apiBase}menu/category/${dishData.category.split(/[\s/]+/)[0].trim()}`
          );
          const filtered = response2.data
            .filter((item: Dish) => item.menu_id !== dishData.menu_id)
            .map((item: Dish) => ({
              ...item,
              price: Number(item.price),
              discounted_price: item.discounted_price
                ? Number(item.discounted_price)
                : null,
              isSaved: favouriteMenuIds.includes(item.menu_id)?true:false,
              isInCart: false,
            }));

          setSimilarDishes(filtered);
        }
      } catch (error) {
        console.error('Error fetching dish or similar dishes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDishAndSimilar();
  }, [menu_id]);
  const handleAddToCart = async (menu_id: string, restaurant_id: string, forceClear?: boolean) => {
    const userid = localStorage.getItem('userid');
    if (!userid) {
        setIsLoginOpen(true)
        return 0;
      }
    if (currentRestaurantId && currentRestaurantId !== restaurant_id && !forceClear) {
      setPendingDishId(menu_id);
      setShowConfirmModal(true);
      return false;
    }
    try {
      const result = await addToCart({ userid, menu_id, quantity, forceClear: !!forceClear });
      toast.success("Dish added succesfully");
      // alert(result.message);
      
      if (forceClear || !currentRestaurantId) {
        setCurrentRestaurantId(restaurant_id);
      }

      setSimilarDishes(prev => 
        prev.map(dish => 
          dish.menu_id === menu_id ? { ...dish, isInCart: true } : dish
        )
      );
      return true
    } catch (error: any) {
      toast.error("dish not add");
      // console.error('Add to cart error:', error.response?.data);
      
      if (error.response?.status === 409 || error.response?.data?.requireConfirmation) {
        setPendingDishId(menu_id);
        setShowConfirmModal(true);
      } else {
        alert(error.response?.data?.message || 'Failed to add item to cart.');
      }
      return false;
    }
  };
  const handleSave = async (id:any) => {
    
    try {
    const userid = localStorage.getItem('userid');
    if (!userid) {
      setIsLoginOpen(true)
      return 0;
    }
    const res = await axios.post(`${apiBase}favorite/addtofavorite`, {
      userid: userid,
      menu_id: id,
    });
    if(res.status === 200){
      setFavourites(prev => [...prev, id])
    }
  } catch (err) {
    console.error("Error:", err);
  }
  };
  const handleDelete = async (id:any) => {
    try {
    const userid = localStorage.getItem('userid');
    const res = await axios.delete(`${apiBase}favorite/${userid}/${id}`);
    if(res.status === 200){
      setFavourites(prev => prev.filter((item) => item !== id))
    }
  } catch (err) {
    console.error("Error:", err);
  }
  };
const handleBuyNow = () => {
  const userId = localStorage.getItem('userid');
  if (!userId) {
    setIsLoginOpen(true)
    return 0;
  }

  if (!dish) return;

  const cartItem: any = {
    menu_id: dish.menu_id,
    dish_name: dish.dish_name,
    quantity,
    price: Number(dish.price),
    discounted_price: dish.discounted_price ? Number(dish.discounted_price) : null,
    restaurant_id: dish.restaurant_id,
    dish_img: dish.dish_img,
    is_veg: dish.is_veg,
    description: dish.description,
    preparation_time: dish.preparation_time,
  };

  navigate('/checkout', { state: { directDish: cartItem } });
};

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        Loading...
      </div>
    );
  }
  if (!dish) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-100 text-red-700">
        Dish not found.
      </div>
    );
  }
  return (
    <>
      <Breadcrumb
        title="Dish Details"
        paths={[{ name: 'Home', url: '/' }, { name: 'Dish Details' }]}
      />
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/2 relative">
             {/* Like and Share buttons container */}
              <div className="absolute top-3 right-3 flex flex-col items-end gap-2">

                {/* Like (Save) Button */}
                <button
                  className={`p-2 rounded-full shadow-md transition-colors duration-200 
                    ${
                      favourites.includes(dish.menu_id)
                        ? "bg-red-500 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  aria-label={favourites.includes(dish.menu_id) ? "Remove from saved" : "Save dish"}
                  onClick={() =>
                    favourites.includes(dish.menu_id) ? handleDelete(dish.menu_id) : handleSave(dish.menu_id)
                  }
                >
                  {favourites.includes(dish.menu_id) ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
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

                {/* Share Button */}
                <ShareMenuPopup
                  url={window.location.href}
                  title={dish.dish_name}
                  description={dish.description || ''}
                  imageUrl={dish.dish_img ? apiBase + dish.dish_img : undefined}
                />
              </div>
              <img
                src={dish.dish_img ? apiBase + dish.dish_img : 'https://placehold.co/600x400?text=No+Image'}
                alt={dish.dish_name}
                className="w-full h-80 object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://placehold.co/600x400?text=No+Image';
                }}
              />
            </div>
            <div className="md:w-1/2 p-6 flex flex-col justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">{dish.dish_name}</h1>
                <span
                  className={`inline-block px-3 py-1 text-sm rounded-full ${
                    dish.is_veg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {dish.is_veg ? 'Veg' : 'Non-Veg'}
                </span>
                <div className="text-xl mt-4">
                  {dish.discount ? (
                    <>
                      <span className="line-through text-gray-500 mr-2">₹{dish.price}</span>
                      <span className="text-red-600 font-bold">₹{dish.discounted_price}</span>
                    </>
                  ) : (
                    <span className="text-gray-800 font-bold">₹{dish.price}</span>
                  )}
                </div>
                <p className="mt-4 text-gray-600">{dish.description}</p>
                <p className="mt-2 text-sm text-gray-500">
                  Preparation Time: {dish.preparation_time || 'N/A'}
                </p>
                <p className="text-sm text-gray-500">Orders: {dish.num_of_order}</p>
                <p className="text-sm text-gray-500">Category: {dish.category}</p>
              </div>
             
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
  {/* Quantity Selector */}
  <div className="flex items-center gap-3">
    <span className="font-semibold text-gray-700">Quantity:</span>
    <button
      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
      className="w-8 h-8 flex items-center justify-center bg-gray-300 rounded text-lg font-bold hover:bg-gray-400"
    >
      −
    </button>
    <span className="min-w-[24px] text-center text-lg font-medium">{quantity}</span>
    <button
      onClick={() => setQuantity(prev => prev + 1)}
      className="w-8 h-8 flex items-center justify-center bg-gray-300 rounded text-lg font-bold hover:bg-gray-400"
    >
      +
    </button>
  </div>

  {/* Buy now Button*/}
  <button
    onClick={() => handleBuyNow()}
    className="flex-1 bg-red-600 text-white py-2 px-2 rounded hover:bg-red-700 transition duration-200"
  >
    Buy Now
  </button>
  {/* Add to Cart Button */}
  <button
    onClick={() => handleAddToCart(dish.menu_id, dish.restaurant_id)}
    className="flex-1 bg-red-600 text-white py-2 px-2 rounded hover:bg-red-700 transition duration-200"
  >
    Add to Cart
  </button>

  {/* Optional Save Button */}
  {/*
  <button className="flex-1 bg-gray-600 text-white py-2 px-4 rounded hover:bg-gray-700">
    Save
  </button>
  */}
</div>

            </div>
          </div>
        </div>

        {similarDishes.length > 0 && (
          <div className="max-w-5xl mx-auto mt-10">
            <h2 className="text-2xl font-bold mb-4">Similar Products</h2>
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {similarDishes.map((similarDish) => (
                <DishCard
                  key={similarDish.menu_id}
                  dish={similarDish}
                  onAddToCart={(id) => handleAddToCart(id, similarDish.restaurant_id)}
                  onSave={() => handleSave(similarDish.menu_id)}
                  onDelete={() => handleDelete(similarDish.menu_id)}
                />
                
              ))}
            </div>
          </div>
        )}
      </div>
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setPendingDishId(null);
        }}
        onConfirm={async () => {
          if (pendingDishId && dish) {
            await handleAddToCart(pendingDishId, dish.restaurant_id, true);
          }
          setShowConfirmModal(false);
        }}
        title="Clear your cart?"
        message="Your cart contains items from another restaurant. Do you want to clear it and add this item?"
      />
      {isLoginOpen && (
  <LoginModal
    isOpen={isLoginOpen}
    onClose={() => setIsLoginOpen(false)}
    onLoginSuccess={() => {
      setIsLoginOpen(false);
    }}
  />
)}
    </>
  );
};

export default ItemDetails;