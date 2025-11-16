// Types matching MySQL database schema structure

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  image: string;
  rating: number;
  delivery_time: string;
  cuisine: string;
}

export interface FoodItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  inStock?: boolean; // optional, from DB
}

export interface CartItem extends FoodItem {
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'delivered';
  created_at: string;
}
