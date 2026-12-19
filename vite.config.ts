// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Supply the verified database UUID only on the Cloudflare production build.
const databaseId = process.env["SHOWROOM_D1_ID"] ?? "f1bcac85-c2bb-419d-9504-42ba995153c0";
const workerName = process.env["SHOWROOM_WORKER_NAME"] ?? "abou-diwan-auto-market";
if (
  (databaseId || workerName) &&
  (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(databaseId ?? "") || !workerName)
)
  throw new Error("Set SHOWROOM_WORKER_NAME and a valid SHOWROOM_D1_ID together");
const wrangler = {
  name: workerName,
  keep_vars: true,
  vars: { SHOWROOM_STORAGE: "d1" },
  d1_databases: [{ binding: "DB", database_name: "joseph", database_id: databaseId }],
  r2_buckets: [{ binding: "MEDIA", bucket_name: "joseph" }],
};

const cloudflare = { nodeCompat: true, wrangler };
export default defineConfig({
  ...(databaseId ? { nitro: { preset: "cloudflare-module", cloudflare } } : {}),
  vite: { define: { "import.meta.env.SHOWROOM_D1_REQUIRED": JSON.stringify(!!databaseId) } },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
