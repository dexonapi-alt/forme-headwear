import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { StoreShell } from "@/components/store-shell";
import { pageHead } from "@/lib/metadata";

const SILHOUETTES = [
  {
    name: "EVERYDAY 01 · Six-panel",
    fit: "Low-to-mid unstructured crown with pre-curved brim and adjustable strap.",
    care: "Spot clean with cool water and mild soap; air dry away from direct heat.",
  },
  {
    name: "WASHED FORM · Dad cap",
    fit: "Soft, relaxed crown engineered for an easy, broken-in drape from day one.",
    care: "Hand wash gently in cold water; reshape crown while damp.",
  },
  {
    name: "STRUCTURE 06 · Snapback",
    fit: "Reinforced front panels and flat visor with classic snap closure.",
    care: "Brush away surface dust; spot clean only to preserve buckram structure.",
  },
  {
    name: "AIRFRAME · Trucker",
    fit: "Structured front with breathable rear mesh panels for warmer climates.",
    care: "Rinse lightly with cold water; air dry on a rounded form.",
  },
];

export const Route = createFileRoute("/care")({
  head: () =>
    pageHead("Fit & Care", "Silhouette guide and garment care instructions for FORME HEADWEAR."),
  component: CarePage,
});

function CarePage() {
  return (
    <StoreShell>
      <section className="page-width pt-12 pb-24">
        <span className="eyebrow">HERE TO HELP</span>
        <h1 className="page-title mt-3">Fit & care.</h1>
        <p className="mt-4 max-w-lg text-xs leading-6 text-muted-foreground">
          Each FORME silhouette is built to one-size adjustable proportions (approximately 55–61 cm
          head circumference).
        </p>

        <div className="mt-12 divide-y border-y">
          {SILHOUETTES.map((item) => (
            <div key={item.name} className="grid gap-6 py-7 md:grid-cols-3">
              <h2 className="text-base font-medium">{item.name}</h2>
              <div>
                <span className="eyebrow text-muted-foreground">FIT PROFILE</span>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.fit}</p>
              </div>
              <div>
                <span className="eyebrow text-muted-foreground">CARE</span>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.care}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link to="/shop" className="text-link">
            Browse all four silhouettes <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </StoreShell>
  );
}
