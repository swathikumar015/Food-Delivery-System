export const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.0:4000/api';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = 'Request failed';
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function fetchRestaurants() {
  const res = await fetch(`${API_BASE}/restaurants`);
  return handle(res);
}

export async function fetchRestaurant(id: string) {
  const res = await fetch(`${API_BASE}/restaurants/${id}`);
  return handle(res);
}

export async function fetchFoodsByRestaurant(id: string) {
  const res = await fetch(`${API_BASE}/restaurants/${id}/foods`);
  return handle(res);
}

export async function apiLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function apiSignup(
  name: string,
  email: string,
  password: string,
  address?: { landmark?: string; floor_no?: string; area?: string; street?: string }
) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, ...(address || {}) }),
  });
  return handle(res);
}

export async function apiPlaceOrder(params: {
  customer_id: string | number;
  restaurant_id: string | number;
  landmark?: string;
  floor_no?: string;
  area?: string;
  street?: string;
  food_ids: Array<string | number>;
}) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handle(res);
}

export async function apiMakePayment(params: {
  order_id: number;
  customer_id: number;
  type: string;
}) {
  const res = await fetch(`${API_BASE}/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handle(res);
}

// -------- Admin APIs --------
export async function apiAdminLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function apiAdminAddFood(restaurantId: string | number, body: {
  name: string; category?: string; isNonVeg?: boolean; ingredients?: string; price: number;
}) {
  const res = await fetch(`${API_BASE}/admin/restaurants/${restaurantId}/foods`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return handle(res);
}

export async function apiAdminDeleteFood(foodId: string | number) {
  const res = await fetch(`${API_BASE}/admin/foods/${foodId}`, { method: 'DELETE' });
  return handle(res);
}

export async function apiAdminUpdateFood(foodId: string | number, body: { price?: number; inStock?: boolean }) {
  const res = await fetch(`${API_BASE}/admin/foods/${foodId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return handle(res);
}
