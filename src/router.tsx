import { QueryClient, dehydrate, hydrate } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Reuse only public storefront data on first paint. The header and the page
    // must read the same settings before React attaches event handlers.
    dehydrate: () => ({
      catalog: JSON.stringify(
        dehydrate(queryClient, {
          shouldDehydrateQuery: ({ queryKey, state }) =>
            state.status === "success" &&
            ["settings", "categories", "products", "product"].includes(String(queryKey[0])),
          shouldDehydrateMutation: () => false,
        }),
      ),
    }),
    hydrate: ({ catalog }) => hydrate(queryClient, JSON.parse(catalog)),
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
