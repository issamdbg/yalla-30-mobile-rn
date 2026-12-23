export type TicketCategoryId = 'cat3' | 'cat2' | 'cat1' | 'vip';

export interface TicketCategory {
  id: TicketCategoryId;
  price: number;
  key: string;
  accent: string;
}

export const TICKET_CATEGORIES: TicketCategory[] = [
  { id: 'cat3', price: 60, key: 'matches.ticketCat3', accent: '#3B82F6' },
  { id: 'cat2', price: 120, key: 'matches.ticketCat2', accent: '#22C55E' },
  { id: 'cat1', price: 200, key: 'matches.ticketCat1', accent: '#D4AF37' },
  { id: 'vip', price: 450, key: 'matches.ticketCatVIP', accent: '#E63946' },
];

export const TICKET_CATEGORY_KEYS: Record<string, string> = {
  cat3: 'matches.ticketCat3',
  cat2: 'matches.ticketCat2',
  cat1: 'matches.ticketCat1',
  vip: 'matches.ticketCatVIP',
};

export const TICKET_CATEGORY_PRICES: Record<string, number> = {
  cat3: 60,
  cat2: 120,
  cat1: 200,
  vip: 450,
};

export function ticketCategoryKey(category: string): string {
  return TICKET_CATEGORY_KEYS[category] ?? 'matches.ticketCat3';
}
