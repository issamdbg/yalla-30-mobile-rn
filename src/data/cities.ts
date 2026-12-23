export interface City {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  coordinates: [number, number];
  highlights: string[];
}

export const cities: City[] = [
  {
    id: "fez",
    name: "Fez",
    subtitle: "The Spiritual Capital",
    description: "Fes is the spiritual and cultural heart of Morocco, known for its ancient medina, traditional craftsmanship, and rich history. Visitors can explore narrow streets filled with artisans, historic mosques, and vibrant souks.",
    image: "https://images.unsplash.com/photo-1613169465179-533a5d1ce175?q=80&w=1170&auto=format&fit=crop",
    coordinates: [34.0209, -5.0078],
    highlights: ["Chouara Tannery", "Al Quaraouiyine", "Bou Inania Madrasa"]
  },
  {
    id: "agadir",
    name: "Agadir",
    subtitle: "The Sun Seeker's Paradise",
    description: "Agadir is a modern coastal city famous for its beautiful beaches, sunny weather, and relaxing atmosphere. It is the perfect destination for seaside activities and leisure.",
    image: "https://images.unsplash.com/photo-1630172006681-a0b1d335c9e3?q=80&w=800&auto=format&fit=crop",
    coordinates: [30.4278, -9.5981],
    highlights: ["Agadir Beach", "Kasbah Ruins", "Souk El Had"]
  },
  {
    id: "tangier",
    name: "Tangier",
    subtitle: "The Gateway to Africa",
    description: "Tangier connects Africa and Europe, offering a unique mix of cultures. With stunning sea views and historic sites, it is a gateway between continents.",
    image: "https://images.unsplash.com/photo-1671518283785-2e43588774b7?q=80&w=800&auto=format&fit=crop",
    coordinates: [35.7595, -5.8340],
    highlights: ["Hercules Caves", "Cap Spartel", "Tangier Kasbah"]
  },
  {
    id: "marrakech",
    name: "Marrakech",
    subtitle: "The Ochre City",
    description: "Marrakech is a vibrant city full of colors, markets, and traditions. From Jemaa el-Fnaa square to luxury riads, it offers an unforgettable experience.",
    image: "https://images.unsplash.com/photo-1561642769-1bca263542e0?q=80&w=800&auto=format&fit=crop",
    coordinates: [31.6295, -7.9811],
    highlights: ["Jemaa el-Fnaa", "Majorelle Garden", "Koutoubia Mosque"]
  },
  {
    id: "rabat",
    name: "Rabat",
    subtitle: "The Imperial Capital",
    description: "Rabat, the capital city, combines modern life with historical heritage. It features calm beaches, royal landmarks, and clean urban spaces.",
    image: "https://images.unsplash.com/photo-1724864944268-3f4e6a96c38d?q=80&w=800&auto=format&fit=crop",
    coordinates: [33.9716, -6.8498],
    highlights: ["Hassan Tower", "Kasbah of the Udayas", "Chellah Reserve"]
  },
  {
    id: "casablanca",
    name: "Casablanca",
    subtitle: "The Economic Beating Heart",
    description: "Casablanca is Morocco’s economic hub, known for its modern lifestyle and iconic architecture like the Hassan II Mosque.",
    image: "https://images.unsplash.com/premium_photo-1697729724546-d3862b6fd294?q=80&w=800&auto=format&fit=crop",
    coordinates: [33.5731, -7.5898],
    highlights: ["Hassan II Mosque", "Old Medina", "Corniche Ain Diab"]
  },
  {
    id: "meknes",
    name: "Meknes",
    subtitle: "The Versailles of Morocco",
    description: "Known for its grand gates, high walls, and historical palaces. Less crowded but full of majestic architecture.",
    image: "https://images.unsplash.com/photo-1548003632-4e96395b0fe6?q=80&w=800&auto=format&fit=crop",
    coordinates: [33.8935, -5.5547],
    highlights: ["Bab Mansour", "Volubilis Ruins", "Heri es-Souani"]
  },
  {
    id: "tetouan",
    name: "Tetouan",
    subtitle: "The White Dove",
    description: "Nestled in the Rif Mountains, Tetouan features Andalusian architecture, a UNESCO recognized medina, and beautiful nearby beaches.",
    image: "https://images.unsplash.com/photo-1621257917789-9b16ea98cb53?q=80&w=800&auto=format&fit=crop",
    coordinates: [35.5786, -5.3684],
    highlights: ["Andalusian Medina", "Archaeological Museum", "Royal Palace"]
  },
  {
    id: "oujda",
    name: "Oujda",
    subtitle: "The Gateway of the East",
    description: "A cultural melting pot near the Algerian border. Famous for its traditional music and vibrant souks.",
    image: "https://images.unsplash.com/photo-1558223611-37d4e339f400?q=80&w=800&auto=format&fit=crop",
    coordinates: [34.6814, -1.9086],
    highlights: ["Bab Sidi", "Lalla Aicha Park", "Old Medina"]
  }
];

