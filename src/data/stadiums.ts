export interface Stadium {
  id: string;
  name: string;
  cityId: string;
  capacity: number;
  description: string;
  image: string;
  coordinates: [number, number]; 
}

export const stadiums: Stadium[] = [
  {
    id: "hassan-ii",
    name: "Grand Stade Hassan II",
    cityId: "casablanca",
    capacity: 115000,
    description: "The crown jewel of the 2030 World Cup, designed to be the largest football stadium in the world. Inspired by the traditional Moroccan 'moussem' tent.",
    image: "https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=800&auto=format&fit=crop",
    coordinates: [33.5731, -7.5898]
  },
  {
    id: "moulay-abdellah",
    name: "Prince Moulay Abdellah Stadium",
    cityId: "rabat",
    capacity: 68700,
    description: "A beautifully modernized stadium in the capital city, featuring world-class facilities and a rich history of hosting major sporting events.",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=800&auto=format&fit=crop",
    coordinates: [33.9602, -6.8916]
  },
  {
    id: "marrakech-stadium",
    name: "Marrakech Stadium",
    cityId: "marrakech",
    capacity: 45240,
    description: "Nestled in the 'Ochre City', this stadium offers a unique blend of modern architecture and traditional Moroccan design.",
    image: "https://images.unsplash.com/photo-1518605368461-1ee511687286?q=80&w=800&auto=format&fit=crop",
    coordinates: [31.6295, -7.9811]
  },
  {
    id: "ibn-batouta",
    name: "Ibn Batouta Stadium",
    cityId: "tangier",
    capacity: 65000,
    description: "Located at the gateway between Africa and Europe, providing stunning views and an electric atmosphere.",
    image: "https://images.unsplash.com/photo-1551280857-2b9bbe520442?q=80&w=800&auto=format&fit=crop",
    coordinates: [35.7388, -5.8943]
  },
  {
    id: "adrar",
    name: "Adrar Stadium",
    cityId: "agadir",
    capacity: 45480,
    description: "Designed to resemble a traditional Amazigh fortress, this stadium is nestled in the foothills of the Anti-Atlas mountains.",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=800&auto=format&fit=crop",
    coordinates: [30.4357, -9.5292]
  },
  {
    id: "fez-stadium",
    name: "Fez Stadium",
    cityId: "fez",
    capacity: 45000,
    description: "A cultural touchstone reflecting the spiritual and historical heart of Morocco.",
    image: "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=800&auto=format&fit=crop",
    coordinates: [34.0203, -5.0084]
  }
];
