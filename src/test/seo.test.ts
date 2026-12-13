import { describe, it, expect, vi } from "vitest";
import { pageHead, listingHead, pages } from "@/lib/seo";

vi.mock("@tanstack/react-start/server", () => ({ getRequestUrl: () => new URL(location.href) }));

describe("Search metadata", () => {
  it("provides unique public titles and descriptions with local social previews", () => {
    const titles = new Set<string>(),
      descriptions = new Set<string>();
    for (const path of Object.keys(pages) as Array<keyof typeof pages>) {
      const head = pageHead(path);
      const [title, description] = pages[path];
      expect(head.meta).toContainEqual({ title });
      expect(head.meta).toContainEqual({ name: "description", content: description });
      expect(head.links).toContainEqual({ rel: "canonical", href: location.origin + path });
      expect(head.meta).toContainEqual({
        property: "og:image",
        content: location.origin + "/showroom/" + pages[path][2] + ".webp",
      });
      titles.add(title);
      descriptions.add(description);
    }
    expect(titles.size).toBe(Object.keys(pages).length);
    expect(descriptions.size).toBe(titles.size);
  });
  it("uses the configured location and phone on the contact page", () => {
    const head = pageHead("/contact", {
      maps: "https://maps.google.com/?q=33.857693,35.578510",
      phone: "+96100000000",
    });
    const graph = JSON.parse(head.scripts[0]!.children)["@graph"];
    expect(graph[1]).toMatchObject({
      "@type": "MotorcycleDealer",
      geo: { latitude: 33.857693, longitude: 35.57851 },
      telephone: "+96100000000",
    });
    expect(graph[2]).toMatchObject({
      "@type": "ContactPage",
      mainEntity: { "@id": graph[1]["@id"] },
    });
    expect(JSON.parse(head.scripts[1]!.children).itemListElement[1].item).toBe(
      location.origin + "/contact",
    );
  });
  it("marks sold bikes correctly and escapes listing content in JSON-LD", () => {
    const head = listingHead({
      title: "Test </script>",
      slug: "test",
      image: null,
      price: "$1,500",
      amount: 1500,
      status: "sold",
      condition: "Used",
      year: 2021,
      brand: null,
    });
    for (const s of head.scripts) expect(s.children).not.toContain("</script>");
    expect(JSON.parse(head.scripts[0]!.children).offers.availability).toBe(
      "https://schema.org/SoldOut",
    );
  });
});
