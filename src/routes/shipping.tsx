import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { StoreShell } from "@/components/store-shell";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/shipping")({
  head: () =>
    pageHead(
      "Shipping & Returns",
      "Delivery regions, checkout terms, and return guidance for FORME HEADWEAR.",
    ),
  component: ShippingPage,
});

function ShippingPage() {
  return (
    <StoreShell>
      <section className="page-width pt-12 pb-24">
        <span className="eyebrow">HERE TO HELP</span>
        <h1 className="page-title mt-3">Shipping & returns.</h1>

        <div className="mt-12 max-w-2xl divide-y border-y text-xs leading-6">
          <div className="py-7">
            <h2 className="text-base font-medium">Checkout & Rates</h2>
            <p className="mt-2 text-muted-foreground">
              All orders are priced in Philippine Pesos (PHP ₱). Shipping rates, taxes, and payment
              options are calculated directly during Shopify checkout based on your delivery address
              and active store settings.
            </p>
          </div>
          <div className="py-7">
            <h2 className="text-base font-medium">Dispatch & Packaging</h2>
            <p className="mt-2 text-muted-foreground">
              Headwear is packed in structured protective boxes to preserve crown profile and brim
              shape during transit.
            </p>
          </div>
          <div className="py-7">
            <h2 className="text-base font-medium">Returns & Exchanges</h2>
            <p className="mt-2 text-muted-foreground">
              Unworn items with original tags intact may be requested for return or exchange. Visit
              our{" "}
              <Link to="/contact" className="underline underline-offset-4">
                contact page
              </Link>{" "}
              for assistance with an order.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Link to="/shop" className="text-link">
            Return to shop <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </StoreShell>
  );
}
