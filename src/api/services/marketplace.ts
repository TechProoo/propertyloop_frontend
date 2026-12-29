import api from "../client";
import type { StoreProduct, Storefront, StoreTeaser } from "../../data/storefronts";

/* ─── Shapes returned by the backend marketplace API ────────────────────── */

export type ProductWithStore = StoreProduct & {
  storeSlug: string;
  storeName: string;
  storeAccent: string;
};

export interface ListProductsParams {
  search?: string;
  category?: string;
  storeSlug?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "top_rated" | "popular";
  page?: number;
  limit?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ProductDetail extends ProductWithStore {
  store: {
    ownerUserId?: string;
    slug: string;
    name: string;
    logo: string;
    accent: string;
    category: string;
    verified: boolean;
    ordersFulfilled: number;
    policies: Storefront["policies"];
    promo?: Storefront["promo"];
    deliveryFeeNaira?: number;
    freeDeliveryFrom?: number | null;
  };
  related: ProductWithStore[];
}

export interface CreateOrderPayload {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  address: string;
  city: string;
  state: string;
  notes?: string;
  discountCode?: string;
  /** The total on screen. The server refuses to charge anything else. */
  expectedTotal?: number;
  returnUrl?: string;
  items: {
    productId: string;
    quantity: number;
    options?: Record<string, string>;
    /** From the agent link that led to this store. */
    referralCode?: string;
  }[];
}

/** What a cart costs, worked out by the server. */
export interface CartQuote {
  subtotal: number;
  discountNaira: number;
  deliveryFee: number;
  platformFee: number;
  total: number;
  stores: {
    storeSlug: string;
    storeName: string;
    subtotal: number;
    discountNaira: number;
    deliveryFee: number;
    freeDeliveryFrom: number | null;
  }[];
}

export interface InitOrderResult {
  orderNumber: string;
  reference: string;
  paymentUrl: string;
  total: number;
}

export interface MarketplaceOrder {
  id: string;
  orderNumber: string;
  reference: string;
  status:
    | "PENDING"
    | "PAID"
    | "FULFILLED"
    | "CANCELLED"
    | "DISPUTED"
    | "REFUNDED";
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  address: string;
  city: string;
  state: string;
  notes?: string;
  subtotal: number;
  discountNaira?: number;
  discountCode?: string;
  deliveryFee: number;
  platformFee: number;
  total: number;
  /** On the seller's own list: their money, delivery, and whether it is done. */
  yourShareNaira?: number;
  yourDeliveryNaira?: number;
  delivered?: boolean;
  /** Money already returned to the buyer. Less than the total on a part refund. */
  refundedNaira?: number;
  paidAt?: string;
  placedAt: string;
  items: {
    productId: string;
    storeId: string;
    storeName: string;
    name: string;
    image: string;
    unitPrice: number;
    quantity: number;
    options?: Record<string, string>;
    lineTotal: number;
    deliveredAt?: string;
    /** The stars this buyer already gave it. */
    yourRating?: number;
    /** On the seller's own order list: the agent who sent this buyer. */
    recommendedBy?: string;
  }[];
}

/** Paid sales an agent's links have brought to one store. */
export interface ReferredStore {
  storeSlug: string;
  storeName: string;
  orders: number;
  salesNaira: number;
}

const marketplaceService = {
  // ─── Public catalogue ─────────────────────────────────────────────────
  async listStores(): Promise<StoreTeaser[]> {
    const { data } = await api.get<StoreTeaser[]>("/marketplace/stores");
    return data;
  },

  async getStore(slug: string): Promise<Storefront> {
    const { data } = await api.get<Storefront>(`/marketplace/stores/${slug}`);
    return data;
  },

  async listProducts(
    params?: ListProductsParams,
  ): Promise<Paginated<ProductWithStore>> {
    const { data } = await api.get<Paginated<ProductWithStore>>(
      "/marketplace/products",
      { params },
    );
    return data;
  },

  async getProduct(id: string): Promise<ProductDetail> {
    const { data } = await api.get<ProductDetail>(
      `/marketplace/products/${id}`,
    );
    return data;
  },

  // ─── Checkout ─────────────────────────────────────────────────────────
  async createOrder(payload: CreateOrderPayload): Promise<InitOrderResult> {
    const { data } = await api.post<InitOrderResult>(
      "/marketplace/orders",
      payload,
    );
    return data;
  },

  async quote(
    items: { productId: string; quantity: number }[],
    discountCode?: string,
  ): Promise<CartQuote> {
    const { data } = await api.post<CartQuote>("/marketplace/orders/quote", {
      items,
      discountCode,
    });
    return data;
  },

  async review(
    orderNumber: string,
    payload: { productId: string; rating: number; comment?: string },
  ): Promise<void> {
    await api.post(`/marketplace/orders/${orderNumber}/reviews`, payload);
  },

  async verifyOrder(reference: string): Promise<MarketplaceOrder> {
    const { data } = await api.get<MarketplaceOrder>(
      `/marketplace/orders/verify/${reference}`,
    );
    return data;
  },

  async myOrders(): Promise<Paginated<MarketplaceOrder>> {
    const { data } = await api.get<Paginated<MarketplaceOrder>>(
      "/marketplace/orders/mine",
    );
    return data;
  },

  async referredSales(): Promise<ReferredStore[]> {
    const { data } = await api.get<ReferredStore[]>("/marketplace/orders/referred");
    return data;
  },

  // Buyer opens a dispute on a paid order. Keyed by order number, so a guest
  // who kept their confirmation can dispute too.
  async raiseDispute(
    orderNumber: string,
    payload: { reason: string; details: string },
  ): Promise<{ id: string; status: string }> {
    const { data } = await api.post<{ id: string; status: string }>(
      `/marketplace/orders/${orderNumber}/dispute`,
      payload,
    );
    return data;
  },

  // ─── Vendor management ────────────────────────────────────────────────
  async getMyStore(): Promise<Storefront | null> {
    const { data } = await api.get<Storefront | null>(
      "/marketplace/vendor/store",
    );
    return data;
  },

  async upsertMyStore(payload: UpsertStorePayload): Promise<Storefront> {
    const { data } = await api.post<Storefront>(
      "/marketplace/vendor/store",
      payload,
    );
    return data;
  },

  async myProducts(): Promise<ProductWithStore[]> {
    const { data } = await api.get<ProductWithStore[]>(
      "/marketplace/vendor/products",
    );
    return data;
  },

  async createProduct(payload: UpsertProductPayload): Promise<ProductWithStore> {
    const { data } = await api.post<ProductWithStore>(
      "/marketplace/vendor/products",
      payload,
    );
    return data;
  },

  async updateProduct(
    id: string,
    payload: Partial<UpsertProductPayload>,
  ): Promise<ProductWithStore> {
    const { data } = await api.patch<ProductWithStore>(
      `/marketplace/vendor/products/${id}`,
      payload,
    );
    return data;
  },

  async deleteProduct(id: string): Promise<{ success: boolean }> {
    const { data } = await api.delete<{ success: boolean }>(
      `/marketplace/vendor/products/${id}`,
    );
    return data;
  },

  async vendorOrders(): Promise<Paginated<MarketplaceOrder>> {
    const { data } = await api.get<Paginated<MarketplaceOrder>>(
      "/marketplace/vendor/orders",
    );
    return data;
  },

  async markDelivered(orderId: string): Promise<void> {
    await api.post(`/marketplace/vendor/orders/${orderId}/delivered`);
  },

  async vendorEarnings(): Promise<VendorEarningsSummary> {
    const { data } = await api.get<VendorEarningsSummary>(
      "/marketplace/vendor/earnings",
    );
    return data;
  },
};

export interface UpsertStorePayload {
  name: string;
  tagline: string;
  bio: string;
  logo: string;
  banner: string;
  accent?: string;
  category: string;
  location: string;
  phone: string;
  email: string;
  established?: string;
  responseTime?: string;
  deliveryAreas?: string[];
  deliveryFeeNaira?: number;
  freeDeliveryFrom?: number | null;
  policies?: unknown;
  /** null removes the promotion. */
  promo?: Storefront["promo"] | null;
  collections?: unknown;
}

export interface UpsertProductPayload {
  name: string;
  description: string;
  priceNaira: number;
  /** On an update, null clears the value. */
  compareAtNaira?: number | null;
  category: string;
  coverImage: string;
  gallery?: string[];
  specs?: unknown;
  options?: unknown;
  tag?: string | null;
  bulkEligible?: boolean;
  inStock?: boolean;
  stockQty?: number | null;
  active?: boolean;
}

export interface VendorEarningsSummary {
  orders: number;
  lineItems: number;
  grossNaira: number;
  commissionNaira: number;
  /** Delivery fees passed on to the vendor, already in netNaira. */
  deliveryNaira?: number;
  netNaira: number;
}

export default marketplaceService;
