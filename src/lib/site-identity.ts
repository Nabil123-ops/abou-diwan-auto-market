// The primary public domain stays consistent across HTML, sitemap and robots.
// Change the build variable when a verified custom domain becomes primary.
export const businessName = "ETS Joseph Abou Diwan";
export const businessAliases = [
  "Joseph Abou Diwan",
  "Ets. Joseph Abou Diwan",
  "Abou Diwan Auto Market",
];
export const canonicalOrigin = new URL(
  import.meta.env["VITE_SHOWROOM_CANONICAL_ORIGIN"] ||
    "https://abou-diwan-auto-market.joeest230.workers.dev",
).origin;
