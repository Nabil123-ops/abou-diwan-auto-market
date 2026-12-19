import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { activeStore, products, categories, settings, product } from "./store.server";

// A null response indicates an unbound preview. A missing product has a distinct result.
export const readProducts = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return store ? products(store.DB) : null;
});
export const readCategories = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return store ? categories(store.DB) : null;
});
export const readSettings = createServerFn({ method: "GET" }).handler(async () => {
  const store = await activeStore();
  return store ? settings(store.DB) : null;
});
export const readProduct = createServerFn({ method: "GET" })
  .validator((slug: unknown) => z.string().max(512).parse(slug))
  .handler(async ({ data }) => {
    const store = await activeStore();
    return store ? { item: await product(store.DB, data) } : null;
  });
