import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Newsletter } from "@/components/newsletter";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "Our Form",
      "The design perspective behind FORME HEADWEAR — clean proportions, considered textiles, and everyday permanence.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <StoreShell>
      <section className="page-width pt-12 pb-16">
        <span className="eyebrow">OUR FORM</span>
        <h1 className="page-title mt-3 max-w-3xl">Quiet structure for the everyday.</h1>
        <p className="mt-6 max-w-xl text-sm leading-7 text-muted-foreground">
          FORME HEADWEAR approaches daily caps as architectural objects: balanced crown depth,
          natural brim curvature, and muted textiles meant to age cleanly with regular wear.
        </p>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <div className="aspect-4/5 overflow-hidden bg-secondary">
            <img
              src="/images/campaigns/everyday-01/urban-campaign.png"
              alt="EVERYDAY 01 cap worn in concrete architectural setting"
              className="h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col justify-between gap-10">
            <div className="aspect-4/5 overflow-hidden bg-secondary">
              <img
                src="/images/campaigns/everyday-01/portrait-01.png"
                alt="Close-up portrait of EVERYDAY 01 six-panel cap"
                className="h-full w-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t pt-12 md:grid-cols-3">
          <div>
            <span className="eyebrow">01 · PROPORTION</span>
            <h2 className="mt-3 text-xl">Measured crown profiles</h2>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              From unstructured six-panel twill to structured flat-brim silhouettes, each block is
              patterned to sit naturally without excess volume.
            </p>
          </div>
          <div>
            <span className="eyebrow">02 · TEXTILE</span>
            <h2 className="mt-3 text-xl">Tactile, understated finishes</h2>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              Heavyweight washed cotton twill, enzyme-softened canvas, breathable mesh, and matte
              hardware keep focus on texture rather than loud graphics.
            </p>
          </div>
          <div>
            <span className="eyebrow">03 · ROTATION</span>
            <h2 className="mt-3 text-xl">Built for daily wear</h2>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              Neutral colorways — black, stone, olive, sand, and charcoal — integrate seamlessly
              across seasons and wardrobes.
            </p>
          </div>
        </div>

        <div className="mt-14">
          <Button variant="editorial" size="lg" asChild>
            <Link to="/shop">
              Explore Collection 01 <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
      <Newsletter />
    </StoreShell>
  );
}
