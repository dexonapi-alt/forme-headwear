import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Newsletter } from "@/components/newsletter";
import { ProductCard } from "@/components/product-card";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";
import { money, productsOptions } from "@/lib/shopify";

export const Route = createFileRoute("/new-arrivals")({
  head: () =>
    pageHead(
      "New Arrivals",
      "Collection 01 new arrivals from FORME HEADWEAR, led by the EVERYDAY 01 six-panel cap.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions),
  component: NewArrivalsPage,
});

function NewArrivalsPage() {
  const initialProducts = Route.useLoaderData();
  const { data: products = [] } = useQuery({
    ...productsOptions,
    initialData: initialProducts,
  });
  const arrivals = products.filter((p) => p.tags.includes("new-arrivals"));
  const lineup = arrivals.length > 0 ? arrivals : products;
  const heroProduct = lineup.find((p) => p.handle === "everyday-01") ?? lineup[0];

  return (
    <StoreShell>
      <section className="page-width pt-12 pb-16">
        <span className="eyebrow">COLLECTION 01 · SEASONAL RELEASE</span>
        <h1 className="page-title mt-3">New arrivals.</h1>
        <p className="mt-4 max-w-lg text-xs leading-6 text-muted-foreground">
          Our inaugural four silhouettes, anchored by EVERYDAY 01 in washed black cotton twill.
        </p>

        {heroProduct && (
          <div className="mt-12 grid items-stretch gap-8 bg-secondary lg:grid-cols-2">
            <div className="relative min-h-[420px] overflow-hidden">
              <img
                src="/images/campaigns/everyday-01/portrait-01.png"
                alt="EVERYDAY 01 campaign portrait"
                className="h-full w-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col justify-between p-8 lg:p-14">
              <div>
                <span className="eyebrow">FEATURED RELEASE · 01</span>
                <h2 className="mt-3 text-4xl font-medium">{heroProduct.title}</h2>
                <p className="mt-2 text-sm tabular-nums text-muted-foreground">
                  {heroProduct.productType} · {money(heroProduct.priceRange.minVariantPrice)}
                </p>
                <p className="mt-6 max-w-md text-xs leading-6 text-muted-foreground">
                  {heroProduct.description}
                </p>
                <div className="mt-8 grid grid-cols-4 gap-3">
                  {[
                    { src: "/images/products/everyday-01/main.png", label: "Front" },
                    { src: "/images/products/everyday-01/front.png", label: "3/4" },
                    { src: "/images/products/everyday-01/rear.png", label: "Rear" },
                    { src: "/images/products/everyday-01/detail.png", label: "Twill" },
                  ].map((angle) => (
                    <Link
                      key={angle.src}
                      to="/product/$handle"
                      params={{ handle: heroProduct.handle }}
                      className="group block"
                    >
                      <div className="aspect-square overflow-hidden bg-background">
                        <img
                          src={angle.src}
                          alt={`EVERYDAY 01 ${angle.label} study`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="mt-1.5 block text-[10px] uppercase text-muted-foreground">
                        {angle.label}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mt-8">
                <Button variant="editorial" size="lg" asChild>
                  <Link to="/product/$handle" params={{ handle: heroProduct.handle }}>
                    View {heroProduct.title} <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="page-width pb-20">
        <div className="section-heading">
          <div>
            <span className="eyebrow">COLLECTION 01 LINEUP</span>
            <h2>All four pieces.</h2>
          </div>
          <Link to="/shop" className="text-link">
            Filter catalog <ArrowRight size={14} />
          </Link>
        </div>
        <div className="product-grid">
          {lineup.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <Newsletter />
    </StoreShell>
  );
}
