# Yalla 30 — Native Mobile App (iOS & Android)

The official-style interactive companion for the **Morocco 2030 World Cup**, built from scratch as a **native React Native app** with Expo SDK 58, React Native 0.88, Expo Router and TypeScript.

> Independent concept project. Not affiliated with FIFA.

This repository is **not** a WebView or Capacitor wrapper: every screen is a native React Native view, navigation is file-based via Expo Router, and the entire app works offline-first on-device.

---

## Highlights

- **Match Center** — full 2030 schedule, live status, 4 groups (A–D) with standings, knock-out bracket stages, match details, events and ticket booking (Cat 3 / Cat 2 / Cat 1 / VIP Hospitality) with saved bookings.
- **Explore Morocco** — 431 locally bundled destinations across 18 host cities and regions: hotels, restaurants, attractions, transport, pharmacies, hospitals, schools, banks, exchanges and companies. Search, category/city/budget filters, sorting and smart itinerary banner.
- **Official Store** — 10 licensed products with local artwork, size selection, cart, wishlist, promo codes, product reviews (1 review per product per device), 3-step checkout, order confirmation and live order tracking with a 4-stage progress timeline.
- **Smart AI Guide** — on-device assistant answering questions about matches, cities, stadiums, tickets, the store and currency. Optionally connects to a remote LLM backend when `EXPO_PUBLIC_API_BASE_URL` is provided.
- **Proximity Engine** — finds the nearest host stadium and essential amenities (restaurants, hospitals, transport) around every stadium using the Haversine formula, fully offline; optional GPS via `expo-location`.
- **Accounts & Admin** — local offline accounts (sign up / sign in / password reset) persisted in AsyncStorage, plus an Admin Portal with overview stats, order status management, product catalog and users.
- **12 Languages** — English, Français, العربية, Español, Deutsch, Italiano, Português, 中文, 日本語, Русский, Türkçe, 한국어 — switchable instantly from any tab header.
- **Currency Converter** — quick conversion between MAD, USD, EUR, GBP and more, available from the header.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Expo SDK 58 · React Native 0.88 · React 19 · New Architecture |
| Navigation | `expo-router` (file-based stack + 5 tabs) |
| Language | TypeScript (strict) |
| UI | Native RN primitives, `expo-image`, `expo-linear-gradient`, `expo-blur`, `@expo/vector-icons` (Ionicons), `react-native-safe-area-context` |
| Fonts | Space Grotesk (display) + Inter (body) via `@expo-google-fonts` |
| Persistence | `@react-native-async-storage/async-storage` |
| Device APIs | `expo-haptics`, `expo-location`, `expo-linking`, `expo-splash-screen` |
| Offline data | Bundled TypeScript data modules + local product artwork |

---

## Getting Started

### Requirements

- Node.js 20+ and npm
- For Android: Android Studio with an emulator or a USB-connected device (Android SDK 36+)
- For iOS: macOS with Xcode 16+ (iOS builds require a Mac)
- Optional: `npx expo start` → scan the QR code with **Expo Go** for the SDK 58 runtime

### Install & Run

```bash
npm install

# Start the Metro dev server (choose platform from the terminal)
npm start

# Run the native Android app (generates android/ on first run)
npm run android

# Run the native iOS app (macOS only; generates ios/ on first run)
npm run ios

# Type-check
npm run typecheck
```

### Generate Native Projects Manually

```bash
# Android studio project (android/)
npx expo prebuild --platform android

# iOS Xcode project (ios/, macOS only)
npx expo prebuild --platform ios

# Release JS bundles for each platform (validation / embedding)
npm run export:android
npm run export:ios
```

Android debug build:

```bash
cd android
./gradlew assembleDebug
# APK → android/app/build/outputs/apk/debug/app-debug.apk
```

> **Windows note — long paths:** React Native's autolinked codegen targets generate C++ object paths longer than the legacy 260-character `MAX_PATH` limit (notably for `react-native-screens` and `react-native-safe-area-context`). On Windows, either enable long paths (`LongPathsEnabled = 1` under `HKLM\SYSTEM\CurrentControlSet\Control\FileSystem`, then reboot) or build from a short physical path (for example `C:\y`) with those two packages resolved from short directories. Otherwise Ninja stops with `Filename longer than 260 characters`.

Native identifiers are configured in `app.json`:

- Android package: `ma.yalla30.app`
- iOS bundle identifier: `ma.yalla30.app`
- Deep-link scheme: `yalla30`

---

## Optional Backend

The app is 100% functional offline. To plug in the optional Python AI backend (FastAPI + SmolLM2) or a custom API, set an environment variable at build/start time:

```bash
# Android emulator
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000 npm run android

# iOS simulator
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000 npm run ios

# Physical device on LAN
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.50:8000 npm start

# Production
EXPO_PUBLIC_API_BASE_URL=https://api.example.com npm run android
```

If the base URL is unset or unreachable, the app falls back to the bundled offline AI guide and local geodesic engine automatically.

---

## Demo Credentials & Promo Codes

| Feature | Value |
| --- | --- |
| Admin Portal (Account → Open Admin Portal) | username `admin` / password `admin` |
| Promo code (15% off) | `YALLA2030` |
| Promo code (10% off) | `MOROCCO` |
| Checkout payment | Demo only — no real charge; card `4242 4242 4242 4242`, any future `MM/YY`, CVV `123` |

Accounts, orders, tickets, wishlist, reviews and admin session are stored locally on the device via AsyncStorage.

---

## Project Structure

