# ShrinkAlert — Price & Shrinkflation Tracker

A mobile app (Expo/React Native) that exposes hidden inflation tactics for everyday consumer products. Built for people who don't have time to research price history themselves.

## Architecture

- **Frontend**: Expo Router (React Native) — runs on port 8081
- **Backend**: Express + TypeScript — runs on port 5000
- **AI**: Replit AI Integrations (OpenAI) — used for real-time barcode product lookups

## Key Features

1. **Barcode Scanner** — Real camera scanning (expo-camera). Checks local DB first, then calls AI to look up any unknown product in real time.
2. **Price History Timeline** — Visual color-coded chart of price and size changes over time.
3. **Shrinkflation Detection** — Flags each inflation tactic (price hike, size reduction, quality change, reformulation).
4. **Store Price Comparison** — Lists 5-7 stores (Walmart, Amazon, Target, Costco, etc.) ranked cheapest to most expensive with sale prices.
5. **Discover & Search** — Browse 8+ tracked products by category, with search filtering.
6. **Watchlist** — Bookmark products to track, stored in AsyncStorage. Shows potential savings across your watchlist.

## File Structure

```
app/
  (tabs)/
    _layout.tsx        # Tab bar (NativeTabs with liquid glass on iOS 26+)
    index.tsx          # Discover/browse screen
    scan.tsx           # Barcode scanner with AI fallback
    watchlist.tsx      # Saved products
  product/[id].tsx     # Product detail (timeline, store comparison)
  _layout.tsx          # Root layout with WatchlistProvider

components/
  ProductCard.tsx       # Card for list views
  PriceTimeline.tsx     # Horizontal scrollable price/size chart
  StoreComparison.tsx   # Ranked store price list
  ErrorBoundary.tsx     # App crash handler

constants/
  colors.ts             # Light mode palette (warm cream #F8F6F1 base)
  products.ts           # 8 hardcoded products with full price history
  aiProductCache.ts     # AsyncStorage cache for AI-fetched products

contexts/
  WatchlistContext.tsx  # Watchlist + recently scanned state

server/
  routes.ts             # GET /api/product-lookup/:barcode (AI-powered)
  index.ts              # Express app setup
```

## Color Palette (Light Mode)

- Background: `#F8F6F1` (warm cream)
- Card: `#FFFFFF`
- Accent: `#D93025` (rich red)
- Green: `#1E7A3E` (forest green)
- Amber: `#C07800` (warm amber)
- Blue: `#1A5FA8` (navy)

## API Endpoints

- `GET /api/product-lookup/:barcode` — Uses GPT-5-mini to research a product by barcode and return structured price history + store prices. Falls back gracefully on error.

## AI Integration

Uses Replit AI Integrations (OpenAI-compatible, no user API key needed). The barcode lookup prompt returns a structured JSON `Product` object matching the app's TypeScript schema.

## Navigation

- **Discover tab** → product list + search → product detail
- **Scan tab** → camera → auto-lookup → product detail
- **Watchlist tab** → saved + recently scanned products

## Local Product Cache

AI-fetched products are cached in AsyncStorage (`shrink_alert_ai_products`) so they're available on subsequent visits to the product detail screen.
