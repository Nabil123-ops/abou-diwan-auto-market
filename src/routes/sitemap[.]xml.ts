import { createFileRoute } from "@tanstack/react-router";
import { canonicalOrigin } from "@/lib/site-identity";
import { pages } from "@/lib/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const base = canonicalOrigin;
        const { activeStore } = await import("@/cloudflare/store.server");
        const store = await activeStore();
        const { results: data } = await store.DB.prepare(
          "SELECT slug, updated_at FROM products WHERE status IN ('available','reserved','sold')",
        ).all<{ slug: string; updated_at: string | null }>();
        const paths = [
          ...Object.keys(pages).map((path) => ({ path, lastmod: undefined })),
          ...data.map((p) => ({
            path: "/inventory/" + encodeURIComponent(p.slug),
            lastmod:
              p.updated_at && Number.isFinite(Date.parse(p.updated_at))
                ? new Date(p.updated_at).toISOString()
                : undefined,
          })),
        ];
        const xml = paths
          .map(
            ({ path, lastmod }) =>
              "<url><loc>" +
              base +
              path +
              "</loc>" +
              (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") +
              "</url>",
          )
          .join("\n");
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
