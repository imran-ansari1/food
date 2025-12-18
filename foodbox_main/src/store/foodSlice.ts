// src/store/foodSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type {
  CartItem,
  MenuItem,
  RestaurantItems,
  OrderDetailsData,
  Coupon,
  FaqItem,
} from "../utils";

export interface FoodState {
  cart: CartItem[];
  total: number;
  restaurants: RestaurantItems[];
  currentRestaurant: RestaurantItems | null;
  menu: MenuItem[];
  coupons: Coupon[];
  faqs: FaqItem[];
  lastOrderDetails: OrderDetailsData | null;
  loading: boolean;
  error: string | null;
}

const initialState: FoodState = {
  cart: [],
  total: 0,
  restaurants: [],
  currentRestaurant: null,
  menu: [],
  coupons: [],
  faqs: [],
  lastOrderDetails: null,
  loading: false,
  error: null,
};

const foodSlice = createSlice({
  name: "food",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const item = action.payload;
      const existing = state.cart.find((i) => i.menu_id === item.menu_id);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        state.cart.push(item);
      }
      state.total = state.cart.reduce(
        (sum, i) => sum + Number(i.discounted_price ?? i.price) * i.quantity,
        0
      );
    },
    removeFromCart(state, action: PayloadAction<{ cart_id: CartItem["cart_id"] }>) {
      state.cart = state.cart.filter((i) => i.cart_id !== action.payload.cart_id);
      state.total = state.cart.reduce(
        (sum, i) => sum + Number(i.discounted_price ?? i.price) * i.quantity,
        0
      );
    },
    clearCart(state) {
      state.cart = [];
      state.total = 0;
    },
    setRestaurants(state, action: PayloadAction<RestaurantItems[]>) {
      state.restaurants = action.payload;
    },
    setCurrentRestaurant(state, action: PayloadAction<RestaurantItems>) {
      state.currentRestaurant = action.payload;
    },
    setMenu(state, action: PayloadAction<MenuItem[]>) {
      state.menu = action.payload;
    },
    setCoupons(state, action: PayloadAction<Coupon[]>) {
      state.coupons = action.payload;
    },
    setFaqs(state, action: PayloadAction<FaqItem[]>) {
      state.faqs = action.payload;
    },
    setLastOrderDetails(state, action: PayloadAction<OrderDetailsData>) {
      state.lastOrderDetails = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  clearCart,
  setRestaurants,
  setCurrentRestaurant,
  setMenu,
  setCoupons,
  setFaqs,
  setLastOrderDetails,
  setLoading,
  setError,
} = foodSlice.actions;

export default foodSlice.reducer;
