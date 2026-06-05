export interface Watch {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: "Men's Watches" | "Women's Watches" | "Couple Watches" | "Premium Collection";
  isNewArrival: boolean;
  isBestSeller: boolean;
  stock: number;
  movement: string;
  caseSize: string;
  waterResistance: string;
  strapMaterial: string;
  createdAt?: string;
}

export interface CartItem {
  watch: Watch;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
    imageUrl: string;
  }[];
  totalAmount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentMethod: "COD" | "Bank Transfer" | "WhatsApp Checkout";
  paymentNote?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  watchId?: string;
  watchName?: string;
  userName: string;
  rating: number;
  comment: string;
  screenshotUrl: string;
  createdAt: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}
