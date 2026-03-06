import type { Express } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface RealProductInfo {
  name: string;
  brand: string;
  category: string;
  quantity: string;
}

function extractJSON(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1);
  }
  return text.trim();
}

async function lookupOpenFoodFacts(barcode: string): Promise<RealProductInfo | null> {
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`,
      { headers: { "User-Agent": "ShrinkAlert/1.0" } }
    );
    if (!res.ok) return null;
    const data = await res.json() as any;
    if (data.status !== 1 || !data.product) return null;
    const p = data.product;
    const name = p.product_name_en || p.product_name;
    if (!name) return null;
    const brand = p.brands?.split(",")[0]?.trim() || "";
    const quantity = p.quantity || "";
    const cats = (p.categories_en || p.categories || "").toLowerCase();
    let category = "Other";
    if (cats.includes("snack") || cats.includes("chip") || cats.includes("crisp")) category = "Snacks";
    else if (cats.includes("beverage") || cats.includes("drink") || cats.includes("soda") || cats.includes("juice") || cats.includes("water") || cats.includes("coffee") || cats.includes("tea")) category = "Beverages";
    else if (cats.includes("cereal") || cats.includes("breakfast")) category = "Cereal";
    else if (cats.includes("cookie") || cats.includes("biscuit")) category = "Cookies";
    else if (cats.includes("candy") || cats.includes("chocolate") || cats.includes("confection")) category = "Candy";
    else if (cats.includes("condiment") || cats.includes("sauce") || cats.includes("dressing") || cats.includes("ketchup")) category = "Condiments";
    else if (cats.includes("dairy") || cats.includes("milk") || cats.includes("cheese") || cats.includes("yogurt")) category = "Dairy";
    else if (cats.includes("frozen")) category = "Frozen";
    else if (cats.includes("household") || cats.includes("cleaning") || cats.includes("detergent")) category = "Household";
    else if (cats.includes("personal") || cats.includes("shampoo") || cats.includes("soap") || cats.includes("hygiene") || cats.includes("beauty") || cats.includes("cosmetic")) category = "Personal Care";
    else if (cats.includes("baby") || cats.includes("infant")) category = "Baby";
    else if (cats.includes("pet") || cats.includes("dog") || cats.includes("cat food")) category = "Pet";
    return { name, brand, category, quantity };
  } catch {
    return null;
  }
}

async function lookupUPCItemDB(barcode: string): Promise<RealProductInfo | null> {
  try {
    const res = await fetch(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`,
      { headers: { "User-Agent": "ShrinkAlert/1.0" } }
    );
    if (!res.ok) return null;
    const data = await res.json() as any;
    const item = data.items?.[0];
    if (!item || !item.title) return null;
    const cats = (item.category || "").toLowerCase();
    let category = "Other";
    if (cats.includes("snack") || cats.includes("chip")) category = "Snacks";
    else if (cats.includes("beverage") || cats.includes("drink")) category = "Beverages";
    else if (cats.includes("cereal")) category = "Cereal";
    else if (cats.includes("cookie")) category = "Cookies";
    else if (cats.includes("candy")) category = "Candy";
    else if (cats.includes("grocery") || cats.includes("food")) category = "Other";
    else if (cats.includes("household") || cats.includes("cleaning")) category = "Household";
    else if (cats.includes("health") || cats.includes("beauty") || cats.includes("personal")) category = "Personal Care";
    else if (cats.includes("pet")) category = "Pet";
    else if (cats.includes("baby")) category = "Baby";
    return { name: item.title, brand: item.brand || "", category, quantity: "" };
  } catch {
    return null;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {

  app.get("/api/product-lookup/:barcode", async (req, res) => {
    const { barcode } = req.params;

    let realInfo: RealProductInfo | null = null;

    realInfo = await lookupOpenFoodFacts(barcode);
    if (!realInfo) {
      realInfo = await lookupUPCItemDB(barcode);
    }

    const productName = realInfo ? `${realInfo.name}${realInfo.quantity ? ` (${realInfo.quantity})` : ""}` : null;
    const productBrand = realInfo?.brand || "";
    const productCategory = realInfo?.category || "Other";

    const systemPrompt = `You are a US consumer retail pricing expert who tracks shrinkflation and price increases. Output ONLY a raw JSON object — no markdown, no code fences, no explanation text before or after. The JSON must be complete and valid.`;

    const nameInstruction = productName
      ? `The product is: "${productName}" by "${productBrand || "unknown brand"}". Category: ${productCategory}.`
      : `The barcode is ${barcode}. You must identify the real product this barcode belongs to and use its actual name and brand.`;

    const userPrompt = `${nameInstruction}

Generate realistic US retail price and shrinkflation data for this product from 2019 to present.

Return this exact JSON (no extra text, just the object):
{"id":"${barcode}","barcode":"${barcode}","name":"ACTUAL_PRODUCT_NAME","brand":"ACTUAL_BRAND","category":"CATEGORY","shrinkflationSummary":"1-2 sentence plain English summary of price and size changes since 2019.","totalPriceIncrease":30,"totalSizeReduction":12,"priceHistory":[{"date":"Jan 2019","price":3.99,"size":"10 oz","sizeOz":10,"tactic":null,"note":null},{"date":"Mar 2021","price":4.29,"size":"9.5 oz","sizeOz":9.5,"tactic":"price_increase","note":"Supply chain pressures"},{"date":"Jun 2022","price":4.79,"size":"9.5 oz","sizeOz":9.5,"tactic":"price_increase","note":"Inflation peak"},{"date":"Jan 2023","price":4.79,"size":"9 oz","sizeOz":9,"tactic":"size_reduction","note":"Quietly reduced package size"},{"date":"Jan 2025","price":5.29,"size":"9 oz","sizeOz":9,"tactic":"price_increase","note":"Current price"}],"storePrices":[{"store":"Walmart","price":4.98,"inStock":true,"isOnSale":false,"salePrice":null,"type":"physical","logo":"W"},{"store":"Amazon","price":5.19,"inStock":true,"isOnSale":false,"salePrice":null,"type":"online","logo":"A"},{"store":"Target","price":5.49,"inStock":true,"isOnSale":false,"salePrice":null,"type":"physical","logo":"T"},{"store":"Kroger","price":5.49,"inStock":true,"isOnSale":false,"salePrice":null,"type":"physical","logo":"K"},{"store":"Costco","price":12.99,"inStock":true,"isOnSale":false,"salePrice":null,"type":"physical","logo":"C"}]}

Rules:
- IMPORTANT: Replace "ACTUAL_PRODUCT_NAME" with "${productName || "the real product name for barcode " + barcode}" and "ACTUAL_BRAND" with "${productBrand || "the real brand"}"
- category must be one of: Snacks, Beverages, Cereal, Cookies, Candy, Condiments, Household, Dairy, Meat, Produce, Frozen, Personal Care, Baby, Pet, Other
- tactic must be one of: price_increase, size_reduction, quality_reduction, reformulation, null
- Use realistic 2024-2025 US retail prices appropriate for this specific product type
- Size field should use appropriate units (oz, fl oz, ct, lb, g, ml, etc.) for the product
- Include 4-6 price history events
- Output ONLY the JSON object`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_completion_tokens: 2000,
      });

      const raw = response.choices[0]?.message?.content ?? "";
      if (!raw) {
        return res.status(500).json({ error: "Empty response from AI" });
      }

      const jsonStr = extractJSON(raw);
      const product = JSON.parse(jsonStr);

      if (!product.name || !product.priceHistory) {
        return res.status(500).json({ error: "Invalid product structure from AI" });
      }

      product.id = barcode;
      product.barcode = barcode;

      res.json({ product, source: "ai", resolvedName: productName });
    } catch (error) {
      console.error("Barcode lookup error:", error);
      res.status(500).json({ error: "Failed to look up product" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
