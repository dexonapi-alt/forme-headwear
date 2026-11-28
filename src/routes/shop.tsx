import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

import { Newsletter } from "@/components/newsletter";
import { ProductCard } from "@/components/product-card";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";
import { filterProducts, productsOptions } from "@/lib/shopify";

type ShopSearch = {
  q?: string;
  category?: string;
  sort?: string;
};

const CATEGORIES = ["All headwear", "Six-panel", "Dad cap", "Snapback", "Trucker"];

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["category"] === "string" ? { category: search["category"] } : {}),
    ...(typeof search["sort"] === "string" ? { sort: search["sort"] } : {}),
  }),
  head: () =>
    pageHead(
      "Shop All Headwear",
      "Explore all six FORME HEADWEAR silhouettes across six-panel, dad cap, snapback, trucker, five-panel, and performance styles.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions),
  component: ShopPage,
});

function ShopPage() {
  const initialProducts = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    ...productsOptions,
    initialData: initialProducts,
  });

  const [query, setQuery] = useState(searchParams.q ?? "");
  const category = searchParams.category || "All headwear";
  const sort = searchParams.sort || "featured";

  useEffect(() => {
    setQuery(searchParams.q ?? "");
  }, [searchParams.q]);

  const filtered = filterProducts(products, category, sort, query);

  const updateParams = (patch: ShopSearch) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        ...patch,
      }),
      replace: true,
    });
  };

  const resetFilters = () => {
    setQuery("");
    void navigate({ search: {}, replace: true });
  };

  return (
    <StoreShell>
      <section className="page-width pt-12 pb-20">
        <span className="eyebrow">COLLECTION 01 · FULL ARCHIVE</span>
        <h1 className="page-title mt-3">All headwear.</h1>
        <p className="mt-4 max-w-md text-xs leading-6 text-muted-foreground">
          Four considered silhouettes spanning washed cotton twill, relaxed dad caps, structured
          snapbacks, and breathable mesh truckers.
        </p>

        <div className="collection-toolbar">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by silhouette"
          >
            {CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateParams({ category: item })}
                  className={`cursor-pointer whitespace-nowrap px-3.5 py-2 text-xs transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground hover:bg-secondary"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 text-muted-foreground"
              />
              <input
                type="search"
                aria-label="Search headwear"
                placeholder="Search silhouettes..."
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  updateParams({ q: next });
                }}
                className="field h-9 w-52 pl-8 pr-8 text-xs"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    updateParams({ q: "" });
                  }}
                  className="absolute right-2.5 text-muted-foreground hover:text-foreground"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              aria-label="Sort headwear"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="field h-9 w-auto pr-8 text-xs"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="name">Alphabetical: A–Z</option>
            </select>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between text-xs text-muted-foreground">
          <span className="tabular-nums">
            Showing {filtered.length} of {products.length} pieces
          </span>
          {(category !== "All headwear" || query || sort !== "featured") && (
            <button type="button" onClick={resetFilters} className="underline underline-offset-4">
              Reset filters
            </button>
          )}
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
            <p>We could not connect to the store catalog. Please try again.</p>
            <Button variant="editorial" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-catalog">
            <h3>No headwear matches your filter.</h3>
            <p>Try clearing your search or selecting another silhouette category.</p>
            <Button variant="editorial" onClick={resetFilters}>
              Show all headwear
            </Button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      <Newsletter />
    </StoreShell>
  );
}
