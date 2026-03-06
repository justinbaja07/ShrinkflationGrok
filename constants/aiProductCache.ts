import AsyncStorage from "@react-native-async-storage/async-storage";
import { Product } from "./products";

const AI_CACHE_KEY = "shrink_alert_ai_products";

const memoryCache = new Map<string, Product>();

export async function loadAICache() {
  try {
    const raw = await AsyncStorage.getItem(AI_CACHE_KEY);
    if (raw) {
      const items: Product[] = JSON.parse(raw);
      items.forEach((p) => memoryCache.set(p.id, p));
    }
  } catch (e) {}
}

export function getAIProduct(id: string): Product | undefined {
  return memoryCache.get(id);
}

export async function storeAIProduct(product: Product) {
  memoryCache.set(product.id, product);
  try {
    const all = Array.from(memoryCache.values());
    await AsyncStorage.setItem(AI_CACHE_KEY, JSON.stringify(all));
  } catch (e) {}
}
