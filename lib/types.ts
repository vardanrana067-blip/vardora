export type AgeGroup = '0-2 Years' | '3-5 Years' | '6-8 Years' | '9+ Years';

export type OrderStatus =
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'card' | 'paypal' | 'cod';

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string;
  tagline: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  name: string;
  shortSubtitle: string;
  description: string;
  category: string;
  brand: string;
  ageGroup: AgeGroup;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sku: string;
  image: string;
  gallery?: string[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isOnSale?: boolean;
  material?: string;
  dimensions?: string;
  weight?: string;
  safetyCert?: string;
  highlights?: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  passwordHash: string;
  salt: string;
  createdAt: string;
  phone?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  shippingAddress: Omit<Address, 'id' | 'userId' | 'isDefault'>;
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending on Delivery';
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone?: 'gold' | 'success' | 'error';
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
