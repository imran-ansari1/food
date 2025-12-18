import React, { useEffect, useState } from "react";
import axios from "axios"; 
import { CartItem } from "../../utils";
import Breadcrumb from "../shared/BreadCrumb";
import CryptoJS from "crypto-js";
import { useNavigate,useLocation } from "react-router-dom";

const Checkout: React.FC = () => {
  const SECRET_KEY =
    import.meta.env.VITE_SECRET_KEY ;
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState<string>("");
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string>("");
  const [isPromoApplied, setIsPromoApplied] = useState<boolean>(false);
  const [orderNote, setOrderNote] = useState<string>("");
  const [status, setStatus] = useState<"online" | "offline" | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);


  const navigate = useNavigate();
  const location = useLocation();
const state = location.state as {
  directDish?: CartItem;
};

  const userId = localStorage.getItem("userid");
    const api = import.meta.env.VITE_API_BASE_URL; 

  useEffect(() => {
    const fetchCartItemsForCheckout = async () => {
      try {
        setLoading(true);
  
        if (state?.directDish) {
          setCartItems([state.directDish]);
        } else {
          const res = await axios.get(`${api}cart/detailedcart/${userId}`);
          setCartItems(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch cart data for checkout:", err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchCartItemsForCheckout();
  }, []);
  const calculateOriginalTotalPrice = () =>
    cartItems.reduce(
      (acc, item) => acc + Number(item.price ?? 0) * item.quantity,
      0
    );

  const calculateDishLevelDiscount = () =>
    cartItems.reduce(
      (acc, item) =>
        acc +
        (Number(item.price ?? 0) -
          Number(item.discounted_price ?? item.price ?? 0)) *
          item.quantity,
      0
    );

  const calculateSubtotalBeforePromo = () =>
    cartItems.reduce(
      (acc, item) =>
        acc + Number(item.discounted_price ?? item.price ?? 0) * item.quantity,
      0
    );

const handleApplyPromoCode = async () => {
  setPromoMessage("");
  setPromoDiscount(0);
  setIsPromoApplied(false);

  if (!promoCode.trim()) {
    setPromoMessage("Please enter a promo code.");
    return;
  }

  const subtotal = calculateSubtotalBeforePromo();

  try {
    const response = await axios.post(`${api}coupons/validate`, {
      code: promoCode.trim(),
      orderValue: subtotal,
    });

    const data = response.data;

    if (data.valid) {
      setPromoDiscount(data.discountAmount); 
      setPromoMessage(data.message || "Coupon applied successfully!");
      setIsPromoApplied(true);
    } else {
      setPromoMessage(data.message || "Invalid promo code.");
      setPromoDiscount(0);
      setIsPromoApplied(false);
    }
  } catch (error) {
    console.error("Error validating coupon:", error);
    setPromoMessage("Error verifying promo code. Please try again later.");
    setPromoDiscount(0);
    setIsPromoApplied(false);
  }
};



  // const calculatePromoDiscountAmount = () => {
  //   const subtotal = calculateSubtotalBeforePromo();
  //   return subtotal * (Number(promoDiscount ?? 0) / 100);
  // };
  const calculatePromoDiscountAmount = () => {
    return Number(promoDiscount ?? 0);
  };


  const calculatePayableAmount = () => {
    const subtotal = calculateSubtotalBeforePromo();
    if (isPromoApplied && promoDiscount > 0) {
      return subtotal - calculatePromoDiscountAmount();
    }
    return subtotal;
  };

const handlePlaceOrder = async () => {
  try {
    const payload = {
      cartItems: cartItems,
      userId: userId,
      promoCode: promoCode,
      totalOriginalPrice: Number(calculateOriginalTotalPrice().toFixed(2)),
      totalDishDiscount: Number(calculateDishLevelDiscount().toFixed(2)),
      promoDiscountApplied: Number(calculatePromoDiscountAmount().toFixed(2)),
      payableAmount: Number(calculatePayableAmount().toFixed(2)),
      customer_note: orderNote,
      isDirectCheckout: !!state?.directDish,
      
    };
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(payload),SECRET_KEY
    ).toString();
    // const response = await axios.post(`${api}checkout/checkout`, payload);
    const response = await axios.post(`${api}checkout/checkout`, { data: encrypted });

    if (response.data.status === "success") {
      navigate(`/orderplacedsuccessfully/${response.data.order_id}`);
    } else {
      alert("Failed to place order. Try again.");
    }
  } catch (err) {
    console.error("Order placement failed:", err);
    alert("An error occurred while placing the order.");
  }
};

useEffect(() => {
  const fetchStatus = async () => {
    try {
      if (cartItems.length > 0) {
        const res = await axios.get(
          `${api}restaurant/restaurant_status/${cartItems[0].restaurant_id}`
        );
        setStatus(res.data.status);
      }
    } catch (err) {
      console.error("Failed to fetch restaurant status", err);
    }
  };
  fetchStatus();
}, [cartItems]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">
          Loading your cart for checkout...
        </p>
      </div>
    );
  }

  return (
    <>
      <Breadcrumb
        title="Checkout"
        paths={[{ name: "Home", url: "/" }, { name: "Checkout" }]}
      />
      <div className="min-h-screen bg-gray-100 p-4 font-inter">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-xl p-6">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center">
            Checkout
          </h1>

          {cartItems.length === 0 ? (
            <p className="text-center text-gray-600 text-lg py-10">
              Your cart is empty. Please add items to proceed to checkout.
            </p>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-red-600 mb-4 border-b-2 border-red-600 pb-2">
                  Order Summary
                </h2>
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.cart_id}
                      className="flex justify-between items-center bg-gray-50 p-3 rounded-md"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            item.dish_img
                              ? api + item.dish_img
                              : "https://placehold.co/80x80?text=Dish"
                          }
                          alt={item.dish_name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div>
                          <p className="text-lg font-semibold text-gray-800">
                            {item.dish_name}
                          </p>
                          <p className="text-sm text-gray-600">
                            Quantity: {item.quantity}
                          </p>
                          <p className="text-sm text-gray-700 mt-1">
                            {/* Display original price and discounted price clearly per item */}
                            {item.discount && Number(item.discount) > 0 ? (
                              <>
                                <span className="line-through">
                                  ₹{Number(item.price ?? 0).toFixed(2)}
                                </span>{" "}
                                <span className="font-bold text-red-600">
                                  ₹
                                  {Number(
                                    item.discounted_price ?? item.price ?? 0
                                  ).toFixed(2)}
                                </span>{" "}
                                per item
                              </>
                            ) : (
                              <span> 
                                ₹{Number(item.price ?? 0).toFixed(2)} per item
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-gray-800">
                        ₹
                        {(
                          Number(item.discounted_price ?? item.price ?? 0) *
                          item.quantity
                        ).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Promo Code Section */}
              <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200 shadow-sm">
                <h2 className="text-xl font-bold text-blue-800 mb-3">
                  Apply Promo Code
                </h2>
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-grow p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                  />
                  <button
                    onClick={handleApplyPromoCode}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 shadow-md flex-shrink-0"
                  >
                    Verify
                  </button>
                </div>
                {promoMessage && (
                  <p
                    className={`mt-3 text-sm {
                      isPromoApplied ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {promoMessage}
                  </p>
                )}
              </div>

              {/* Price Details */}
              <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-3">
                  Price Details
                </h2>
                <div className="flex justify-between text-lg text-gray-700 mb-2">
                  <span>Total Original Price</span>
                  <span>₹{calculateOriginalTotalPrice().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg text-green-600 mb-2">
                  <span>Discount</span>
                  <span>- ₹{calculateDishLevelDiscount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg text-gray-700 mb-2">
                  <span>Subtotal (after dish discounts)</span>
                  <span>₹{calculateSubtotalBeforePromo().toFixed(2)}</span>
                </div>
                {isPromoApplied &&
                  Number(promoDiscount) > 0 && ( 
                    <div className="flex justify-between text-lg text-green-600 mb-2">
                      <span>
                        Coupon Discount ({Number(promoDiscount ?? 0)})
                      </span>{" "}
                      <span>
                        - ₹{calculatePromoDiscountAmount().toFixed(2)}
                      </span>
                    </div>
                  )}
                <div className="flex justify-between text-2xl font-bold text-red-600 border-t-2 border-gray-200 pt-3 mt-3">
                  <span>Payable Amount</span>
                  <span>₹{calculatePayableAmount().toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-4">
  <label className="block text-lg font-semibold text-gray-800 mb-2">
    Order Note (optional)
  </label>
  <textarea
    rows={3}
    value={orderNote}
    onChange={(e) => setOrderNote(e.target.value)}
    placeholder="Any instructions for your food? E.g., less spicy, no onions, etc."
    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 resize-none text-gray-700"
  ></textarea>
</div>


              {/* Place Order Button */}
              <div className="mt-8 text-center">
                <button
                  onClick={() => {
                    if (status === "offline") {
                      setShowStatusModal(true);
                      return;
                    }
                    handlePlaceOrder();
                  }}
                  className={`w-full font-bold py-4 px-8 rounded-lg text-xl transition duration-300 ease-in-out transform shadow-xl
                    ${
                      status === "online"
                        ? "bg-red-600 hover:bg-red-700 text-white hover:scale-105"
                        : "bg-gray-400 text-gray-200 cursor-not-allowed"
                    }`}
                >
                  {status === "online" ? "Place Order" : "Restaurant Closed"}
                </button>
              </div>
              
              {/* Restaurant Closed Modal */}
              {showStatusModal && (
                <div className="fixed inset-0 z-40 backdrop-blur-sm flex items-start justify-center pt-20">
                  <div className="bg-white border border-gray-300 rounded-lg shadow-xl w-[90%] max-w-md p-5 z-50">
                    <div className="text-center">
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">
                        Restaurant is currently closed
                      </h2>
                      <p className="text-sm text-gray-600 mb-4">
                        You can’t place an order right now. Please come back when the restaurant is open.
                      </p>
                      <button
                        onClick={() => setShowStatusModal(false)}
                        className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-md transition duration-200"
                      >
                        Okay
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};
export default Checkout;
