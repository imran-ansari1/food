export interface MenuItem {
  menu_id: string;
  restaurant_id: string;
  dish_name: string;
  description: string;
  price: number | string;
  category: string;
  is_veg: number;
  is_active: number;
  dish_img?: string;
  discount?: number | string | null;
  discounted_price?: number | string | null;
  preparation_time?: number | string | null;
}

export interface AllMenuItem {
  menu_id: string;
  restaurant_id: string;
  dish_name: string;
  description: string;
  price: number | string;
  category: string;
  is_veg: number;
  is_active?: number;
  restaurant_name: string;
  cuisine_type: string;
  restaurant_type: string;
  logo: string;
  dish_img?: string;
  discount?: number | string | null;
  discounted_price?: number | string | null;
  preparation_time?: number | string | null;
}

export interface cityItem {
  city_id: string;
  cityname: string;
  statename: string;
  country: string;
  pincode: string;
  isactive:number
}

export interface venueAddressItem {
  address_id: string;
  full_address: string;
  city_id: string;
  is_default: number;
  venue_id: string;
  venue_name: string;
  type: string;
}
export interface venueCityItem {
  full_address: string;
  cityname: string;
  is_default: number;
  venue_id: string;
  venue_name: string;
  type: string;
  city_id: string;
  isactive: number;
}
export interface venueItem {
  venue_id: string;
  userid: string;
  
}

export interface venueItemDetails {
  venue_id: string;
  userid: string;
  venue_name: string;
  venue_description: string;
  full_address: string;
  cityname: string;
  statename: string;
  country: string;
  pincode: string;
  venue_users_id: number;
}
export interface venueUsersItemDetails {
  venue_users_id: number;
  venue_id: string;
  userid: string;
  venue_description: string;
  is_default: number;
}
export interface categoryItem {
  category_id: number;
  category_name: string;
  isactive: boolean;
  created_on: string;
  updated_on: string;
}
export interface testimonialItem{
  testimonial_Id?: number;
  author_name: string;
  author_designation: string;
  testimonial_text: string;
  rating: number;
  author_image?: string;  
  is_active: boolean;
}
export interface UserItem {
  userid: number;
  username: string;
  name: string;
  email: string;
  mobile: string;
  restaurant_id?: string;
  usertype: 'admin' | 'restaurant' | 'user';
  isactive: number; // 0: deleted, 1: active, 2: deactivated, 4: pending
  created_on: string;
  profile_url?: string,
  password?: string;
}
export interface RestaurantItems {
  restaurant_id: string;
  restaurant_name: string;
  description: string;
  logo: string;
  cuisine_type: string;
  cityname: string;
  statename: string;
  contact_number?: string;
  website?: string;
  opening_time?: string;
  closing_time?: string;
  venue_name?: string;
  Opening_days?: string;
  full_address?: string;
  restaurant_type: 'veg' | 'non-veg' | 'both';
  average_rating?: number;
  total_ratings?: number;
}

export interface DishItem {
  menu_id: string;
  dish_name: string;
  description: string;
  price: number;
  category: string;
  discount?: number | null;
  discounted_price?: number | string| null;
  preparation_time?: string | null;
  dish_img?: string;
  num_of_order?: number;
  is_veg?: number;
  isSaved?: boolean;
  restaurant_id:string
}

 export interface DishCartItems extends DishItem {
isSaved: boolean;
isInCart: boolean;
}

export interface AddToCartParams {
  userid: string;
  menu_id: string;
  quantity?: number;
  forceClear?: boolean;
}

export interface CartItem {
  cart_id: number | string;
  quantity: number;
  dish_name: string;
  dish_img: string | null;
  price: number;
  discount: number | null;
  discounted_price: number | null;
  description: string;
  category: string;
  preparation_time: string | null;
  is_veg: number;
  restaurant_id: string;
  menu_id:string
}

export interface FaqItem {
  faq_id: number;
  question: string;
  answer: string;
  type: string;
}
export interface Coupon {
  coupon_id: number;
  code: string;
  description?: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: number;
  max_discount?: number;
  min_order_value: number;
  end_date?: string | null;
  banner_image: string;
  is_active: number;
  created_at: string;
  start_date?: string;
}

export interface Item {
  srno: number;
  order_id: string;
  restaurant_id: string;
  menu_id: string;
  price: string;
  discounted_price: string;
  quantity: number;
  discount_percentage: string;
  dish_name: string;
  description: string;
  menu_price: string;
  discount: string;
  category: string;
  dish_img?: string;
}

export interface OrderDetailsData {
  srno: number;
  order_id: string;
  order_date: string;
  order_time: string;
  order_status: string;
  userid: string;
  totalOriginalPrice: number;
  totalDishDiscount: number;
  promoCode?: string;
  coupondiscount: number;
  additionaldiscount: number;
  payableAmount: number;
  payment_cash: string;
  payment_online: string;
  paymentstatus: string;
  billstatus: number;
  costamount: number;
  customer_note?: string | null;
  admin_note?: string | null;
  delivery_partner_note?: string | null;
  delivery_partner?: string | null;
  delivery_status: string;
  mobile: string;
  name: string;
  email: string;
  items: Item[];
}

export interface OrderItem {
  dish_name: string;
  quantity: number;
  price: number;
  discounted_price?: number;
}

export interface  Order {
  order_id: string;
  user_id: string;
  total_original_price: number;
  total_dish_discount: number;
  promo_code_applied?: string;
  promo_discount_amount: number;
  payable_amount: number;
  status: "Pending" | "Confirmed" | "Delivered" | "Cancelled";
  order_date: string; 
  
  items: OrderItem[];
}

export interface teamItem {
  id: number;
  name: string;
  designation: string;
  department: string;
  image: string;
  description: string;
  sequence: number;
  linkedin?: string;
  portfolio?: string;
  twitter?: string;
}

export interface restaurantItem {
  restaurant_id: number;
  restaurant_name: string;
  address_id: number;
  contact_number: string;
  email: string;
  cuisine_type: string;
  opening_days: string;
  opening_time: string;
  closing_time: string;
  website?: string;
  restaurant_type: string;
  description: string;
  logo: string;
  isactive:number
}
