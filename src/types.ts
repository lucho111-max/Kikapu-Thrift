export type Category =
  | 'All'
  | 'Jackets'
  | 'Shirts & Knits'
  | 'Trousers'
  | 'Dresses'
  | 'Kicks & Bags';

export type ClothingSize = 'S' | 'M' | 'L' | 'XL' | 'Free' | 'EU 41' | 'EU 42';

export type ActiveTab = 'shop' | 'saved' | 'sell' | 'bag';

export type DeliveryMethod = 'pickup_mtaani' | 'nairobi_rider' | 'stall_pickup';

export type PaymentMethod = 'mpesa' | 'cod';

export interface ClothingItem {
  id: string;
  title: string;
  category: Exclude<Category, 'All'>;
  size: ClothingSize;
  priceKsh: number;
  condition: string;
  origin: string;
  measurements: string;
  description: string;
  image: string;
  isNewDrop?: boolean;
  sold?: boolean;
  sellerId?: string;
  buyerId?: string;
  status?: 'available' | 'sold';
}

export interface OrderConfirmation {
  orderNumber: string;
  items: ClothingItem[];
  subtotalKsh: number;
  deliveryFeeKsh: number;
  totalKsh: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  customerName: string;
  phone: string;
  location: string;
  createdAt: string;
}

export interface StoredOrder {
  id: string;
  orderNumber: string;
  buyerId: string;
  itemIds: string[];
  itemsSummary: string;
  subtotalKsh: number;
  deliveryFeeKsh: number;
  totalKsh: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  customerName: string;
  phone: string;
  location: string;
  status: 'confirmed';
  createdAtLabel: string;
}
