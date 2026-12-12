import { inquiryNumber } from "@/lib/site";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { IntroLoader } from "@/components/site/IntroLoader";
import { SavedBikes, SaveBike } from "@/components/site/SavedBikes";
import { validateFile, savePhotos } from "@/components/admin/media";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Showroom visits", () => {
  it("shows the intro again after a fresh visit and supports skipping", () => {
    const first = render(<IntroLoader />);
    fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));
    expect(screen.queryByRole("button", { name: "Skip intro" })).toBeNull();
    first.unmount();
    render(<IntroLoader />);
    expect(screen.getByRole("button", { name: "Skip intro" })).toBeInTheDocument();
  });
  it("saves a bike across visits and allows removing it", () => {
    const card = (
      <SavedBikes>
        <SaveBike id="a" title="Yamaha" />
      </SavedBikes>
    );
    const first = render(card);
    const button = () => screen.getByRole("button", { name: "Save Yamaha" });
    fireEvent.click(button());
    first.unmount();
    render(card);
    expect(button()).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button());
    expect(button()).toHaveAttribute("aria-pressed", "false");
  });
});

describe("Showroom photo handling", () => {
  it("rejects unsupported files and empty images before uploading", () => {
    expect(() => validateFile(new File(["svg"], "image.svg", { type: "image/svg+xml" }))).toThrow();
    expect(() => validateFile(new File([], "image.jpg", { type: "image/jpeg" }))).toThrow();
    expect(() =>
      validateFile(new File(["photo"], "image.webp", { type: "image/webp" })),
    ).not.toThrow();
  });
  it("keeps the chosen cover first and reuses uploaded photos on retry", async () => {
    const urls = await savePhotos(
      [
        { src: "preview", stored: "cover.webp", file: new File(["photo"], "x.jpg") },
        { src: "bike.jpg" },
      ],
      "products",
    );
    expect(urls).toEqual(["cover.webp", "bike.jpg"]);
  });
});

describe("Inquiry replies", () => {
  it("formats Lebanese mobile numbers and preserves international destinations", () => {
    expect(inquiryNumber("03 123 456")).toBe("9613123456");
    expect(inquiryNumber("71-123-456")).toBe("96171123456");
    expect(inquiryNumber("+961 81 123 456")).toBe("96181123456");
    expect(inquiryNumber("00 33 6 12 34 56 78")).toBe("33612345678");
  });
});
