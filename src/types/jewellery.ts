import type {Timestamp} from 'firebase/firestore';

export type CollectionSlug = 'gold' | 'bridal' | 'diamond';
export type ProductCategory =
  | 'rings'
  | 'necklaces'
  | 'bracelets'
  | 'bangles'
  | 'earrings'
  | 'bridal-sets';
export type GoldPurity = '24K' | '22K' | '21K' | '18K' | 'Diamond-18K';
export type MakingChargeType = 'per_gram' | 'fixed';
export type AvailabilityStatus = 'in_stock' | 'made_to_order' | 'out_of_stock';
export type PaymentMethod =
  | 'cod'
  | 'bank_transfer'
  | 'jazzcash'
  | 'easypaisa'
  | 'card'
  | 'custom';

export type CustomPaymentType = 'wallet' | 'bank' | 'cash' | 'other';
export type SavedPaymentMethodType = 'cod' | 'bank_transfer' | 'jazzcash' | 'easypaisa' | 'custom';

export interface CustomPaymentMethod {
  id: string;
  name: string;
  methodType: CustomPaymentType;
  accountDetails: string;
  instructions: string;
  requiresReference: boolean;
  active: boolean;
  updatedAt?: Timestamp;
}

export interface CustomerSavedPayment {
  id: string;
  label: string;
  methodType: SavedPaymentMethodType;
  accountHint: string;
  isDefault: boolean;
  updatedAt?: Timestamp;
}
export type PaymentStatus = 'pending' | 'verified' | 'failed' | 'refunded';
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'crafting'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface StoreSettings {
  rate24k: number;
  rate22k: number;
  rate21k: number;
  rate18k: number;
  currency: string;
  rateSourceNote: string;
  defaultMakingPerGram: number;
  shippingThreshold: number;
  standardShippingFee: number;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  bankAccountDetails: string;
  jazzCashEnabled: boolean;
  jazzCashAccount: string;
  easypaisaEnabled: boolean;
  easypaisaAccount: string;
  cardGatewayEnabled: boolean;
  heroWordmark: string;
  heroTagline: string;
  heroSubtitle: string;
  heroImage: string;
  featureQuote: string;
  featureCraftImage: string;
  featureLifestyleImage: string;
  updatedAt?: Timestamp;
}

export interface CollectionItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  startingPriceLabel: string;
  imageUrl: string;
  displayOrder: number;
  isFeatured: boolean;
  updatedAt?: Timestamp;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  collectionSlug: CollectionSlug;
  category: ProductCategory;
  description: string;
  purity: GoldPurity;
  weightGrams: number;
  makingChargeType: MakingChargeType;
  makingChargeValue: number;
  stoneCharge: number;
  priceOnRequest: boolean;
  fixedPriceOverride: number;
  stockCount: number;
  availability: AvailabilityStatus;
  images: string[];
  craftsmanship: string;
  finish: string;
  hallmark: string;
  isFeatured: boolean;
  reviews?: ProductReview[];
  ratingAverage?: number;
  ratingCount?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  active: boolean;
  updatedAt?: Timestamp;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  updatedAt?: Timestamp;
}

export interface UserPublic {
  uid: string;
  displayName: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface OrderItem {
  id?: string;
  orderId: string;
  userId: string;
  productId: string;
  sku: string;
  name: string;
  purity: string;
  weightGrams: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  paymentSignature: string;
  orderStatus: OrderStatus;
  couponCode: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  itemCount: number;
  itemsSummary: string;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
