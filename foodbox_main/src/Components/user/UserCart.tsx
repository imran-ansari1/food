import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CartItem } from "../../utils";
import ConfirmationModal from "../modals/ConfirmationModal";
import { FaTrash } from "react-icons/fa";


const UserCart: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalOnConfirm, setModalOnConfirm] = useState<() => Promise<void>>(
    () => Promise.resolve()
  );

  const navigate = useNavigate();
  const api = import.meta.env.VITE_API_BASE_URL;
  const userId = localStorage.getItem("userid");

  useEffect(() => {
    if (!userId) return;

    const fetchCartItems = async () => {
      try {
        const res = await axios.get(`${api}cart/detailedcart/${userId}`);
        setCartItems(res.data);
      } catch (err) {
        console.error("Failed to fetch cart data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
  }, [userId]);

  const handleQuantityChange = async (
    cartId: string | number,
    delta: number
  ) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.cart_id === cartId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );

    const updatedItem = cartItems.find((item) => item.cart_id === cartId);
    if (!updatedItem) return;

    const newQuantity = Math.max(1, updatedItem.quantity + delta);

    try {
      await axios.put(`${api}cart/${cartId}`, { quantity: newQuantity });
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const handleRemoveItem = (cartId: string | number, dishName: string) => {
    setModalTitle("Remove Item");
    setModalMessage(
      `Are you sure you want to remove "${dishName}" from your cart?`
    );

    const confirmRemove = async () => {
      try {
        await axios.delete(`${api}cart/${cartId}`);
        setCartItems((prev) => prev.filter((item) => item.cart_id !== cartId));
      } catch (err) {
        console.error("Error removing item from cart:", err);
        alert("Failed to remove item from cart.");
      } finally {
        setIsModalOpen(false);
      }
    };

    setModalOnConfirm(() => confirmRemove);
    setIsModalOpen(true);
  };

  const handleClearCart = () => {
    if (!userId) return;

    setModalTitle("Clear Cart");
    setModalMessage("Are you sure you want to clear your entire cart?");

    const confirmClearCart = async () => {
      try {
        await axios.delete(`${api}cart/clear-cart/${userId}`);
        setCartItems([]);
      } catch (err) {
        console.error("Failed to clear cart:", err);
        alert("Failed to clear cart. Please try again.");
      } finally {
        setIsModalOpen(false);
      }
    };

    setModalOnConfirm(() => confirmClearCart);
    setIsModalOpen(true);
  };

  const calculateSubtotal = () =>
    cartItems.reduce(
      (acc, item) =>
        acc + Number(item.discounted_price ?? item.price) * item.quantity,
      0
    );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-700">Loading cart...</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-center sm:text-left">
          User's Cart
        </h1>
        {cartItems.length > 0 && (
          <button
            onClick={handleClearCart}
            className="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded text-sm flex items-center gap-2"
          >
            <FaTrash />
            Clear Cart
          </button>

        )}
      </div>

  
    {cartItems.length === 0 ? (
  <div className="text-center mt-10">
    <h2 className="text-xl font-semibold mb-4 text-gray-700">Your cart is empty</h2>
    <div className="flex justify-center gap-4 mt-6">
    <button
        onClick={() => navigate('/favourites')}
        className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg shadow"
      >
        Go to Favourites
       </button>
      <button
        onClick={() => navigate('/restaurants')}
        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg shadow"
      >
       Restaurants
      </button>
      
     </div>
   </div>

 ) : (
        <>
          {cartItems.map((item) => (
            <div
              key={item.cart_id}
              className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg shadow-sm bg-gray-50 mb-4"
            >
              <img
                src={
                  item.dish_img
                    ? `${api}${item.dish_img}`
                    : "https://placehold.co/100x100?text=Dish"
                }
                alt={item.dish_name}
                className="w-24 h-24 object-cover rounded"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/100x100?text=Dish";
                  e.currentTarget.onerror = null;
                }}
              />
              <div className="flex-grow">
                <h2 className="text-xl font-semibold">{item.dish_name}</h2>
                <p className="text-sm text-gray-500">
                  {item.category} • Preparation time:{" "}
                  {item.preparation_time
                    ? `${item.preparation_time} mins`
                    : "N/A"}
                </p>
                <p className="mt-1 text-lg text-red-600 font-bold">
                  ₹{Number(item.discounted_price ?? item.price).toFixed(2)}
                  {item.discount && item.discount > 0 && (
                    <span className="ml-2 text-sm line-through text-gray-500">
                      ₹{Number(item.price).toFixed(2)}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleQuantityChange(item.cart_id, -1)}
                  className="bg-gray-300 px-2 rounded"
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => handleQuantityChange(item.cart_id, 1)}
                  className="bg-gray-300 px-2 rounded"
                >
                  +
                </button>
                <button
                  onClick={() => handleRemoveItem(item.cart_id, item.dish_name)}
                  className="ml-4 text-red-500 hover:text-red-700 text-lg"
                  title="Remove from Cart"
                >
                  <FaTrash />
                </button>

              </div>
            </div>
          ))}

          <div className="text-right mt-6">
            <p className="text-2xl font-bold">
              Subtotal: ₹{calculateSubtotal().toFixed(2)}
            </p>
            <button
              onClick={() => navigate("/checkout")}
              className="mt-4 bg-red-600 hover:bg-red-700 text-white py-2 px-6 rounded shadow"
            >
              Proceed to Checkout
            </button>
          </div>
        </>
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

export default UserCart;
