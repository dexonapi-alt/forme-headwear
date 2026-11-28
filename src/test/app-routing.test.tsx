import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CustomerStories } from "@/components/customer-stories";
import { enrichProduct, filterProducts, getLocalProductImages, type Product } from "@/lib/shopify";
import { EDITORIAL_STORIES } from "@/lib/stories";
import { routeTree } from "@/routeTree.gen";

const SAMPLE_PRODUCTS: Product[] = [
  "EVERYDAY 01:everyday-01:Six-panel:1290",
  "WASHED FORM:washed-form:Dad cap:1090",
  "STRUCTURE 06:structure-06:Snapback:1490",
  "AIRFRAME:airframe:Trucker:1190",
].map((row, idx) => {
  const [title = "", handle = "", productType = "", amount = "1000"] = row.split(":");
  return {
    id: `gid://shopify/Product/${idx + 1}`,
    title,
    handle,
    description: `${title} description`,
    productType,
    tags: ["new-arrivals"],
    priceRange: { minVariantPrice: { amount, currencyCode: "PHP" } },
    images: { nodes: [] },
    variants: { nodes: [] },
    options: [{ name: "Color", values: ["Black"] }],
  };
});

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    "/",
    "/shop",
    "/new-arrivals",
    "/product/everyday-01",
    "/about",
    "/community",
    "/contact",
    "/care",
    "/shipping",
    "/privacy",
  ])("matches %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Catalog helpers", () => {
  it("provides local studio angles for photographed silhouettes", () => {
    expect(getLocalProductImages("everyday-01").map((img) => img.url)).toEqual([
      "/images/products/everyday-01/main.png",
      "/images/products/everyday-01/front.png",
      "/images/products/everyday-01/rear.png",
      "/images/products/everyday-01/detail.png",
    ]);
    expect(getLocalProductImages("washed-form").map((img) => img.url)).toEqual([
      "/images/products/washed-form/main.png",
      "/images/products/washed-form/side.png",
      "/images/products/washed-form/rear.png",
      "/images/products/washed-form/detail.png",
    ]);
    expect(getLocalProductImages("structure-06").map((img) => img.url)).toEqual([
      "/images/products/structure-06/main.png",
      "/images/products/structure-06/side.png",
      "/images/products/structure-06/rear.png",
      "/images/products/structure-06/detail.png",
    ]);
    expect(getLocalProductImages("airframe").map((img) => img.url)).toEqual([
      "/images/products/airframe/main.png",
      "/images/products/airframe/side.png",
      "/images/products/airframe/rear.png",
      "/images/products/airframe/detail.png",
    ]);
  });

  it("filters and sorts the four-product headwear lineup", () => {
    expect(filterProducts(SAMPLE_PRODUCTS, "All headwear", "featured")).toHaveLength(4);
    expect(filterProducts(SAMPLE_PRODUCTS, "Six-panel", "featured").map((p) => p.handle)).toEqual([
      "everyday-01",
    ]);
    expect(filterProducts(SAMPLE_PRODUCTS, "All headwear", "price-asc")[0]?.handle).toBe(
      "washed-form",
    );
    expect(filterProducts(SAMPLE_PRODUCTS, "All headwear", "featured", "airframe")[0]?.handle).toBe(
      "airframe",
    );
  });

  it("marks only the default colorway as in stock and others out of stock", () => {
    const raw: Product = {
      ...SAMPLE_PRODUCTS[0]!,
      handle: "everyday-01",
      options: [{ name: "Color", values: ["Black", "Stone", "Navy"] }],
      variants: {
        nodes: ["Black", "Stone", "Navy"].map((color, idx) => ({
          id: `gid://shopify/ProductVariant/${idx + 1}`,
          title: color,
          price: { amount: "1290", currencyCode: "PHP" },
          availableForSale: true,
          selectedOptions: [{ name: "Color", value: color }],
        })),
      },
    };

    const enriched = enrichProduct(raw);
    expect(
      enriched.variants.nodes.map((v) => ({ title: v.title, available: v.availableForSale })),
    ).toEqual([
      { title: "Black", available: true },
      { title: "Stone", available: false },
      { title: "Navy", available: false },
    ]);
  });
});

describe("Editorial stories", () => {
  it("wires the four local portrait story videos in sequence", () => {
    expect(EDITORIAL_STORIES.map((story) => story.src)).toEqual([
      "/videos/stories/story-video-01.mp4",
      "/videos/stories/story-video-02.mp4",
      "/videos/stories/story-video-03.mp4",
      "/videos/stories/story-video-04.mp4",
    ]);
  });

  it("renders muted story videos with coordinated playback, audio toggle, and fallback", async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, "play", {
      configurable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, "pause", {
      configurable: true,
      value: pauseMock,
    });

    const { container } = render(<CustomerStories />);

    const videos = Array.from(container.querySelectorAll("video"));
    expect(videos).toHaveLength(4);
    expect(videos.every((v) => v.muted)).toBe(true);

    const playButtons = screen.getAllByRole("button", { name: /^Play story 02$/i });
    fireEvent.click(playButtons[0]!);
    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));

    const unmuteTwo = screen.getByRole("button", { name: /Unmute audio for story 02/i });
    fireEvent.click(unmuteTwo);
    expect(videos[1]!.muted).toBe(false);
    expect(videos[0]!.muted).toBe(true);

    fireEvent.error(videos[3]!);
    expect(screen.getByText(/Unable to load story video preview/i)).toBeInTheDocument();
  });
});
