import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '../data/products';
import type { Review } from '../types/reviews';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
}

export type OrderStatus = 'Order Placed' | 'Processing' | 'Shipped' | 'Delivered';

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    country: string;
    zip: string;
  };
  status: OrderStatus;
  placedAt: string;
  estimatedDelivery: string;
  paymentLast4?: string;
}

export interface TicketBooking {
  id: string;
  matchId: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
  bookedAt: string;
}

export const PROMO_CODES: Record<string, number> = {
  YALLA2030: 0.15,
  MOROCCO: 0.1,
};

const KEYS = {
  cart: 'yalla30_cart',
  wishlist: 'yalla30_wishlist',
  orders: 'yalla30_orders',
  reviews: 'yalla30_reviews',
  tickets: 'yalla30_tickets',
  promo: 'yalla30_promo',
};

interface StoreContextValue {
  hydrated: boolean;
  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size?: string, quantity?: number) => void;
  removeFromCart: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  promoCode: string;
  discount: number;
  discountedTotal: number;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  // Wishlist
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  isWishlisted: (id: string) => boolean;
  wishlistCount: number;
  // Orders
  orders: Order[];
  placeOrder: (
    items: CartItem[],
    total: number,
    subtotal: number,
    discount: number,
    promoCode: string | undefined,
    address: Order['shippingAddress'],
    paymentLast4?: string
  ) => Order;
  getOrder: (id: string) => Order | undefined;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  // Reviews
  getReviews: (productId: string) => Review[];
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  hasReviewed: (productId: string) => boolean;
  // Tickets
  tickets: TicketBooking[];
  bookTicket: (input: Omit<TicketBooking, 'id' | 'bookedAt'>) => TicketBooking;
  cancelTicket: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function parseStored<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tickets, setTickets] = useState<TicketBooking[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  // Load everything once from device storage.
  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet(Object.values(KEYS))
      .then((entries) => {
        if (!mounted) return;
        const map = Object.fromEntries(entries);
        setCart(parseStored(map[KEYS.cart], [] as CartItem[]));
        setWishlist(parseStored(map[KEYS.wishlist], [] as Product[]));
        setOrders(parseStored(map[KEYS.orders], [] as Order[]));
        setReviews(parseStored(map[KEYS.reviews], [] as Review[]));
        setTickets(parseStored(map[KEYS.tickets], [] as TicketBooking[]));
        const savedPromo = parseStored(map[KEYS.promo], { code: '', discount: 0 });
        if (savedPromo?.code && PROMO_CODES[savedPromo.code]) {
          setPromoCode(savedPromo.code);
          setDiscount(PROMO_CODES[savedPromo.code]);
        }
        setHydrated(true);
      })
      .catch(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist after hydration so initial empty state never wipes saved data.
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.cart, JSON.stringify(cart)).catch(() => {});
  }, [cart, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.wishlist, JSON.stringify(wishlist)).catch(() => {});
  }, [wishlist, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.orders, JSON.stringify(orders)).catch(() => {});
  }, [orders, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.reviews, JSON.stringify(reviews)).catch(() => {});
  }, [reviews, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.tickets, JSON.stringify(tickets)).catch(() => {});
  }, [tickets, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEYS.promo, JSON.stringify({ code: promoCode, discount })).catch(() => {});
  }, [promoCode, discount, hydrated]);

  // ---- Cart -------------------------------------------------------------
  const getItemKey = (id: string, size?: string) => (size ? `${id}__${size}` : id);

  const addToCart = useCallback((product: Product, size?: string, quantity = 1) => {
    setCart((prev) => {
      const key = getItemKey(product.id, size);
      const existing = prev.find((item) => getItemKey(item.id, item.size) === key);
      if (existing) {
        return prev.map((item) =>
          getItemKey(item.id, item.size) === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          quantity,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId: string, size?: string) => {
    const key = getItemKey(productId, size);
    setCart((prev) => prev.filter((item) => getItemKey(item.id, item.size) !== key));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size?: string) => {
      if (quantity <= 0) {
        removeFromCart(productId, size);
        return;
      }
      const key = getItemKey(productId, size);
      setCart((prev) =>
        prev.map((item) =>
          getItemKey(item.id, item.size) === key ? { ...item, quantity } : item
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const applyPromo = useCallback((code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    const rate = PROMO_CODES[normalized];
    if (!rate) return false;
    setPromoCode(normalized);
    setDiscount(rate);
    return true;
  }, []);

  const removePromo = useCallback(() => {
    setPromoCode('');
    setDiscount(0);
  }, []);

  const totalItems = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const totalPrice = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart]
  );
  const discountedTotal = totalPrice * (1 - discount);

  // ---- Wishlist ---------------------------------------------------------
  const toggleWishlist = useCallback((product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists ? prev.filter((p) => p.id !== product.id) : [...prev, product];
    });
  }, []);
  const isWishlisted = useCallback(
    (id: string) => wishlist.some((p) => p.id === id),
    [wishlist]
  );

  // ---- Orders -----------------------------------------------------------
  const placeOrder = useCallback<StoreContextValue['placeOrder']>(
    (items, total, subtotal, discountValue, promo, address, paymentLast4) => {
      const now = new Date();
      const delivery = new Date(now);
      delivery.setDate(delivery.getDate() + 7);
      const newOrder: Order = {
        id: `YL${Date.now().toString().slice(-8)}`,
        items,
        total,
        subtotal,
        discount: discountValue,
        promoCode: promo || undefined,
        shippingAddress: address,
        status: 'Order Placed',
        placedAt: now.toISOString(),
        estimatedDelivery: delivery.toISOString(),
        paymentLast4,
      };
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    },
    []
  );
  const getOrder = useCallback((id: string) => orders.find((o) => o.id === id), [orders]);
  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  // ---- Reviews ----------------------------------------------------------
  const getReviews = useCallback(
    (productId: string) => reviews.filter((r) => r.productId === productId),
    [reviews]
  );
  const addReview = useCallback((review: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...review,
      id: `review-${Date.now()}`,
      date: new Date().toISOString(),
    };
    setReviews((prev) => [newReview, ...prev]);
  }, []);
  const hasReviewed = useCallback(
    (productId: string) => reviews.some((r) => r.productId === productId),
    [reviews]
  );

  // ---- Tickets ----------------------------------------------------------
  const bookTicket = useCallback<StoreContextValue['bookTicket']>((input) => {
    const booking: TicketBooking = {
      ...input,
      id: `TK${Date.now().toString().slice(-7)}`,
      bookedAt: new Date().toISOString(),
    };
    setTickets((prev) => [booking, ...prev]);
    return booking;
  }, []);
  const cancelTicket = useCallback((id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      promoCode,
      discount,
      discountedTotal,
      applyPromo,
      removePromo,
      wishlist,
      toggleWishlist,
      isWishlisted,
      wishlistCount: wishlist.length,
      orders,
      placeOrder,
      getOrder,
      updateOrderStatus,
      getReviews,
      addReview,
      hasReviewed,
      tickets,
      bookTicket,
      cancelTicket,
    }),
    [
      hydrated,
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      promoCode,
      discount,
      discountedTotal,
      applyPromo,
      removePromo,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      placeOrder,
      getOrder,
      updateOrderStatus,
      getReviews,
      addReview,
      hasReviewed,
      tickets,
      bookTicket,
      cancelTicket,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
