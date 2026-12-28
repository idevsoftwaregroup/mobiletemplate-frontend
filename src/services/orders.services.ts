const API_URL = import.meta.env.VITE_API_URL;

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "NEEDS_CORRECTION";

export interface OrderUser {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface OrderProduct {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: string | number;
  imageUrl: string | null;
  category: string | null;
  stock: number;
  status: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string | number;
  product: OrderProduct;
}

export interface OrderPayment {
  id: string;
  orderId: string;
  amount: string | number;
  createdAt: string;
  updatedAt: string;
  adminNote: string | null;
  paymentMethod: string;
  receiptImage: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  trackingCode: string | null;
  status: PaymentStatus;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: string | number;
  createdAt: string;
  updatedAt: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  customerFirstName: string | null;
  customerLastName: string | null;
  customerPhone: string | null;
  shippingAddress: string | null;
  postalCode: string | null;
  customerNote: string | null;
  items: OrderItem[];
  user?: OrderUser;
  payments: OrderPayment[];
}

function getToken(): string | null {
  return localStorage.getItem("accessToken");
}

function getAuthHeaders(): HeadersInit {
  const token = getToken();

  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getOrders(): Promise<Order[]> {
  const response = await fetch(`${API_URL}/orders`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch orders.");
  }

  const orders: Order[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.orders)
      ? data.orders
      : [];

  // The backend scopes normal users to their own orders and allows admins
  // to read all orders. Do not rely on client-side filtering for security.
  return orders;
}

export async function getOrderById(id: string): Promise<Order> {
  const response = await fetch(
    `${API_URL}/orders/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch order.");
  }

  return data as Order;
}