export interface RegionCity {
  id: string;
  name: string;
  description: string;
  image?: string;
  highlights: string[];
}

export const amazighCities: RegionCity[] = [
  {
    id: "agadir-amazigh",
    name: "Agadir",
    description: "A major Amazigh coastal city known for tourism and beautiful beaches. A modern and popular destination.",
    image: "https://images.unsplash.com/photo-1630172006681-a0b1d335c9e3?q=80&w=800&auto=format&fit=crop",
    highlights: ["Tourism", "Beautiful beaches", "Modern destination"]
  },
  {
    id: "tiznit",
    name: "Tiznit",
    description: "Famous for traditional silver jewelry and strong Amazigh traditions and culture.",
    image: "https://images.unsplash.com/photo-1669882689201-c56a0aa948e0?q=80&w=800&auto=format&fit=crop",
    highlights: ["Silver jewelry", "Amazigh traditions", "Rich culture"]
  },
  {
    id: "alhoceima",
    name: "Al Hoceima",
    description: "Located in the Rif region (north), known for stunning beaches and mountains.",
    image: "https://www.visitmorocco.com/sites/default/files/styles/thumbnail_events_slider/public/thumbnails/image/alhoceima.jpg?itok=x20kWYJC",
    highlights: ["Rif region", "Stunning beaches", "Mountains"]
  },
  {
    id: "taroudant",
    name: "Taroudant",
    description: "Often called 'Little Marrakech', enclosed by massive mud walls and surrounded by orchards.",
    image: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?q=80&w=800&auto=format&fit=crop",
    highlights: ["Mud Walls", "Berber Markets", "Palais Salam"]
  },
  {
    id: "tafraoute",
    name: "Tafraoute",
    description: "A picturesque Amazigh village nestled in the Anti-Atlas mountains surrounded by remarkable red granite rocks.",
    image: "https://images.unsplash.com/photo-1590802163243-290dd8621032?q=80&w=800&auto=format&fit=crop",
    highlights: ["Anti-Atlas", "Painted Rocks", "Ammeln Valley"]
  }
];

export const saharaCities: RegionCity[] = [
  {
    id: "merzouga",
    name: "Merzouga",
    description: "Small village in the desert, famous for the Erg Chebbi dunes and the best place for camel trekking.",
    image: "https://images.unsplash.com/photo-1592172578991-51bac865e437?q=80&w=800&auto=format&fit=crop",
    highlights: ["Erg Chebbi dunes", "Camel trekking", "Desert village"]
  },
  {
    id: "ouarzazate",
    name: "Ouarzazate",
    description: "Known as the \"Hollywood of Morocco\" where many famous movies were filmed.",
    image: "https://images.unsplash.com/photo-1590802163243-290dd8621032?q=80&w=800&auto=format&fit=crop",
    highlights: ["Hollywood of Morocco", "Movie studios", "Kasbahs"]
  },
  {
    id: "zagora",
    name: "Zagora",
    description: "Gateway to the Sahara, known for long desert trips and lush palm groves.",
    image: "https://images.unsplash.com/photo-1529852978034-f5a227b92f26?q=80&w=800&auto=format&fit=crop",
    highlights: ["Gateway to Sahara", "Desert trips", "Palm groves"]
  },
  {
    id: "dakhla",
    name: "Dakhla",
    description: "Where the Sahara meets the ocean. A paradise for kitesurfing and desert lagoon views.",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?q=80&w=800&auto=format&fit=crop",
    highlights: ["Kitesurfing", "White Dune", "Ostrich Farm"]
  },
  {
    id: "tinghir",
    name: "Tinghir",
    description: "A gorgeous oasis city in the Todra Valley, famous for its magnificent palm groves and the towering Todra Gorges.",
    image: "https://images.unsplash.com/photo-1529852978034-f5a227b92f26?q=80&w=800&auto=format&fit=crop",
    highlights: ["Todra Gorges", "Palm Grove", "Kasbahs"]
  }
];

