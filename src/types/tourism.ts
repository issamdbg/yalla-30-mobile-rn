export type BudgetTier = 'low' | 'medium' | 'premium';
export type TourismCategory = 'hotel' | 'restaurant' | 'attraction' | 'transport' | 'pharmacy' | 'hospital' | 'school' | 'bank' | 'exchange' | 'company';

export interface TourismItem {
  id: string;
  name: string;
  cityId: string;
  category: TourismCategory;
  budget: BudgetTier;
  rating: number; 
  image: string;
  address: string;
  description: string;
  coordinates: [number, number];
  routeUrl?: string;
  tags?: {
    tag_source: "auto" | "manual";
    values: string[];
  };
}
