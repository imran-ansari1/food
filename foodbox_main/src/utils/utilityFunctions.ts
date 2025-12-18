import axios from "axios";
import { AddToCartParams } from ".";

export const addToCart = async ({ userid, menu_id, quantity = 1, forceClear }: AddToCartParams) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}cart/addtocart`,
      { userid, menu_id, quantity, forceClear }
    );
    return response.data; 
  } catch (error) {
    console.error("Error adding to cart:", error);
    throw error;
  }
};