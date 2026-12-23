import type { TourismItem } from '../types/tourism';

const EXCHANGE_IMG = "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=800&auto=format&fit=crop";

export const topExchanges: TourismItem[] = [
  {
    id: "exc_casablanca", name: "Global Exchange - Mohammed V Airport",
    cityId: "casablanca", category: "exchange", budget: "medium", rating: 4.5,
    image: EXCHANGE_IMG,
    address: "Mohammed V International Airport, Casablanca",
    description: "Reliable 24/7 currency exchange service inside the main arrivals and departures terminals.",
    coordinates: [33.3675, -7.5898],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Global+Exchange+Airport+Casablanca"
  },
  {
    id: "exc_marrakech", name: "Hotel Ali Exchange",
    cityId: "marrakech", category: "exchange", budget: "low", rating: 4.8,
    image: EXCHANGE_IMG,
    address: "Rue Moulay Ismail, next to Jemaa el-Fnaa, Marrakech",
    description: "Renowned for offering the best exchange rates in Marrakech, highly trusted by tourists.",
    coordinates: [31.6250, -7.9890],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+Ali+Exchange+Marrakech"
  },
  {
    id: "exc_tangier", name: "Cash Plus Tanger",
    cityId: "tangier", category: "exchange", budget: "medium", rating: 4.4,
    image: EXCHANGE_IMG,
    address: "Avenue Mohammed V, Tangier",
    description: "Major financial network offering secure currency exchange and money transfers in Tangier.",
    coordinates: [35.7749, -5.8134],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Cash+Plus+Tangier"
  },
  {
    id: "exc_agadir", name: "WafaCash Agadir Centre",
    cityId: "agadir", category: "exchange", budget: "medium", rating: 4.6,
    image: EXCHANGE_IMG,
    address: "Avenue du Prince Moulay Abdellah, Agadir",
    description: "Popular service for money exchange, Western Union, and Ria transfers near major tourist spots.",
    coordinates: [30.4186, -9.5989],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=WafaCash+Agadir"
  },
  {
    id: "exc_fez", name: "Change Batha",
    cityId: "fez", category: "exchange", budget: "low", rating: 4.7,
    image: EXCHANGE_IMG,
    address: "Place Batha, Medina, Fez",
    description: "Safe and central currency exchange bureau right at the edge of the Fez Medina.",
    coordinates: [34.0620, -4.9810],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Change+Batha+Fez"
  },
  {
    id: "exc_rabat", name: "Gare Rabat Ville Exchange",
    cityId: "rabat", category: "exchange", budget: "medium", rating: 4.5,
    image: EXCHANGE_IMG,
    address: "Avenue Mohammed V, inside Train Station, Rabat",
    description: "Conveniently located currency exchange bureau for travelers arriving by train.",
    coordinates: [33.9939, -6.8568],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Exchange+Gare+Rabat+Ville"
  },
  {
    id: "exc_meknes", name: "Dirham Express Meknes",
    cityId: "meknes", category: "exchange", budget: "medium", rating: 4.3,
    image: EXCHANGE_IMG,
    address: "Rue Al Amir Abdelkader, Meknes",
    description: "Recognized money transfer and exchange office located in the new city (Hamria).",
    coordinates: [33.8965, -5.5470],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Dirham+Express+Meknes"
  },
  {
    id: "exc_tetouan", name: "Cash Plus Place Hassan II",
    cityId: "tetouan", category: "exchange", budget: "medium", rating: 4.6,
    image: EXCHANGE_IMG,
    address: "Place Hassan II, Tetouan",
    description: "Easily accessible currency exchange in the bustling Spanish plaza.",
    coordinates: [35.5719, -5.3730],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Cash+Plus+Tetouan"
  },
  {
    id: "exc_oujda", name: "WafaCash Mohamed V",
    cityId: "oujda", category: "exchange", budget: "medium", rating: 4.4,
    image: EXCHANGE_IMG,
    address: "Boulevard Mohammed V, Oujda",
    description: "Central spot in Oujda for exchanging euros and dollars securely.",
    coordinates: [34.6834, -1.9106],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=WafaCash+Oujda"
  }
];
