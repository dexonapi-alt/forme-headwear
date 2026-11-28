import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { CustomerStories } from "@/components/customer-stories";
import { Newsletter } from "@/components/newsletter";
import { ProductCard } from "@/components/product-card";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";
import { money, productsOptions } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Everyday Headwear",
      "FORME HEADWEAR — Contemporary everyday headwear led by the EVERYDAY 01 six-panel cap.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions),
  component: HomePage,
});

function HomePage() {
  const initialProducts = Route.useLoaderData();
  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    ...productsOptions,
    initialData: initialProducts,
  });
  const featured = products.find((p) => p.handle === "everyday-01") ?? products[0];

  return (
    <StoreShell>
      <section className="campaign">
        <img
          src="/images/campaigns/everyday-01/urban-campaign.png"
          alt="EVERYDAY 01 six-panel cap in washed black worn in an architectural urban setting"
          className="campaign-image"
          referrerPolicy="no-referrer"
        />
        <div className="campaign-note">
          <div>COLLECTION 01</div>
          <div>EVERYDAY 01 · SIX-PANEL</div>
          {featured && (
            <div className="tabular-nums">{money(featured.priceRange.minVariantPrice)}</div>
          )}
        </div>
        <div className="page-width campaign-content">
          <span className="eyebrow">COLLECTION 01 · NOW AVAILABLE</span>
          <h1>Good form, worn daily.</h1>
          <p>
            Clean, unstructured headwear built in washed cotton twill and quiet proportions. Led by
            the EVERYDAY 01 six-panel.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Button variant="campaign" size="lg" asChild>
              <Link to="/product/$handle" params={{ handle: "everyday-01" }}>
                Shop EVERYDAY 01 <ArrowRight />
              </Link>
            </Button>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 border-b border-primary-foreground pb-1 text-xs text-primary-foreground transition-opacity hover:opacity-75"
            >
              View all four silhouettes <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="page-width py-20">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE LINEUP</span>
            <h2>Considered silhouettes.</h2>
          </div>
          <Link to="/shop" className="text-link">
            Shop all headwear <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div className="product-grid" aria-busy="true">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="space-y-3">
                <div className="aspect-4/5 animate-pulse bg-secondary" />
                <div className="h-4 w-2/3 animate-pulse bg-secondary" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="empty-catalog">
            <h3>Catalog temporarily unavailable.</h3>
            <p>We could not load the headwear lineup right now. Please try again.</p>
            <Button variant="editorial" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-catalog">
            <h3>No headwear listed yet.</h3>
            <p>Check back soon for our upcoming silhouettes.</p>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="story-band">
        <div className="story-photo">
          <img
            src="/images/campaigns/everyday-01/portrait-01.png"
            alt="Portrait of EVERYDAY 01 six-panel cap worn outdoors"
            referrerPolicy="no-referrer"
          />
          <span className="eyebrow">EVERYDAY 01 · BLACK COTTON TWILL</span>
          <p className="mt-2 max-w-xs text-xs leading-relaxed opacity-85">
            Unstructured six-panel crown with tonal stitched eyelets and brushed metal strap
            closure.
          </p>
        </div>
        <div className="story-copy">
          <span className="eyebrow">OUR FORM</span>
          <h2>Built to settle in, not stand out.</h2>
          <p>
            FORME HEADWEAR begins with proportion: a low-profile crown that softens with wear,
            balanced brim curvature, and restrained hardware designed for everyday rotation.
          </p>
          <Link to="/about" className="text-link">
            Read our form <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <CustomerStories />
      <Newsletter />
    </StoreShell>
  );
}
