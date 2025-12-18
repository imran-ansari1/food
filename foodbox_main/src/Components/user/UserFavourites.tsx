import React, { FC, useEffect, useState } from "react";
import axios from "axios";
import { DishItem } from "../../utils/index";
import ConfirmationModal from "../modals/ConfirmationModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

const api = import.meta.env.VITE_API_BASE_URL;

const UserFavourites:React.FC = () => {
  const userId = localStorage.getItem("userid");
  const [favItems, setFavItems] = useState<DishItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalOnConfirm, setModalOnConfirm] = useState<() => Promise<void>>(
    () => Promise.resolve()
  );

  const [addedItemId, setAddedItemId] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchFavourites = async () => {
    setLoading(true);
    try {
      const favRes = await axios.get(`${api}favorite/byuser/${userId}`);
      const favs = favRes.data;

      const menuRes = await axios.get(`${api}menu/getmenus`);
      const allMenus = menuRes.data;

      const favMenuItems = favs
        .map((fav: any) =>
          allMenus.find((menu: any) => menu.menu_id === fav.menu_id)
        )
        .filter((item: any) => item);

      setFavItems(favMenuItems);
    } catch (err) {
      console.error("Failed to fetch favourites", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await axios.get(`${api}cart/byuser/${userId}`);
      setCartItems(res.data || []);
    } catch (err) {
      console.error("Failed to fetch cart items", err);
    }
  };

  useEffect(() => {
    fetchFavourites();
    fetchCart();
  }, []);

  const handleRemove = (menu_id: string) => {
    setModalTitle("Remove Favourite Item");
    setModalMessage("Are you sure you want to remove this item from favourites?");
    setModalOnConfirm(() => async () => {
      try {
        await axios.delete(`${api}favorite/${userId}/${menu_id}`);
        setFavItems((prev) => prev.filter((item) => item.menu_id !== menu_id));
      } catch (err) {
        alert("Failed to remove item");
      } finally {
        setIsModalOpen(false);
      }
    });
    setIsModalOpen(true);
  };

  const handleAddToCart = async (menu_id: string, restaurant_id: string) => {
  const hasDifferentRestaurant =
    cartItems.length > 0 && cartItems[0].restaurant_id !== restaurant_id;

  const removeFromFavourites = async () => {
    try {
      await axios.delete(`${api}favorite/${userId}/${menu_id}`);
      setFavItems((prev) => prev.filter((item) => item.menu_id !== menu_id));
    } catch (err) {
      console.error("Failed to remove from favourites after adding to cart.");
    }
  };

  if (hasDifferentRestaurant) {
    setModalTitle("Clear your cart?");
    setModalMessage(
      "Your cart contains items from a different restaurant. Do you want to clear your cart and add this item?"
    );
    setModalOnConfirm(() => async () => {
      try {
        await axios.delete(`${api}cart/clear-cart/${userId}`);
        await axios.post(`${api}cart/addtocart`, {
          userid: userId,
          menu_id,
          quantity: 1,
          forceClear: true,
        });
        setAddedItemId(menu_id);
        await removeFromFavourites();
        fetchCart();
      } catch (err) {
        console.error("Error updating cart after clearing:", err);
      } finally {
        setIsModalOpen(false);
      }
    });
    setIsModalOpen(true);
    return;
  }

  try {
    await axios.post(`${api}cart/addtocart`, {
      userid: userId,
      menu_id,
      quantity: 1,
    });
    setAddedItemId(menu_id);
    await removeFromFavourites();
    fetchCart();
  } catch (err) {
    console.error("Failed to add to cart", err);
  }
};


  const handleClearFavourites = () => {
    setModalTitle("Clear All Favourites");
    setModalMessage("Are you sure you want to remove all favourite items?");
    setModalOnConfirm(() => async () => {
      try {
        await Promise.all(
          favItems.map(item =>
            axios.delete(`${api}favorite/${userId}/${item.menu_id}`)
          )
        );
        setFavItems([]);
      } catch (err) {
        alert("Failed to clear favourites");
      } finally {
        setIsModalOpen(false);
      }
    });
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-700">Loading favorites...</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-center sm:text-left">
          User's Favourites
        </h1>
        {favItems.length > 0 && (
          <button
            className="bg-red-100 hover:bg-red-200 text-red-600 font-medium px-4 py-2 rounded flex items-center gap-2"
            onClick={handleClearFavourites}
          >
            <FontAwesomeIcon icon={faTrashAlt} className="text-red-500" />
            Clear Favourites
          </button>
        )}
      </div>

      {favItems.length === 0 ? (
        <div className="text-center mt-20">
  <p className="text-gray-600 text-lg mb-6">You have no favourite items.</p>
  <div className="flex justify-center gap-6">
    <button
      onClick={() => navigate("/cart")}
      className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg shadow"
    >
      Go to Cart
    </button>
    <button
      onClick={() => navigate("/restaurants")}
      className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg shadow"
    >
     Restaurants List
    </button>
  </div>
</div>

      ) : (
        favItems.map((item) => {
          const isInCart = cartItems.some(ci => ci.menu_id === item.menu_id);
          const wasJustAdded = addedItemId === item.menu_id;

          return (
            <div
              key={item.menu_id}
              className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-100 p-4 rounded shadow mb-4"
            >
              <div className="flex items-center gap-4 w-full sm:w-2/3">
                <img
                  src={`${api}${item.dish_img}`}
                  alt={item.dish_name}
                  className="w-24 h-24 object-cover rounded"
                />
                <div>
                  <h2 className="text-xl font-semibold">{item.dish_name}</h2>
                  <p className="text-gray-600">{item.category}</p>
                  {item.preparation_time && (
                    <p className="text-sm text-gray-500">
                      Preparation time: {item.preparation_time} mins
                    </p>
                  )}
                  <div className="mt-2">
                    <span className="text-red-600 font-bold text-lg mr-2">
                      ₹{item.discounted_price || item.price}
                    </span>
                    {item.discount && (
                      <span className="text-gray-500 line-through">
                        ₹{item.price}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-7">
                <button
                  onClick={() =>
                    isInCart || wasJustAdded
                      ? navigate("/cart")
                      : handleAddToCart(item.menu_id, item.restaurant_id)
                  }
                  className={`${
                    isInCart || wasJustAdded
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-red-500 hover:bg-red-600"
                  } text-white px-4 py-2 rounded`}
                >
                  {isInCart || wasJustAdded ? "Go to Cart" : "Add to Cart"}
                </button>
                <button
                  onClick={() => handleRemove(item.menu_id)}
                  className="text-red-500 hover:text-red-700 text-xl"
                >
                  <FontAwesomeIcon icon={faTrashAlt} />
                </button>
              </div>
            </div>
          );
        })
      )}

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={modalOnConfirm}
        title={modalTitle}
        message={modalMessage}
      />
    </div>
  );
};

export default UserFavourites;
