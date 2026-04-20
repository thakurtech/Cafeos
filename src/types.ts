export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
  recipe?: {
    ingredientId: string;
    quantity: number;
    unit: string;
  }[];
}

export interface Order {
  id: string;
  tableNumber?: string;
  items: {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    notes?: string;
  }[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  orderType: OrderType;
  customerPhone?: string;
  createdAt: any;
  updatedAt: any;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  unit: string;
  minThreshold: number;
  costPerUnit: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'admin' | 'cashier' | 'barista' | 'server';
  phone: string;
  pin: string; // For POS login
  isClockedIn: boolean;
}

export interface CafeConfig {
  name: string;
  upiId: string;
  gstNumber?: string;
  address: string;
  currency: string;
  tablesCount: number;
}
