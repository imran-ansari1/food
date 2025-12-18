import { useRef, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Breadcrumb from "../../Components/shared/BreadCrumb";
import DishCard from "../../Components/shared/DishCard";
import axios from "axios";
import { RestaurantItems, DishCartItems } from "../../utils";
import { addToCart } from "../../utils/utilityFunctions";
import LoginModal from "../../Components/modals/LoginModal";
import TypeIndicator from "../../Components/shared/TypeIndicator";
import Ratings from "../../Components/restaurant/Ratings";
import OurChefs from "../../Components/shared/OurChefs";
const RestaurantDetail: React.FC = () => {
  const { restaurantId } = useParams<{
  restaurantName: string;
  restaurantId: string;
}>();

  const [restaurant, setRestaurant] = useState<RestaurantItems | null>(null);
  const [dishes, setDishes] = useState<DishCartItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const api: any = import.meta.env.VITE_API_BASE_URL;
  const userId = localStorage.getItem('userid');
  const [pendingDishId, setPendingDishId] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [status, setStatus] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [allDishes, setAllDishes] = useState<DishCartItems[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [vegFilter, setVegFilter] = useState<null | number>(null); // null = All, 1 = Veg, 0 = Non-Veg
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const toggleCategory = (category : string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  useEffect(() => {
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${api}category/getallcategories`);
      const categoryNames = res.data.map((cat: any) => cat.category_name);
      setCategories(categoryNames);
      console.log('Categories:', categories);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };
  fetchCategories();

  function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
}, []);


const fetchRestaurantAndDishes = async () => {
  try {
    setLoading(true);
    const [restaurantRes, menuRes] = await Promise.all([
      axios.get(`${api}restaurant/restaurantdetails/${restaurantId}`),
      axios.get(`${api}menu/getmenubyrestaurantid/${restaurantId}`)
    ]);
    let favoriteIds: string[] = [];
    let cartIds: string[] = [];

    if (userId) {
      const [favoritesRes, cartRes] = await Promise.all([
        axios.get(`${api}favorite/byuser/${userId}`),
        axios.get(`${api}cart/byuser/${userId}`), 
      ]);

      favoriteIds = favoritesRes.data.map((item: any) => item.menu_id);
      cartIds = cartRes.data.map((item: any) => item.menu_id);
    }

    const dishesWithFlags = menuRes.data.map((dish: DishCartItems) => ({
      ...dish,
      isSaved: favoriteIds.includes(dish.menu_id),
      isInCart: cartIds.includes(dish.menu_id),
    }));
    setRestaurant(restaurantRes.data);
    setAllDishes(dishesWithFlags)
    setDishes(dishesWithFlags);
  } catch (err) {
    console.error(err);
    setError("Failed to load restaurant details. Please try again later.");
  } finally {
    setLoading(false);
  }
};


 const handleDeleteSaveDish = async (dishId: string) => {
  try {
     await axios.delete(
      `${api}favorite/${userId}/${dishId}`);

    setDishes(prevDishes =>
      prevDishes.map(dish =>
        dish.menu_id === dishId ? { ...dish, isSaved: false } : dish
      )
    );

    setAllDishes(prev =>
      prev.map(dish =>
        dish.menu_id === dishId ? { ...dish, isSaved: false } : dish
      )
    );

  } catch (error) {
    console.error(error)
    alert('Something went wrong while adding to favorites.');
  }
};
 const handleSaveDish = async (dishId: string) => {
  try {
    if (!userId) {
      setIsLoginOpen(true)
      return 0;
    }

   await axios.post(
      `${api}favorite/addtofavorite`,
      {
        userid: userId,
        menu_id: dishId,
      }
    );

    setDishes(prevDishes =>
      prevDishes.map(dish =>
        dish.menu_id === dishId ? { ...dish, isSaved: true } : dish
      )
    );

    setAllDishes(prev =>
      prev.map(dish =>
        dish.menu_id === dishId ? { ...dish, isSaved: true } : dish
      )
    );

  } catch (error) {
    console.error(error)
    alert('Something went wrong while adding to favorites.');
  }
};
  useEffect(() => {
    if (restaurantId) {
      fetchRestaurantAndDishes();
    }
  }, [restaurantId]);

const handleAddToCart = (menu_id: string, forceClear?: boolean) => {
  const userid = localStorage.getItem("userid");
  if (!userid) {
    setIsLoginOpen(true)
    return;
  }

  (async () => {
    try {
      const res = await addToCart({ userid, menu_id, quantity: 1, forceClear: !!forceClear });
      alert(res.data.message);
      setDishes((prev) =>
        prev.map((dish) =>
          dish.menu_id === menu_id ? { ...dish, isInCart: true } : dish
        )
      );
    } catch (error: any) {
      console.error(error)
      if (
        error.response &&
        error.response.status === 409 &&
        error.response.data.requireConfirmation
      ) {
        // Show custom modal
        setPendingDishId(menu_id);
        setShowConfirmModal(true);
      } 
      // else {
      //   alert("Failed to add item to cart.");
      // }
    }
  })();
};

 useEffect(() => {
  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant_status/${restaurantId}`);
      setStatus(res.data.status); 

      if (res.data.status === 'offline') {
        setShowStatusModal(true);
      }

    } catch (err) {
      console.error("Failed to fetch restaurant status", err);
    } 
  };

  if (restaurantId) {
    fetchStatus();
  }
}, [restaurantId]);

useEffect(() => {
  let filtered = allDishes;

  if (selectedCategories.length > 0) {
    filtered = filtered.filter((dish) => selectedCategories.includes(dish.category));
  }

  if (searchTerm.trim() !== '') {
    filtered = filtered.filter((dish) =>
      dish.dish_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  if (vegFilter !== null) {
    filtered = filtered.filter(dish => dish.is_veg === vegFilter);
  }

  setDishes(filtered);
}, [selectedCategories, searchTerm, allDishes, vegFilter]);



  if (loading) {
    return (
      <>
        <Breadcrumb title="Restaurant Details" paths={[{ name: 'Home', url: '/' }, { name: 'Restaurant', url: '/restaurantdetails' }, { name: 'Details' }]} />
        <section className="bg-gray-100 py-12 min-h-screen flex items-center justify-center">
          <div className="text-center text-gray-600 text-lg">Loading restaurant details...</div>
        </section>
      </>
    );
  }

  if (error || !restaurant) {
    return (
      <>
        <Breadcrumb title="Restaurant Details" paths={[{ name: 'Home', url: '/' }, { name: 'Restaurant', url: '/restaurantdetails' }, { name: 'Details' }]} />
        <section className="bg-gray-100 py-12 min-h-screen flex items-center justify-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-center">
            {error || 'Restaurant not found.'}
          </div>
        </section>
      </>
    );
  }

  return (
    <>

{isLoginOpen && (
  <LoginModal
    isOpen={isLoginOpen}
    onClose={() => setIsLoginOpen(false)}
    onLoginSuccess={() => {
      setIsLoginOpen(false);
      // any additional actions like reload, navigate, etc.
    }}
  />
)}

      <Breadcrumb
        title={restaurant.restaurant_name}
        paths={[
          { name: "Home", url: "/" },
          { name: "Restaurants", url: "/restaurants" },
          { name: restaurant.restaurant_name },
        ]}
      />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3 bg-white rounded-2xl shadow-xl p-6 flex flex-col items-center lg:items-start">
              <img
                src={
                  restaurant.logo
                    ? api + restaurant.logo
                    : "https://placehold.co/400x300"
                }
                alt={restaurant.restaurant_name}
                className="w-full max-w-[600px] min-w-[200px] h-auto rounded-xl object-contain mb-6 shadow-md aspect-video"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://placehold.co/400x300/d4edda/007bff?text=Restaurant+Image";
                }}
              />

              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                {restaurant.restaurant_name}
              </h2>
              {status === 'online' ? (
                  <span className="inline-flex items-center gap-1 text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full text-sm">                    <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                  Open
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-gray-600 font-medium bg-gray-200 px-2 py-1 rounded-full text-sm">
                  <span className="h-2 w-2 bg-gray-500 rounded-full" />
                  Closed
                </span>
              )}

              <p className="text-gray-700 mb-4">{restaurant.description}</p>

              <div className="text-base text-gray-700 mb-3 flex items-center gap-2">
                Type: <TypeIndicator type={restaurant.restaurant_type} />
              </div>

              <div className="space-y-2 text-gray-700 mb-6 w-full">
                <p>
                  <strong>Cuisine:</strong> {restaurant.cuisine_type}
                </p>
                <p>
                  <strong>Address:</strong> {restaurant.full_address},{" "}
                  {restaurant.cityname}, {restaurant.statename}
                </p>
                <p>
                  <strong>Contact:</strong> {restaurant.contact_number}
                </p>
                <p>
                  <strong>Opening:</strong> {restaurant.opening_time} -{" "}
                  {restaurant.closing_time}
                </p>
                <p>
                  <strong>Days:</strong> {restaurant.Opening_days}
                </p>
                <p>
                  <strong>Website:</strong>{" "}
                  <a
                    href={restaurant.website}
                    className="text-blue-500 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {restaurant.website}
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:w-2/3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <h3 className="text-2xl font-semibold text-gray-800 m-0">
          Our Delicious Dishes
        </h3>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search dishes..."
            value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 w-full sm:w-64"
          />

          {(restaurant.restaurant_type === "Non-Veg" || restaurant.restaurant_type === "Both") &&(<select onChange={(e) => setVegFilter(e.target.value === "all" ? null : Number(e.target.value))}>
  <option value="all">All</option>
  <option value="1">Veg</option>
  <option value="0">Non-Veg</option>
</select>)}
<div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="flex items-center border border-gray-300 px-4 py-2 rounded-lg bg-white hover:bg-gray-100"
        >
          <span>Filter</span>
          <i className="fas fa-filter" />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-10 p-4">
            <p className="text-sm font-semibold text-gray-600 mb-3">
              Filter by Category
            </p>

            <div className="space-y-2">
              {categories.map((category) => (
                <label
                  key={category}
                  className="flex items-center space-x-2 text-sm text-gray-700 hover:bg-gray-50 px-2 py-1 rounded transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="accent-blue-600"
                  />
                  <span>{category}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
          {/* <div className="relative">
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center border border-gray-300 px-4 py-2 rounded-lg bg-white hover:bg-gray-100"
            >
              <span>Filter</span>
              <i className="fas fa-filter" />
            </button>

           {dropdownOpen && (
  <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-10 p-4">
    <p className="text-sm font-semibold text-gray-600 mb-3">Filter by Category</p>

    <div className="space-y-2">
      {categories.map((category) => (
        <label
          key={category}
          className="flex items-center space-x-2 text-sm text-gray-700 hover:bg-gray-50 px-2 py-1 rounded transition"
        >
          <input
            type="checkbox"
            checked={selectedCategories.includes(category)}
            onChange={() => toggleCategory(category)}
            className="accent-blue-600"
          />
          <span>{category}</span>
        </label>
      ))}
    </div>
  </div>
)}

          </div> */}
        </div>
      </div>
    
              {dishes.length === 0 ? (
                <div className="text-center text-gray-600 text-lg">
                  No dishes available at this kitchen.
                </div>
              ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
                  {dishes.map((dish) => (
                    <DishCard
                      key={dish.menu_id}
                      dish={dish}
                      onSave={handleSaveDish}
                      onDelete={handleDeleteSaveDish}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              )}            
          {/* Rating */}
          <div className="mt-8">
            <Ratings restaurantId={restaurantId ?? ''} userId={userId ?? ''} />
          </div>
            </div>
          </div>
        </div>
      </section>
      <div>
        <OurChefs/>
      </div>
      {/* confirmation modal  */}
      {showConfirmModal && (
  <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-[1px]">
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
      <h3 className="text-lg font-semibold mb-4">Clear your cart?</h3>
      <p className="text-gray-700 mb-6">
        Your cart contains items from another restaurant. Do you want to clear it and add this item?
      </p>
      <div className="flex justify-end gap-3">
        <button
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          onClick={() => {
            setShowConfirmModal(false);
            setPendingDishId(null);
          }}
        >
          Cancel
        </button>
        <button
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          onClick={() => {
            if (pendingDishId) {
              handleAddToCart(pendingDishId, true);
              setShowConfirmModal(false);
              setPendingDishId(null);
            }
          }}
        >
          Yes, clear cart
        </button>
      </div>
    </div>
  </div>
)}  
  {showStatusModal && (
  <div className="fixed inset-0 z-40 backdrop-blur-sm flex items-start justify-center pt-20">
    <div className="bg-white border border-gray-300 rounded-lg shadow-xl w-[90%] max-w-md p-5 z-50">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Restaurant is currently closed</h2>
        <p className="text-sm text-gray-600 mb-4">
          You can't place orders right now, but you can still browse and add items to your cart.
        </p>
        <button
          onClick={() => setShowStatusModal(false)}
          className="bg-red-400 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-md transition duration-200"
        >
          Okay
        </button>
      </div>
    </div>
  </div>
)}
    </>
  );
};

export default RestaurantDetail;