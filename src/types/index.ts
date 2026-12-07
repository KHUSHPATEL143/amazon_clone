import type { OrderStatus, UserRole } from "@/lib/order-status";

export interface ProductDTO {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt?: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface StatusHistoryDTO {
  status: OrderStatus;
  changedBy: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user: string | { _id: string; name: string; email: string };
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryDTO[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}
