import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Minus, Plus } from "lucide-react";

import { Newsletter } from "@/components/newsletter";
import { ProductCard } from "@/components/product-card";
import { ProductPlaceholder } from "@/components/product-placeholder";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";
import { money, productOptions, productsOptions, type Product } from "@/lib/shopify";
import { useCartStore } from "@/stores/cart";

const PLACEHOLDER_ANGLES = ["Front view", "Side profile", "Rear strap", "Fabric detail"];

function getImageAngleLabel(url: string, idx: number): string {
  if (url.includes("/main.")) return "Main view";
  if (url.includes("/front.")) return "3/4 Front";
  if (url.includes("/side.")) return "Side profile";
  if (url.includes("/rear.")) return "Rear view";
  if (url.includes("/detail.")) return "Detail";
  return `View ${idx + 1}`;
}

export const Route = createFileRoute("/product/$handle")({
  head: ({ params }) =>
    pageHead(
      params.handle.replace(/-/g, " ").toUpperCase(),
      "Considered everyday headwear from FORME HEADWEAR.",
    ),
  loader: async ({ context, params }) => {
    const [product, allProducts] = await Promise.all([
      context.queryClient.ensureQueryData(productOptions(params.handle)),
      context.queryClient.ensureQueryData(productsOptions),
    ]);
    if (!product) throw notFound();
    return { product, allProducts };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { handle } = Route.useParams();
  const loaderData = Route.useLoaderData() as
    { product: Product; allProducts: Product[] } | undefined;
  const { data: product } = useQuery({
    ...productOptions(handle),
    ...(loaderData?.product ? { initialData: loaderData.product } : {}),
  });
  const { data: allProducts = [] } = useQuery({
    ...productsOptions,
    ...(loaderData?.allProducts ? { initialData: loaderData.allProducts } : {}),
  });
  const { add, busy, error } = useCartStore();

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [activeAngle, setActiveAngle] = useState(0);

  const colorOptions = product?.options.find((o) => o.name === "Color")?.values ?? [];

  useEffect(() => {
    setActiveAngle(0);
    setQuantity(1);
    const firstColor =
      product?.options.find((o) => o.name === "Color")?.values[0] ??
      product?.variants.nodes[0]?.title ??
      "";
    setSelectedColor(firstColor);
  }, [handle, product]);

  if (!product) {
    return (
      <StoreShell>
        <section className="page-width py-24 text-center">
          <h1 className="text-3xl">Piece not found.</h1>
          <p className="mt-3 text-xs text-muted-foreground">
            This headwear piece may have moved or is no longer listed.
          </p>
          <Button variant="editorial" className="mt-6" asChild>
            <Link to="/shop">Back to all headwear</Link>
          </Button>
        </section>
      </StoreShell>
    );
  }

  const activeColor = selectedColor || colorOptions[0] || "";
  const selectedVariant =
    product.variants.nodes.find((v) =>
      v.selectedOptions.some((opt) => opt.name === "Color" && opt.value === activeColor),
    ) ??
    product.variants.nodes.find((v) => v.title === activeColor) ??
    product.variants.nodes[0];

  const images = product.images.nodes;
  const activeImage = images[activeAngle] ?? images[0];
  const related = allProducts.filter((p) => p.handle !== product.handle).slice(0, 4);

  const handleAdd = async () => {
    if (!selectedVariant) return;
    await add(selectedVariant.id, quantity);
  };

  return (
    <StoreShell>
      <section className="page-width pt-8 pb-20">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-foreground">
            <ArrowLeft size={13} /> All headwear
          </Link>
          <span>/</span>
          <span>{product.productType}</span>
          <span>/</span>
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="detail-layout">
          <div>
            {images.length > 0 && activeImage ? (
              <>
                <div
                  className="overflow-hidden"
                  style={{
                    background:
                      (product.handle === "structure-06" || product.handle === "airframe") &&
                      !activeImage.url.includes("/detail.")
                        ? "#f2eae2"
                        : "var(--secondary)",
                  }}
                >
                  <img
                    src={activeImage.url}
                    alt={activeImage.altText || `${product.title} view ${activeAngle + 1}`}
                    data-angle={activeImage.url.includes("/side.") ? "side" : "default"}
                    className={`detail-image${
                      (product.handle === "structure-06" || product.handle === "airframe") &&
                      !activeImage.url.includes("/detail.")
                        ? " zoom-out"
                        : ""
                    }`}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="mt-4 grid grid-cols-4 gap-3">
                  {images.map((img, idx) => {
                    const label = getImageAngleLabel(img.url, idx);
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setActiveAngle(idx)}
                        aria-label={`View ${label}`}
                        aria-pressed={activeAngle === idx}
                        className={`cursor-pointer overflow-hidden border transition-opacity ${
                          activeAngle === idx
                            ? "border-foreground opacity-100"
                            : "border-border opacity-70 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.altText || `${product.title} thumbnail ${idx + 1}`}
                          className="aspect-square w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="block py-1.5 text-[10px] uppercase text-muted-foreground">
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <ProductPlaceholder
                  title={product.title}
                  type={product.productType}
                  {...(activeColor ? { color: activeColor } : {})}
                  angle={PLACEHOLDER_ANGLES[activeAngle] ?? "Front view"}
                  className="detail-image"
                />
                <div className="mt-4 grid grid-cols-4 gap-3">
                  {PLACEHOLDER_ANGLES.map((angle, idx) => (
                    <button
                      key={angle}
                      type="button"
                      onClick={() => setActiveAngle(idx)}
                      aria-pressed={activeAngle === idx}
                      className={`cursor-pointer border px-3 py-3 text-left text-[10px] uppercase transition-colors ${
                        activeAngle === idx
                          ? "border-foreground bg-secondary text-foreground"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="block font-medium">0{idx + 1}</span>
                      <span className="mt-1 block">{angle}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="lg:sticky lg:top-8 lg:self-start">
            <span className="eyebrow">{product.productType}</span>
            <h1 className="mt-3 text-4xl font-medium tracking-tight">{product.title}</h1>
            <p className="mt-3 text-lg tabular-nums">
              {money(selectedVariant?.price ?? product.priceRange.minVariantPrice)}
            </p>

            <p className="mt-6 text-xs leading-6 text-muted-foreground">{product.description}</p>

            {colorOptions.length > 0 && (
              <div className="mt-8 border-t pt-6">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="eyebrow">COLOR</span>
                  <span className="text-muted-foreground">
                    {activeColor}
                    {!selectedVariant?.availableForSale && " · Out of stock"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {colorOptions.map((color) => {
                    const variantForColor =
                      product.variants.nodes.find((v) =>
                        v.selectedOptions.some(
                          (opt) => opt.name === "Color" && opt.value === color,
                        ),
                      ) ?? product.variants.nodes.find((v) => v.title === color);
                    const isColorAvailable = variantForColor?.availableForSale ?? false;
                    return (
                      <button
                        key={color}
                        type="button"
                        data-color={color}
                        title={isColorAvailable ? color : `${color} (Currently out of stock)`}
                        aria-label={
                          isColorAvailable
                            ? `Select color ${color}`
                            : `Select color ${color}, currently out of stock`
                        }
                        aria-pressed={activeColor === color}
                        onClick={() => setSelectedColor(color)}
                        className={`swatch ${activeColor === color ? "selected" : ""} ${!isColorAvailable ? "unavailable" : ""}`}
                      />
                    );
                  })}
                </div>
                {colorOptions.length > 1 && (
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    {selectedVariant?.availableForSale
                      ? `${activeColor} is available — other colorways are currently out of stock.`
                      : `${activeColor} is currently out of stock. Select ${colorOptions[0]} to order.`}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 border-t pt-6">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="eyebrow">QUANTITY</span>
                <span className="text-muted-foreground">
                  {selectedVariant?.availableForSale ? "Available" : "Currently out of stock"}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 rounded-none"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!selectedVariant?.availableForSale || quantity <= 1 || busy}
                  >
                    <Minus size={14} />
                  </Button>
                  <span className="w-10 text-center text-xs tabular-nums">{quantity}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 rounded-none"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={!selectedVariant?.availableForSale || busy}
                  >
                    <Plus size={14} />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="editorial"
                  className="h-11 flex-1"
                  disabled={!selectedVariant?.availableForSale || busy}
                  onClick={() => void handleAdd()}
                >
                  {busy ? (
                    <Loader2 className="animate-spin" />
                  ) : selectedVariant?.availableForSale ? (
                    <>
                      Add to bag <ArrowRight />
                    </>
                  ) : (
                    "Out of stock"
                  )}
                </Button>
              </div>
              {error && (
                <p role="alert" className="mt-3 text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>

            <div className="mt-8 divide-y border-y text-xs">
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Silhouette</span>
                <span>{product.productType}</span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Sizing</span>
                <span>One size · Adjustable strap</span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-muted-foreground">Care</span>
                <Link to="/care" className="underline underline-offset-4">
                  Fit & care guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="page-width border-t py-16">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CONTINUE EXPLORING</span>
              <h2>More from Collection 01.</h2>
            </div>
            <Link to="/shop" className="text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <Newsletter />
    </StoreShell>
  );
}