export interface CulturalExperience {
  id: string;
  title: string;
  description: string;
}

export const generalCulture: CulturalExperience[] = [
  {
    id: "heritage",
    title: "Heritage",
    description: "Morocco has a rich heritage shaped by Arab, Berber, and Andalusian influences. Ancient medinas, palaces, and historical monuments reflect centuries of history."
  },
  {
    id: "dance",
    title: "Dance",
    description: "Traditional dances like Ahwach and Gnawa express Moroccan identity through rhythm, movement, and community celebration."
  },
  {
    id: "music",
    title: "Music",
    description: "Moroccan music blends African, Arab, and Andalusian sounds. Gnawa, Chaabi, and modern fusion styles create a diverse musical scene."
  },
  {
    id: "artisanat",
    title: "Artisanat",
    description: "Moroccan craftsmanship is world-famous. Handmade carpets, pottery, leather goods, and mosaics show exceptional skills passed through generations."
  },
  {
    id: "cuisine",
    title: "Cuisine",
    description: "Moroccan cuisine is rich and flavorful. Dishes like tagine, couscous, and pastilla combine spices and traditions for a unique culinary experience."
  }
];

export const amazighCulture: CulturalExperience[] = [
  {
    id: "language",
    title: "Language",
    description: "Tamazight is the native language and an official language in Morocco."
  },
  {
    id: "music",
    title: "Music",
    description: "Traditional styles include Ahidous and Gnawa, known for rhythm and group dancing."
  },
  {
    id: "clothing",
    title: "Clothing",
    description: "Colorful traditional outfits that are rich in symbols and identity."
  },
  {
    id: "cuisine",
    title: "Cuisine",
    description: "Traditional Amazigh dishes like Couscous and Tagine are staples of local life."
  }
];

export const desertCulture: CulturalExperience[] = [
  {
    id: "nomadic-life",
    title: "Nomadic Life",
    description: "People live in tents, travel across the desert, and maintain a strong connection with nature."
  },
  {
    id: "music",
    title: "Music",
    description: "Traditional desert music features Gnawa rhythms and deep spiritual songs."
  },
  {
    id: "food",
    title: "Food",
    description: "Famous for Madfouna (Berber pizza), tagine cooked in the desert, and the essential mint tea."
  }
];

export interface TourismHighlight {
  id: string;
  category: string;
  name: string;
  description: string;
}

export const tourismHighlights: TourismHighlight[] = [
  {
    id: "ricks-cafe",
    category: "Restaurants",
    name: "Rick's Café",
    description: "Inspired by the classic movie atmosphere, offering Moroccan and international dishes."
  },
  {
    id: "nomad",
    category: "Restaurants",
    name: "Nomad",
    description: "Modern Moroccan cuisine with a rooftop view over the medina."
  },
  {
    id: "la-mamounia",
    category: "Hotels",
    name: "La Mamounia",
    description: "A luxury hotel combining traditional Moroccan design with modern comfort."
  },
  {
    id: "sofitel-rabat",
    category: "Hotels",
    name: "Sofitel Rabat Jardin des Roses",
    description: "Elegant stay with gardens and high-end services."
  },
  {
    id: "hassan-ii",
    category: "Landmarks",
    name: "Hassan II Mosque",
    description: "One of the largest mosques in the world, located by the ocean."
  },
  {
    id: "jemaa-el-fnaa",
    category: "Landmarks",
    name: "Jemaa el-Fnaa",
    description: "A lively square filled with performers, food stalls, and culture."
  },
  {
    id: "erg-chebbi",
    category: "Sahara Tourism",
    name: "Erg Chebbi",
    description: "Huge golden dunes near Merzouga. Perfect for sunrise and sunset."
  },
  {
    id: "camel-trekking",
    category: "Sahara Tourism",
    name: "Camel Trekking",
    description: "Experience the timeless journey across the dunes on camelback."
  }
];
