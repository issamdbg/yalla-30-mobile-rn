import { Platform } from 'react-native';
import type { ImageSource } from 'expo-image';

// Static `require()` assets resolve to numeric IDs at runtime; remote fallbacks use `{ uri }`.
export type AppImageSource = number | ImageSource;

export const logo: AppImageSource = require('../assets/logo.png');
export const splashLogo: AppImageSource = require('../assets/splash-icon.png');
export const heroArt: AppImageSource = require('../assets/hero.png');

// Local bundled product artwork (works fully offline).
const productImages: Record<string, AppImageSource> = {
  'jersey-home-2030': require('../assets/products/jersey.png'),
  'scarf-official': require('../assets/products/scarf.png'),
  'mascot-lion': require('../assets/products/mascot.png'),
  'flags-set': require('../assets/products/flags.png'),
  'horn-supporter': require('../assets/products/horn.png'),
  'phone-case-premium': require('../assets/products/phone-case.png'),
  'cap-official': require('../assets/products/cap.png'),
  'tote-bag-eco': require('../assets/products/tote-bag.png'),
  'stickers-players': require('../assets/products/stickers.png'),
  'wristband-silicone': require('../assets/products/wristband.png'),
};

export function getProductImage(id: string, fallbackUri?: string): AppImageSource {
  const local = productImages[id];
  if (local) return local;
  if (fallbackUri && /^https?:\/\//.test(fallbackUri)) return { uri: fallbackUri };
  return logo;
}

export const PRODUCT_IMAGE_IDS = Object.keys(productImages);

export const isWeb = Platform.OS === 'web';
