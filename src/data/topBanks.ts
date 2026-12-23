import type { TourismItem } from '../types/tourism';

const BANK_IMG = "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?q=80&w=800&auto=format&fit=crop";

export const topBanks: TourismItem[] = [
  {
    id: "bank_casablanca", name: "Attijariwafa Bank (Headquarters)",
    cityId: "casablanca", category: "bank", budget: "medium", rating: 4.8,
    image: BANK_IMG,
    address: "2 Boulevard Moulay Youssef, Casablanca",
    description: "Main headquarters of Morocco's largest bank, offering full financial services and currency exchange.",
    coordinates: [33.5898, -7.6038],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Attijariwafa+Bank+Casablanca"
  },
  {
    id: "bank_rabat", name: "Bank Al-Maghrib (Central Bank)",
    cityId: "rabat", category: "bank", budget: "medium", rating: 4.9,
    image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=800&auto=format&fit=crop",
    address: "Avenue Mohammed V, Rabat",
    description: "The historical headquarters of the central bank of Morocco, featuring striking architecture and a museum.",
    coordinates: [34.0195, -6.8360],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Bank+Al-Maghrib+Rabat"
  },
  {
    id: "bank_marrakech", name: "Banque Populaire Marrakech-Safi",
    cityId: "marrakech", category: "bank", budget: "medium", rating: 4.5,
    image: BANK_IMG,
    address: "Avenue Mohammed V, Guéliz, Marrakech",
    description: "Major regional branch of Banque Populaire, providing extensive ATM networks and tourist-friendly banking.",
    coordinates: [31.6315, -8.0083],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Banque+Populaire+Gueliz+Marrakech"
  },
  {
    id: "bank_tangier", name: "BMCE Bank of Africa Tanger",
    cityId: "tangier", category: "bank", budget: "medium", rating: 4.6,
    image: BANK_IMG,
    address: "Boulevard Pasteur, Tangier",
    description: "Prominent bank branch in the heart of Tangier with reliable international financial services.",
    coordinates: [35.7820, -5.8120],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=BMCE+Tanger"
  },
  {
    id: "bank_agadir", name: "CIH Bank Agadir Centre",
    cityId: "agadir", category: "bank", budget: "medium", rating: 4.4,
    image: BANK_IMG,
    address: "Avenue Hassan II, Agadir",
    description: "Modern, customer-friendly CIH Bank branch catering to locals and tourists in downtown Agadir.",
    coordinates: [30.4194, -9.5981],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=CIH+Bank+Agadir"
  },
  {
    id: "bank_fez", name: "Crédit Agricole du Maroc",
    cityId: "fez", category: "bank", budget: "medium", rating: 4.2,
    image: BANK_IMG,
    address: "Avenue Hassan II, Fez",
    description: "Reliable banking network known for excellent agricultural and general banking services.",
    coordinates: [34.0324, -5.0019],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Credit+Agricole+Fez"
  },
  {
    id: "bank_meknes", name: "Attijariwafa Bank Hamria",
    cityId: "meknes", category: "bank", budget: "medium", rating: 4.3,
    image: BANK_IMG,
    address: "Place Administrative, Hamria, Meknes",
    description: "Central branch offering currency exchange, international transfers, and 24/7 ATMs.",
    coordinates: [33.8985, -5.5479],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Attijariwafa+Bank+Meknes"
  },
  {
    id: "bank_tetouan", name: "Banque Populaire Tetouan",
    cityId: "tetouan", category: "bank", budget: "medium", rating: 4.5,
    image: BANK_IMG,
    address: "Avenue Mohammed V, Tetouan",
    description: "Major financial institution in the white dove city, facilitating all types of transactions.",
    coordinates: [35.5719, -5.3694],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Banque+Populaire+Tetouan"
  },
  {
    id: "bank_oujda", name: "BMCE Bank Oujda",
    cityId: "oujda", category: "bank", budget: "medium", rating: 4.4,
    image: BANK_IMG,
    address: "Boulevard Mohammed V, Oujda",
    description: "Well-established branch of Bank of Africa in Oujda offering premium banking.",
    coordinates: [34.6834, -1.9106],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=BMCE+Bank+Oujda"
  }
];
