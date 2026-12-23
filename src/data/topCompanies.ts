import type { TourismItem } from '../types/tourism';

const COMPANY_IMG_TECH = "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop";
const COMPANY_IMG_TEL = "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?q=80&w=800&auto=format&fit=crop";
const COMPANY_IMG_IND = "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop";
const COMPANY_IMG_LOG = "https://images.unsplash.com/photo-1588615367809-58b21baae085?q=80&w=800&auto=format&fit=crop";
const COMPANY_IMG_AVI = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800&auto=format&fit=crop";

export const topCompanies: TourismItem[] = [
  {
    id: "company_casablanca_ram", name: "Royal Air Maroc Headquarters",
    cityId: "casablanca", category: "company", budget: "premium", rating: 4.8,
    image: COMPANY_IMG_AVI,
    address: "Aeroport Casa-Anfa, Casablanca",
    description: "The national carrier and a massive corporate entity in Morocco's aviation sector.",
    coordinates: [33.5684, -7.6653],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Royal+Air+Maroc+Headquarters",
    tags: { tag_source: "manual", values: ["Aviation", "Transport"] }
  },
  {
    id: "company_casablanca_ocp", name: "OCP Group Casablanca",
    cityId: "casablanca", category: "company", budget: "premium", rating: 5.0,
    image: COMPANY_IMG_IND,
    address: "2 Rue Al Abtal, Casablanca",
    description: "One of the world's leading exporters of phosphate and its derivatives.",
    coordinates: [33.5855, -7.6322],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=OCP+Group+Casablanca",
    tags: { tag_source: "manual", values: ["Industry", "Mining"] }
  },
  {
    id: "company_casablanca_cg", name: "Capgemini Engineering",
    cityId: "casablanca", category: "company", budget: "medium", rating: 4.5,
    image: COMPANY_IMG_TECH,
    address: "Casanearshore, Casablanca",
    description: "Global leader in consulting, technology services and digital transformation.",
    coordinates: [33.5359, -7.6496],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Capgemini+Casanearshore",
    tags: { tag_source: "manual", values: ["IT & Software", "Consulting"] }
  },
  {
    id: "company_rabat_mt", name: "Maroc Telecom Headquarters",
    cityId: "rabat", category: "company", budget: "medium", rating: 4.9,
    image: COMPANY_IMG_TEL,
    address: "Avenue Annakhil, Hay Riad, Rabat",
    description: "Morocco's leading telecommunications company and major tech infrastructure firm.",
    coordinates: [33.9576, -6.8660],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Maroc+Telecom+Headquarters",
    tags: { tag_source: "manual", values: ["Telecom", "Tech"] }
  },
  {
    id: "company_rabat_orange", name: "Orange Maroc",
    cityId: "rabat", category: "company", budget: "medium", rating: 4.7,
    image: COMPANY_IMG_TEL,
    address: "Hay Riad, Rabat",
    description: "Major telecom operator providing digital and communication services across the country.",
    coordinates: [33.9556, -6.8640],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Orange+Maroc+Hay+Riad",
    tags: { tag_source: "manual", values: ["Telecom", "Tech"] }
  },
  {
    id: "company_tangier_tm", name: "Tanger Med Port Authority",
    cityId: "tangier", category: "company", budget: "premium", rating: 5.0,
    image: COMPANY_IMG_LOG,
    address: "Port Tanger Med, Tangier",
    description: "Extensive port operator connecting Africa and Europe, driving massive logistics operations.",
    coordinates: [35.8828, -5.5015],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Tanger+Med",
    tags: { tag_source: "manual", values: ["Logistics", "Transport"] }
  },
  {
    id: "company_tangier_renault", name: "Renault-Nissan Plant",
    cityId: "tangier", category: "company", budget: "premium", rating: 4.8,
    image: COMPANY_IMG_IND,
    address: "Melloussa, Tangier Automotive City",
    description: "Massive automotive manufacturing plant, the largest in Africa.",
    coordinates: [35.6883, -5.6173],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Renault+Melloussa+Tangier",
    tags: { tag_source: "manual", values: ["Industry", "Automotive"] }
  },
  {
    id: "company_marrakech_palmer", name: "Palmeraisie Development",
    cityId: "marrakech", category: "company", budget: "premium", rating: 4.6,
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=800&auto=format&fit=crop",
    address: "La Palmeraie, Marrakech",
    description: "Top real estate development company focusing on luxury resorts and villas.",
    coordinates: [31.6581, -7.9734],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Palmeraie+Development",
    tags: { tag_source: "manual", values: ["Real Estate", "Tourism"] }
  },
  {
    id: "company_agadir_akha", name: "Akhannouch Group (Akwa)",
    cityId: "agadir", category: "company", budget: "premium", rating: 4.7,
    image: "https://images.unsplash.com/photo-1621503728643-fc052fa95ba5?q=80&w=800&auto=format&fit=crop",
    address: "Zone Industrielle, Agadir",
    description: "Leading Moroccan conglomerate with huge stakes in oil, gas, and chemicals.",
    coordinates: [30.4194, -9.5981],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Akwa+Group+Agadir",
    tags: { tag_source: "manual", values: ["Energy", "Industry"] }
  },
  {
    id: "company_fez_cdg", name: "CDG Développement (Fez)",
    cityId: "fez", category: "company", budget: "premium", rating: 4.5,
    image: COMPANY_IMG_TECH,
    address: "Fes Shore, Fez",
    description: "Leading tech and development services company situated in Fes Shore park.",
    coordinates: [34.0044, -5.0046],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Fes+Shore",
    tags: { tag_source: "manual", values: ["IT & Software", "Real Estate"] }
  },
  {
    id: "company_meknes_agrim", name: "AgriMaroc Meknes",
    cityId: "meknes", category: "company", budget: "medium", rating: 4.6,
    image: "https://images.unsplash.com/photo-1628003613083-fcfdf92b95e0?q=80&w=800&auto=format&fit=crop",
    address: "Agropolis, Meknes",
    description: "Leading agricultural and agro-industrial firm operating in the Meknes region.",
    coordinates: [33.8680, -5.5100],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Agropolis+Meknes",
    tags: { tag_source: "manual", values: ["Agriculture", "Industry"] }
  },
  {
    id: "company_oujda_bioui", name: "Bioui Travaux",
    cityId: "oujda", category: "company", budget: "medium", rating: 4.4,
    image: "https://images.unsplash.com/photo-1541888081643-ebdb7438bf03?q=80&w=800&auto=format&fit=crop",
    address: "Zone Industrielle Oujda",
    description: "Major construction, civil engineering, and public works company in the Oriental region.",
    coordinates: [34.6650, -1.9160],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Bioui+Travaux+Oujda",
    tags: { tag_source: "manual", values: ["Construction", "Real Estate"] }
  },
  {
    id: "company_tetouan_inwi", name: "Inwi Regional Office",
    cityId: "tetouan", category: "company", budget: "medium", rating: 4.3,
    image: COMPANY_IMG_TEL,
    address: "Avenue Mohammed V, Tetouan",
    description: "Innovative telecom and digital tech company covering the northern territory.",
    coordinates: [35.5719, -5.3694],
    routeUrl: "https://www.google.com/maps/search/?api=1&query=Inwi+Tetouan",
    tags: { tag_source: "manual", values: ["Telecom", "Tech"] }
  }
];
