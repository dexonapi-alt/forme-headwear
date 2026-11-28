import { createFileRoute } from "@tanstack/react-router";

import { StoreShell } from "@/components/store-shell";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "Privacy",
      "How FORME HEADWEAR handles cart state, checkout, and local browser previews.",
    ),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <StoreShell>
      <section className="page-width pt-12 pb-24">
        <span className="eyebrow">HERE TO HELP</span>
        <h1 className="page-title mt-3">Privacy.</h1>

        <div className="mt-12 max-w-2xl divide-y border-y text-xs leading-6">
          <div className="py-7">
            <h2 className="text-base font-medium">Shopping Bag Persistence</h2>
            <p className="mt-2 text-muted-foreground">
              Your bag ID and current line items are stored locally in your browser under{" "}
              <code className="font-mono">forme-shopify-cart</code> so your selection persists
              between visits and stays synchronized with Shopify.
            </p>
          </div>
          <div className="py-7">
            <h2 className="text-base font-medium">Checkout Processing</h2>
            <p className="mt-2 text-muted-foreground">
              When you proceed to checkout, you are directed to Shopify&apos;s hosted checkout
              environment, which handles shipping address entry and payment authorization according
              to your store configuration.
            </p>
          </div>
          <div className="py-7">
            <h2 className="text-base font-medium">Customer Story Previews</h2>
            <p className="mt-2 text-muted-foreground">
              Any video or poster image uploaded through the community preview controls remains
              strictly temporary in your current browser session and is not uploaded or published.
            </p>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
