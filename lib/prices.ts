import { cache } from "react";
import { db } from "./db";
import { defaultChildPrices, defaultPrices, priceSpecialists, validPrices, type Prices, type PriceSpecialist } from "./prices-data";

export const getPrices = cache(async (specialist: PriceSpecialist = "adult"): Promise<Prices> => {
  const saved = await db().pricesContent.findUnique({ where: { id: priceSpecialists[specialist].id } });
  if (saved && validPrices(saved.content)) return saved.content;
  return specialist === "child" ? defaultChildPrices : defaultPrices;
});
