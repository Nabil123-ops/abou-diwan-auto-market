import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { pages } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const base = new URL(request.url).origin;
        const { activeStore } = await import("@/cloudflare/store.server");
        const store = await activeStore();
        const { data, error } = store
          ? {
              data: (
                await store.DB.prepare(
                  "SELECT slug FROM products WHERE status IN ('available','reserved','sold')",
                ).all<{ slug: string }>()
              ).results,
              error: null,
            }
          : await supabase.from("products").select("slug").neq("status", "draft");
        if (error)
          return new Response("Sitemap temporarily unavailable", {
            status: 503,
            headers: { "Retry-After": "300" },
          });
        const paths = [
          ...Object.keys(pages),
          ...data.map((p) => "/inventory/" + encodeURIComponent(p.slug)),
        ];
        const xml = paths.map((path) => "<url><loc>" + base + path + "</loc></url>").join("\n");
        return new Response(
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            xml +
            "\n</urlset>",
          {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=300, s-maxage=900",
            },
          },
        );
      },
    },
  },
});
