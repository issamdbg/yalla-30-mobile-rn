export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  sizes?: string[];
  rating: number;
  stock: number;
}

export const products: Product[] = [
  {
    id: 'jersey-home-2030',
    name: 'Morocco 2030 Home Jersey',
    description: 'The official home jersey for the 2030 World Cup. Designed by Puma with iconic red and green colors and advanced dryCell technology that wicks moisture away from the body to keep you cool and dry throughout the match.',
    price: 89.99,
    category: 'Jerseys',
    image: '/src/assets/products/jersey.png',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.8,
    stock: 45,
  },
  {
    id: 'scarf-official',
    name: 'Official Supporter Scarf',
    description: 'Keep the passion alive with the official Morocco supporter scarf. 100% acrylic with "MOROCCO" lettering and the national emblem. Perfect for cold stadium nights and street celebrations.',
    price: 19.99,
    category: 'Accessories',
    image: '/src/assets/products/scarf.png',
    rating: 4.6,
    stock: 120,
  },
  {
    id: 'mascot-lion',
    name: 'Atlas Lion Mascot Figurine',
    description: 'A premium collectible figurine of the Atlas Lion, the official mascot of the Moroccan national team. Hand-painted detail, durable resin build. Perfect for your desk or shelf.',
    price: 34.99,
    category: 'Souvenirs',
    image: '/src/assets/products/mascot.png',
    rating: 4.9,
    stock: 30,
  },
  {
    id: 'flags-set',
    name: 'National Hand Flags (5-Pack)',
    description: 'Set of 5 high-quality Moroccan hand flags. Perfect for stadium use and celebrations. Double-stitched edges for durability and vibrant screen-printed colors that resist fading.',
    price: 14.99,
    category: 'Souvenirs',
    image: '/src/assets/products/flags.png',
    rating: 4.5,
    stock: 200,
  },
  {
    id: 'horn-supporter',
    name: 'Supporters Celebration Horn',
    description: 'Make some noise with the official celebration horn in national colors. Lightweight and durable ABS plastic construction. Reaches 110dB at 1 meter distance.',
    price: 12.99,
    category: 'Souvenirs',
    image: '/src/assets/products/horn.png',
    rating: 4.3,
    stock: 80,
  },
  {
    id: 'phone-case-premium',
    name: 'Morocco 2030 Phone Case',
    description: 'Protect your phone with style. Features a premium geometric Zellij pattern and the official team crest. Military-grade drop protection. Available for all major models.',
    price: 24.99,
    category: 'Accessories',
    image: '/src/assets/products/phone-case.png',
    rating: 4.4,
    stock: 60,
  },
  {
    id: 'cap-official',
    name: 'Official Morocco Team Cap',
    description: 'Premium red cap with embroidered green star and "MOROCCO" text. 6-panel structured design with sweat-absorbent band and adjustable metal closure for a perfect fit.',
    price: 29.99,
    category: 'Accessories',
    image: '/src/assets/products/cap.png',
    sizes: ['S/M', 'L/XL'],
    rating: 4.7,
    stock: 55,
  },
  {
    id: 'tote-bag-eco',
    name: 'Eco-Friendly Supporter Tote',
    description: 'Durable red organic cotton tote bag featuring the national team shield. 15L capacity with reinforced handles. Supports eco-conscious manufacturing.',
    price: 15.99,
    category: 'Accessories',
    image: '/src/assets/products/tote-bag.png',
    rating: 4.5,
    stock: 90,
  },
  {
    id: 'stickers-players',
    name: 'Player Caricature Sticker Set',
    description: 'Fun and vibrant sticker set featuring caricatures of your favorite Moroccan national team players. 24 stickers. Waterproof vinyl, suitable for laptops, water bottles, and helmets.',
    price: 9.99,
    category: 'Souvenirs',
    image: '/src/assets/products/stickers.png',
    rating: 4.6,
    stock: 150,
  },
  {
    id: 'wristband-silicone',
    name: 'Morocco Pride Wristband',
    description: 'Red silicone wristband with debossed green "MOROCCO" lettering. Hypoallergenic, water-resistant. Simple and stylish way to show your support 24/7.',
    price: 5.99,
    category: 'Accessories',
    image: '/src/assets/products/wristband.png',
    rating: 4.2,
    stock: 300,
  },
];
