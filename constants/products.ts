export type InflationTactic =
  | "price_increase"
  | "size_reduction"
  | "quality_reduction"
  | "reformulation"
  | "hidden_fee";

export type PriceEvent = {
  date: string;
  price: number;
  size: string;
  sizeOz: number;
  tactic?: InflationTactic;
  note?: string;
};

export type StorePrice = {
  store: string;
  price: number;
  inStock: boolean;
  isOnSale: boolean;
  salePrice?: number;
  type: "physical" | "online";
  logo: string;
};

export type Product = {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  category: string;
  image: string;
  priceHistory: PriceEvent[];
  storePrices: StorePrice[];
  shrinkflationSummary: string;
  totalPriceIncrease: number;
  totalSizeReduction: number;
};

export const PRODUCTS: Product[] = [
  {
    id: "1",
    barcode: "036000291452",
    name: "Doritos Nacho Cheese",
    brand: "Frito-Lay",
    category: "Snacks",
    image: "🟡",
    priceHistory: [
      { date: "Jan 2019", price: 3.99, size: "10.5 oz", sizeOz: 10.5 },
      { date: "Jun 2020", price: 3.99, size: "9.75 oz", sizeOz: 9.75, tactic: "size_reduction", note: "Bag got smaller, price stayed same" },
      { date: "Mar 2021", price: 4.29, size: "9.75 oz", sizeOz: 9.75, tactic: "price_increase", note: "First price hike during supply chain issues" },
      { date: "Oct 2021", price: 4.29, size: "9.25 oz", sizeOz: 9.25, tactic: "size_reduction", note: "Another 0.5oz removed silently" },
      { date: "Apr 2022", price: 4.79, size: "9.25 oz", sizeOz: 9.25, tactic: "price_increase", note: "Price jumped during inflation peak" },
      { date: "Jan 2023", price: 5.29, size: "9.25 oz", sizeOz: 9.25, tactic: "price_increase", note: "Now 32% more expensive than 2019" },
      { date: "Sep 2023", price: 5.49, size: "9.25 oz", sizeOz: 9.25, tactic: "price_increase", note: "Price still creeping up" },
      { date: "Mar 2024", price: 5.49, size: "9 oz", sizeOz: 9, tactic: "size_reduction", note: "Bag shrunk again while stores ran \"deals\"" },
      { date: "Nov 2024", price: 5.79, size: "9 oz", sizeOz: 9, tactic: "price_increase", note: "Current price" },
    ],
    storePrices: [
      { store: "Costco", price: 14.99, inStock: true, isOnSale: false, type: "physical", logo: "C" },
      { store: "Walmart", price: 4.98, inStock: true, isOnSale: true, salePrice: 3.98, type: "physical", logo: "W" },
      { store: "Amazon", price: 5.19, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Target", price: 5.49, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "Kroger", price: 5.49, inStock: true, isOnSale: false, type: "physical", logo: "K" },
      { store: "Whole Foods", price: 5.99, inStock: false, isOnSale: false, type: "physical", logo: "WF" },
      { store: "7-Eleven", price: 6.49, inStock: true, isOnSale: false, type: "physical", logo: "7" },
    ],
    shrinkflationSummary: "Lost 1.5 oz (14%) while price rose 45% since 2019. You're paying 67% more per ounce.",
    totalPriceIncrease: 45,
    totalSizeReduction: 14,
  },
  {
    id: "2",
    barcode: "049000028904",
    name: "Coca-Cola Classic",
    brand: "Coca-Cola",
    category: "Beverages",
    image: "🔴",
    priceHistory: [
      { date: "Jan 2019", price: 1.89, size: "2-Liter", sizeOz: 67.6 },
      { date: "Aug 2020", price: 1.99, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "Small pandemic bump" },
      { date: "Feb 2022", price: 2.29, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "Inflation hit beverages" },
      { date: "Jul 2022", price: 2.49, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "Continued rising" },
      { date: "Jan 2023", price: 2.79, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "47% higher than 2019" },
      { date: "Jun 2023", price: 2.89, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "Steady climb" },
      { date: "Jan 2024", price: 2.99, size: "2-Liter", sizeOz: 67.6, tactic: "price_increase", note: "Current price" },
    ],
    storePrices: [
      { store: "Sam's Club", price: 16.98, inStock: true, isOnSale: false, type: "physical", logo: "S" },
      { store: "Walmart", price: 2.48, inStock: true, isOnSale: true, salePrice: 1.98, type: "physical", logo: "W" },
      { store: "Amazon", price: 2.69, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Dollar General", price: 2.79, inStock: true, isOnSale: false, type: "physical", logo: "DG" },
      { store: "Walgreens", price: 2.99, inStock: true, isOnSale: false, type: "physical", logo: "Wg" },
      { store: "CVS", price: 3.49, inStock: true, isOnSale: false, type: "physical", logo: "CV" },
      { store: "Gas Station", price: 3.99, inStock: true, isOnSale: false, type: "physical", logo: "Gas" },
    ],
    shrinkflationSummary: "Size held steady, but price surged 58% since 2019. Pure price inflation with no size tricks.",
    totalPriceIncrease: 58,
    totalSizeReduction: 0,
  },
  {
    id: "3",
    barcode: "016000275881",
    name: "Cheerios Original",
    brand: "General Mills",
    category: "Cereal",
    image: "🌾",
    priceHistory: [
      { date: "Jan 2019", price: 4.49, size: "18 oz", sizeOz: 18 },
      { date: "Mar 2020", price: 4.49, size: "16.8 oz", sizeOz: 16.8, tactic: "size_reduction", note: "Box got 1.2 oz lighter unannounced" },
      { date: "Aug 2021", price: 4.99, size: "16.8 oz", sizeOz: 16.8, tactic: "price_increase", note: "Supply chain pressure" },
      { date: "Feb 2022", price: 4.99, size: "15.4 oz", sizeOz: 15.4, tactic: "size_reduction", note: "Lost another 1.4 oz" },
      { date: "Sep 2022", price: 5.49, size: "15.4 oz", sizeOz: 15.4, tactic: "price_increase", note: "Price hike follows size cut" },
      { date: "Mar 2023", price: 5.79, size: "15.4 oz", sizeOz: 15.4, tactic: "price_increase", note: "Keeps climbing" },
      { date: "Oct 2023", price: 5.79, size: "14.6 oz", sizeOz: 14.6, tactic: "size_reduction", note: "Quietly shrunk again" },
      { date: "Apr 2024", price: 5.99, size: "14.6 oz", sizeOz: 14.6, tactic: "price_increase", note: "Current price" },
    ],
    storePrices: [
      { store: "Costco", price: 12.49, inStock: true, isOnSale: false, type: "physical", logo: "C" },
      { store: "Walmart", price: 4.67, inStock: true, isOnSale: true, salePrice: 3.97, type: "physical", logo: "W" },
      { store: "Amazon", price: 5.12, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Target", price: 5.49, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "Kroger", price: 5.79, inStock: true, isOnSale: false, type: "physical", logo: "K" },
      { store: "Whole Foods", price: 6.49, inStock: true, isOnSale: false, type: "physical", logo: "WF" },
    ],
    shrinkflationSummary: "Lost 3.4 oz (19%) while price rose 33%. Together that's 64% more cost per ounce vs 2019.",
    totalPriceIncrease: 33,
    totalSizeReduction: 19,
  },
  {
    id: "4",
    barcode: "021130126026",
    name: "Oreo Original",
    brand: "Nabisco",
    category: "Cookies",
    image: "⚫",
    priceHistory: [
      { date: "Jan 2019", price: 3.99, size: "14.3 oz", sizeOz: 14.3 },
      { date: "Jul 2020", price: 3.99, size: "13.29 oz", sizeOz: 13.29, tactic: "size_reduction", note: "Lost a full row of cookies" },
      { date: "Mar 2021", price: 4.39, size: "13.29 oz", sizeOz: 13.29, tactic: "price_increase" },
      { date: "Jan 2022", price: 4.79, size: "13.29 oz", sizeOz: 13.29, tactic: "price_increase" },
      { date: "Sep 2022", price: 4.99, size: "13.29 oz", sizeOz: 13.29, tactic: "price_increase" },
      { date: "May 2024", price: 5.29, size: "13.29 oz", sizeOz: 13.29, tactic: "price_increase", note: "Current price" },
    ],
    storePrices: [
      { store: "Walmart", price: 4.28, inStock: true, isOnSale: true, salePrice: 3.48, type: "physical", logo: "W" },
      { store: "Amazon", price: 4.73, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Target", price: 4.99, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "Kroger", price: 5.09, inStock: true, isOnSale: false, type: "physical", logo: "K" },
      { store: "CVS", price: 5.79, inStock: true, isOnSale: false, type: "physical", logo: "CV" },
      { store: "Walgreens", price: 5.99, inStock: true, isOnSale: false, type: "physical", logo: "Wg" },
    ],
    shrinkflationSummary: "7% smaller and 33% more expensive. You get fewer cookies for nearly a third more money.",
    totalPriceIncrease: 33,
    totalSizeReduction: 7,
  },
  {
    id: "5",
    barcode: "030000568101",
    name: "Tropicana OJ",
    brand: "Tropicana",
    category: "Beverages",
    image: "🟠",
    priceHistory: [
      { date: "Jan 2019", price: 4.49, size: "52 oz", sizeOz: 52 },
      { date: "Oct 2020", price: 4.49, size: "46 oz", sizeOz: 46, tactic: "size_reduction", note: "Bottle shrank 6 oz quietly" },
      { date: "Jun 2021", price: 4.99, size: "46 oz", sizeOz: 46, tactic: "price_increase" },
      { date: "Feb 2022", price: 5.49, size: "46 oz", sizeOz: 46, tactic: "price_increase" },
      { date: "Nov 2022", price: 5.99, size: "46 oz", sizeOz: 46, tactic: "price_increase" },
      { date: "Jul 2023", price: 5.99, size: "42 oz", sizeOz: 42, tactic: "size_reduction", note: "Shrunk again to 42oz" },
      { date: "Jan 2024", price: 6.49, size: "42 oz", sizeOz: 42, tactic: "price_increase", note: "Current — 19% less OJ, 44% more expensive" },
    ],
    storePrices: [
      { store: "Costco", price: 11.99, inStock: true, isOnSale: false, type: "physical", logo: "C" },
      { store: "Walmart", price: 5.48, inStock: true, isOnSale: false, type: "physical", logo: "W" },
      { store: "Amazon Fresh", price: 5.79, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Target", price: 5.99, inStock: true, isOnSale: true, salePrice: 4.99, type: "physical", logo: "T" },
      { store: "Whole Foods", price: 6.49, inStock: true, isOnSale: false, type: "physical", logo: "WF" },
      { store: "Walgreens", price: 6.99, inStock: true, isOnSale: false, type: "physical", logo: "Wg" },
    ],
    shrinkflationSummary: "Lost 10 oz (19% less juice) while price rose 44%. One of the worst shrinkflation cases in beverages.",
    totalPriceIncrease: 44,
    totalSizeReduction: 19,
  },
  {
    id: "6",
    barcode: "070470003030",
    name: "Tide Original Liquid",
    brand: "Procter & Gamble",
    category: "Household",
    image: "🔵",
    priceHistory: [
      { date: "Jan 2019", price: 11.99, size: "100 loads", sizeOz: 150 },
      { date: "Sep 2020", price: 11.99, size: "92 loads", sizeOz: 138, tactic: "size_reduction", note: "8 fewer loads, same price, same bottle" },
      { date: "Mar 2022", price: 13.99, size: "92 loads", sizeOz: 138, tactic: "price_increase" },
      { date: "Oct 2022", price: 14.99, size: "87 loads", sizeOz: 130.5, tactic: "size_reduction", note: "Loads reduced again silently" },
      { date: "May 2023", price: 15.99, size: "87 loads", sizeOz: 130.5, tactic: "price_increase" },
      { date: "Jan 2024", price: 16.99, size: "87 loads", sizeOz: 130.5, tactic: "price_increase", note: "Current — 13% fewer washes, 42% more expensive" },
    ],
    storePrices: [
      { store: "Costco", price: 24.99, inStock: true, isOnSale: false, type: "physical", logo: "C" },
      { store: "Walmart", price: 13.97, inStock: true, isOnSale: false, type: "physical", logo: "W" },
      { store: "Amazon", price: 14.98, inStock: true, isOnSale: true, salePrice: 12.74, type: "online", logo: "A" },
      { store: "Target", price: 15.99, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "CVS", price: 17.99, inStock: true, isOnSale: false, type: "physical", logo: "CV" },
    ],
    shrinkflationSummary: "13 fewer loads (13% less product) with a 42% price hike. Hidden in the same bottle size.",
    totalPriceIncrease: 42,
    totalSizeReduction: 13,
  },
  {
    id: "7",
    barcode: "040000424673",
    name: "Snickers Bar",
    brand: "Mars",
    category: "Candy",
    image: "🍫",
    priceHistory: [
      { date: "Jan 2019", price: 1.49, size: "1.86 oz", sizeOz: 1.86 },
      { date: "Jan 2020", price: 1.49, size: "1.76 oz", sizeOz: 1.76, tactic: "size_reduction", note: "Bar shrank 5% with no announcement" },
      { date: "Jan 2022", price: 1.69, size: "1.76 oz", sizeOz: 1.76, tactic: "price_increase" },
      { date: "Jul 2022", price: 1.89, size: "1.76 oz", sizeOz: 1.76, tactic: "price_increase" },
      { date: "Jan 2024", price: 1.99, size: "1.76 oz", sizeOz: 1.76, tactic: "price_increase", note: "Current — 34% price increase, 5% smaller" },
    ],
    storePrices: [
      { store: "Dollar Tree", price: 1.25, inStock: true, isOnSale: false, type: "physical", logo: "$" },
      { store: "Walmart", price: 1.49, inStock: true, isOnSale: false, type: "physical", logo: "W" },
      { store: "Amazon", price: 1.63, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Target", price: 1.99, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "CVS", price: 2.19, inStock: true, isOnSale: false, type: "physical", logo: "CV" },
      { store: "Airport/Stadium", price: 3.99, inStock: true, isOnSale: false, type: "physical", logo: "VN" },
    ],
    shrinkflationSummary: "5% smaller and 34% more expensive. A double hit on one of America's most iconic candy bars.",
    totalPriceIncrease: 34,
    totalSizeReduction: 5,
  },
  {
    id: "8",
    barcode: "072250013207",
    name: "Hellmann's Mayonnaise",
    brand: "Unilever",
    category: "Condiments",
    image: "🟡",
    priceHistory: [
      { date: "Jan 2019", price: 5.49, size: "30 oz", sizeOz: 30 },
      { date: "May 2021", price: 5.49, size: "28 oz", sizeOz: 28, tactic: "size_reduction", note: "Jar got 2oz smaller, same look" },
      { date: "Feb 2022", price: 6.29, size: "28 oz", sizeOz: 28, tactic: "price_increase" },
      { date: "Sep 2022", price: 7.49, size: "28 oz", sizeOz: 28, tactic: "price_increase" },
      { date: "Mar 2023", price: 7.99, size: "28 oz", sizeOz: 28, tactic: "price_increase" },
      { date: "Nov 2023", price: 7.99, size: "26 oz", sizeOz: 26, tactic: "size_reduction", note: "Shrank again — now 4oz less than 2019" },
      { date: "Apr 2024", price: 8.49, size: "26 oz", sizeOz: 26, tactic: "price_increase", note: "Current — 13% less mayo, 55% more expensive" },
    ],
    storePrices: [
      { store: "Walmart", price: 7.24, inStock: true, isOnSale: false, type: "physical", logo: "W" },
      { store: "Amazon", price: 7.49, inStock: true, isOnSale: false, type: "online", logo: "A" },
      { store: "Costco", price: 13.79, inStock: true, isOnSale: false, type: "physical", logo: "C" },
      { store: "Kroger", price: 7.99, inStock: true, isOnSale: true, salePrice: 6.49, type: "physical", logo: "K" },
      { store: "Target", price: 8.49, inStock: true, isOnSale: false, type: "physical", logo: "T" },
      { store: "Whole Foods", price: 9.99, inStock: true, isOnSale: false, type: "physical", logo: "WF" },
    ],
    shrinkflationSummary: "13% less mayo at 55% more cost. One of the clearest examples of companies using jar redesigns to hide shrinkflation.",
    totalPriceIncrease: 55,
    totalSizeReduction: 13,
  },
];

export const CATEGORIES = ["All", "Snacks", "Beverages", "Cereal", "Cookies", "Candy", "Condiments", "Household"];

export const TACTIC_LABELS: Record<InflationTactic, string> = {
  price_increase: "Price Hike",
  size_reduction: "Shrinkflation",
  quality_reduction: "Quality Drop",
  reformulation: "Recipe Change",
  hidden_fee: "Hidden Fee",
};

export const TACTIC_COLORS: Record<InflationTactic, string> = {
  price_increase: "#D93025",
  size_reduction: "#C07800",
  quality_reduction: "#D14D00",
  reformulation: "#6B3FA0",
  hidden_fee: "#B5000F",
};

export function getProductByBarcode(barcode: string): Product | undefined {
  return PRODUCTS.find((p) => p.barcode === barcode);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
