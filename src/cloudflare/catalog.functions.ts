import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { activeStore, products, categories, settings, product } from "./store.server";

export const readProducts = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return products(store.DB);
});
export const readCategories = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return categories(store.DB);
});
export const readSettings = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return settings(store.DB);
});
export const readProduct = createServerFn({ method: "GET" })
  .validator((slug: unknown) => z.string().max(512).parse(slug))
  .handler(async ({ data }) => {
    const store = await activeStore();
    return { item: await product(store.DB, data) };
  });