```
app/                          Expo Router routes
  _layout.tsx                 Root stack + providers + font loading
  (tabs)/
    _layout.tsx               5-tab navigator with shared AppHeader
    index.tsx                 Home
    matches.tsx               Matches / Groups / News / Tickets
    explore.tsx               Morocco destinations explorer
    store.tsx                 Official store catalog
    guide.tsx                 AI assistant chat
  match/[id].tsx              Match detail + ticket booking
  tourism/[id].tsx            Destination detail
  product/[id].tsx            Product detail + reviews
  cart.tsx                    Cart + promo codes
  checkout.tsx                3-step checkout (shipping, payment, review)
  order-confirmation.tsx      Order success screen
  order/[id].tsx              Order tracking + review prompts
  account.tsx                 Auth, profile, orders, wishlist, tickets
  admin.tsx                   Admin portal (overview, orders, products, users)
  proximity.tsx               Nearest amenities around host stadiums

src/
  theme.ts                    Design tokens (colors, fonts, radii, shadow)
  assets.ts                   Bundled image requires + product image resolver
  components/                 Reusable native UI kit and feature components
  context/
    SettingsContext.tsx       Language + translation function
    AuthContext.tsx           Local offline account system
    StoreContext.tsx          Cart, wishlist, promos, orders, tickets, reviews
  data/                       Bundled offline datasets (teams, matches, groups,
                              stadiums, cities, tourism, products, news…)
  i18n/
    en.ts                     Canonical English dictionary (source of truth)
    index.ts                  12-language registry + translate()
    locales/*.json            Translated dictionaries
  lib/
    localAssistant.ts         Rule-based offline AI guide
    proximity.ts              Haversine distance + nearest amenities
    currency.ts               Currency table + conversion formatting
    tickets.ts                Ticket categories and prices
    format.ts                 Money/date/number formatters
    haptics.ts                Safe haptic helper
    api.ts                    Optional remote backend base URL
  types/                      Data model typings
  utils/tagger.ts             Destination tag generator
```

---

## Screen Map

| Route | Description |
| --- | --- |
| `/(tabs)` | Home — hero, tournament stats, host cities, AFCON 2025 insights, latest news |
| `/(tabs)/matches` | Match schedule, groups & standings, news, tickets tab, ticket alerts |
| `/(tabs)/explore` | Tourism discovery with search, category/city/budget filters and sorting |
| `/(tabs)/store` | Official store with category filters, search, wishlist shortcut |
| `/(tabs)/guide` | AI assistant with quick prompts and local offline engine |
| `/match/[id]` | Match details, events, stadium info, ticket booking modal |
| `/tourism/[id]` | Place details, quick facts, nearest stadium, Google Maps link |
| `/product/[id]` | Gallery, size picker, add to cart, wishlist, reviews, related items |
| `/cart` | Cart items, quantity steppers, promo codes, totals |
| `/checkout` | Shipping → payment → review, promo, demo payment |
| `/order-confirmation` | Animated order success state with delivery estimate |
| `/order/[id]` | Order tracking timeline, shipping/totals, item review prompts |
| `/account` | Sign in / sign up / reset, profile, orders, wishlist, tickets |
| `/admin` | Admin login, dashboard stats, order status management, catalog, users |
| `/proximity` | GPS nearest stadium, stadium picker, essential amenities, nearby places |

---

## Internationalisation

- English dictionary lives in `src/i18n/en.ts` (also exported as `locales/en.json`).
- All other locales are flat JSON files under `src/i18n/locales/` with identical key sets.
- Placeholders use `{name}` syntax and must match across languages.
- `useSettings().t(key, vars)` returns the active locale's string (falling back to English, then the key itself). Language choice persists in AsyncStorage.

---

## Design System

Dark Moroccan theme defined in `src/theme.ts`:

- Background `#080A0F`, surfaces `#0E1117` / `#141720` / `#1A1D24`
- Moroccan red `#C1272D` / `#E63946`, gold `#D4AF37` / `#F5C518`
- Semantic accents: green, blue, orange, purple
- Display font **Space Grotesk**, body font **Inter**
- Rounded surfaces (`10 / 14 / 20 / 26 / 999` radii), subtle white borders and gradient accents

---

## Validation Status

- `npm run typecheck` — TypeScript strict check passes
- `npm run export:android` — Android production JS bundle exports successfully (Hermes bytecode)
- `npm run export:ios` — iOS production JS bundle exports successfully (Hermes bytecode)
- `npx expo prebuild --platform android --no-install` — generates the native Android project cleanly (includes the `plugins/withDarkSystemBars` config plugin, which sets dark system bars / light icons on Android)
- Android debug build — `./gradlew assembleDebug -PreactNativeArchitectures=x86_64 --no-daemon` → **BUILD SUCCESSFUL** (`app-debug.apk`, ~61 MB, launchable activity `ma.yalla30.app.MainActivity`, Hermes + New Architecture native libraries). Built locally from a short path to work around the Windows 260-character limit described above; only the `x86_64` debug ABI was compiled here.
- Android emulator smoke test (API 31, x86_64) — installed the debug APK and exercised the main flows without runtime errors: all 5 tabs; Explore destination detail; Store product → size → add to cart; promo code `YALLA2030` discount; 3-step checkout with the demo card; order confirmation and order details; local account sign-up / sign-in persistence; match ticket booking and saved ticket in Account → Tickets; Admin Portal login (`admin` / `admin`) with live revenue/order stats; offline AI Guide response; English ↔ French language switch.
- iOS native build — requires macOS + Xcode; Expo CLI skips iOS prebuild on Windows, so native iOS compilation has not been run on this machine

---

## License

Concept project for demonstration purposes. Not affiliated with FIFA or any official tournament organizer.
