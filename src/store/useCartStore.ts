import { create } from 'zustand';
import { ProductItem, CartItem, OrderItem } from '../types';

interface CartStoreState {
  items: CartItem[];
  orders: OrderItem[];
  isCartOpen: boolean;

  // Actions
  addToCart: (product: ProductItem) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: (open?: boolean) => void;
  createOrder: (customerName: string, notes?: string) => string;
}

const DEFAULT_ORDERS: OrderItem[] = [
  {
    orderId: 'RSZ-8921',
    date: '10 Oct 2026',
    items: [
      {
        product: {
          id: 'prod-1',
          name: 'Rasfalz Design System Pro (Figma)',
          category: 'Templates',
          price: 249000,
          formattedPrice: 'Rp 249.000',
          rating: 4.9,
          salesCount: 142,
          image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=400&q=80',
          description: 'Production-ready Material You design system with 80+ components.',
          features: ['Framer Motion tokens', 'Tailwind ready', 'Dark/Light themes'],
          inStock: true,
        },
        quantity: 1,
      },
    ],
    total: 'Rp 249.000',
    status: 'Shipped',
    customerName: 'Ahmad Faiz',
    notes: 'Please send download link to email.',
  },
];

export const useCartStore = create<CartStoreState>((set, get) => ({
  items: [],
  orders: DEFAULT_ORDERS,
  isCartOpen: false,

  addToCart: (product) => {
    const { items } = get();
    const existing = items.find((item) => item.product.id === product.id);
    if (existing) {
      set({
        items: items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
        isCartOpen: true,
      });
    } else {
      set({
        items: [...items, { product, quantity: 1 }],
        isCartOpen: true,
      });
    }
  },

  removeFromCart: (productId) => {
    set({
      items: get().items.filter((item) => item.product.id !== productId),
    });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set({
      items: get().items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    });
  },

  clearCart: () => set({ items: [] }),

  toggleCart: (open) =>
    set((state) => ({ isCartOpen: open !== undefined ? open : !state.isCartOpen })),

  createOrder: (customerName, notes) => {
    const { items, orders } = get();
    const orderId = `RSZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalPrice = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const formattedTotal = `Rp ${totalPrice.toLocaleString('id-ID')}`;

    const newOrder: OrderItem = {
      orderId,
      date: 'Today',
      items: [...items],
      total: formattedTotal,
      status: 'Placed',
      customerName,
      notes,
    };

    set({
      orders: [newOrder, ...orders],
      items: [],
      isCartOpen: false,
    });

    return orderId;
  },
}));
