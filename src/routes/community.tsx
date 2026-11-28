import { createFileRoute } from "@tanstack/react-router";

import { CustomerStories } from "@/components/customer-stories";
import { Newsletter } from "@/components/newsletter";
import { StoreShell } from "@/components/store-shell";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/community")({
  head: () => pageHead("The Community", "Real people and everyday perspectives in FORME HEADWEAR."),
  component: CommunityPage,
});

function CommunityPage() {
  return (
    <StoreShell>
      <section className="page-width pt-12">
        <span className="eyebrow">THE COMMUNITY</span>
        <h1 className="page-title mt-3 max-w-2xl">Good form in good company.</h1>
        <p className="mt-4 max-w-lg text-xs leading-6 text-muted-foreground">
          Headwear in motion — everyday moments and natural perspectives, worn without ceremony.
        </p>
      </section>
      <CustomerStories />
      <Newsletter />
    </StoreShell>
  );
}
