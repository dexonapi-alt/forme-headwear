import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact",
      "Get in touch with FORME HEADWEAR regarding sizing, orders, or studio inquiries.",
    ),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  return (
    <StoreShell>
      <section className="page-width pt-12 pb-24">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <span className="eyebrow">HERE TO HELP</span>
            <h1 className="page-title mt-3">Contact.</h1>
            <p className="mt-5 max-w-md text-xs leading-6 text-muted-foreground">
              Questions on crown fit, fabric care, or an active order? Leave a note below or reach
              out through our studio desk.
            </p>
            <div className="mt-10 space-y-4 border-t pt-8 text-xs">
              <div>
                <span className="eyebrow text-muted-foreground">STUDIO LOCATION</span>
                <p className="mt-1">Manila, Philippines</p>
              </div>
              <div>
                <span className="eyebrow text-muted-foreground">INQUIRY HOURS</span>
                <p className="mt-1">Monday – Friday · 10:00 – 18:00 PHT</p>
              </div>
            </div>
          </div>

          <form
            className="space-y-5 border border-border bg-card p-8"
            onSubmit={(e) => {
              e.preventDefault();
              setStatus(
                "Inquiry messaging is not connected to an email backend yet. Your message has not been transmitted.",
              );
            }}
          >
            <div>
              <label htmlFor="contact-name" className="eyebrow mb-2 block">
                NAME
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="field text-xs"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="eyebrow mb-2 block">
                EMAIL
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="field text-xs"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="eyebrow mb-2 block">
                MESSAGE
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="field text-xs"
              />
            </div>
            <Button type="submit" variant="editorial" className="h-11 w-full">
              Send inquiry <ArrowRight />
            </Button>
            {status && (
              <p role="status" className="text-xs leading-5 text-muted-foreground">
                {status}
              </p>
            )}
          </form>
        </div>
      </section>
    </StoreShell>
  );
}
