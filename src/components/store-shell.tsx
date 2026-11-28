import { Link } from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Menu, Minus, Plus, Search, ShoppingBag, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useCartStore } from '@/stores/cart';
import { useCartSync } from '@/hooks/use-cart-sync';
import { getLocalProductImages, money } from '@/lib/shopify';
function Bag() {
 const { cart,open,setOpen,busy,error,update,remove,sync } = useCartStore();
 useEffect(() => { if (open) void sync(); },[open,sync]);
 const checkoutHref = (() => {
  if (!cart?.checkoutUrl) return '';
  try {
   const url = new URL(cart.checkoutUrl);
   url.searchParams.set('channel','online_store');
   return url.toString();
  } catch {
   return cart.checkoutUrl;
  }
 })();
 return <Sheet open={open} onOpenChange={setOpen}><SheetContent className="bag-content"><SheetHeader><SheetTitle className="text-2xl">Your bag <span className="text-muted-foreground tabular-nums">({cart?.totalQuantity || 0})</span></SheetTitle><SheetDescription>Your everyday essentials.</SheetDescription></SheetHeader>
  {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
  <div className="flex-1 overflow-auto py-8">{!cart?.lines.nodes.length ? <div className="flex h-full flex-col items-center justify-center gap-5 text-center"><ShoppingBag size={38} strokeWidth={1}/><h3 className="text-2xl">A little room for good form.</h3><p className="text-sm text-muted-foreground">Your bag is currently empty.</p><Button variant="editorial" asChild onClick={() => setOpen(false)}><Link to="/shop">Explore headwear <ArrowRight/></Link></Button></div> : cart.lines.nodes.map(line => {
   const thumb = line.merchandise.product.featuredImage?.url || getLocalProductImages(line.merchandise.product.handle)[0]?.url;
   return <div key={line.id} className="flex gap-4 border-b py-5">
    <Link to="/product/$handle" params={{ handle: line.merchandise.product.handle }} onClick={() => setOpen(false)} className="flex h-24 w-20 shrink-0 items-center justify-center bg-secondary">{thumb ? <img className="h-full w-full object-cover" src={thumb} alt={line.merchandise.product.title} referrerPolicy="no-referrer"/> : <span className="text-lg font-semibold">F</span>}</Link>
    <div className="flex-1"><h3 className="text-sm">{line.merchandise.product.title}</h3><p className="mt-1 text-xs text-muted-foreground">{line.merchandise.title}</p><p className="mt-2 text-xs tabular-nums">{money(line.merchandise.price)}</p><div className="mt-3 flex items-center gap-1"><Button variant="outline" size="icon" className="h-7 w-7" aria-label={`Decrease ${line.merchandise.product.title} quantity`} disabled={busy} onClick={() => void update(line.id,line.quantity-1)}><Minus/></Button><span className="w-8 text-center text-xs tabular-nums">{line.quantity}</span><Button variant="outline" size="icon" className="h-7 w-7" aria-label={`Increase ${line.merchandise.product.title} quantity`} disabled={busy} onClick={() => void update(line.id,line.quantity+1)}><Plus/></Button></div></div>
    <Button variant="ghost" size="icon" aria-label={`Remove ${line.merchandise.product.title}`} disabled={busy} onClick={() => void remove(line.id)}><Trash2/></Button>
   </div>;
  })}</div>
  {!!cart?.lines.nodes.length && <div className="border-t pt-6"><div className="mb-3 flex justify-between"><span>Subtotal</span><span className="tabular-nums">{money(cart.cost.subtotalAmount)}</span></div><p className="mb-5 text-xs leading-5 text-muted-foreground">Shipping and taxes calculated at checkout. Payment acceptance depends on your Shopify payment settings.</p>{busy ? <Button variant="editorial" className="h-12 w-full" disabled><Loader2 className="animate-spin"/></Button> : <Button variant="editorial" className="h-12 w-full" asChild><a href={checkoutHref} target="_blank" rel="noopener noreferrer">Continue to Shopify checkout <ArrowRight/></a></Button>}</div>}
 </SheetContent></Sheet>;
}
export function StoreShell({ children }: { children: ReactNode }) {
 useCartSync();
 const [menu,setMenu] = useState(false); const count = useCartStore(s => s.cart?.totalQuantity || 0); const setOpen = useCartStore(s => s.setOpen);
 return <><div className="bg-primary py-2.5 text-center text-[9px] text-primary-foreground">EVERYDAY HEADWEAR. CONSIDERED BY FORME.</div>
  <header className="page-width site-header"><nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation"><Link to="/shop" className="nav-link" activeProps={{ className: 'nav-link active' }}>Shop all</Link><Link to="/new-arrivals" className="nav-link" activeProps={{ className: 'nav-link active' }}>New arrivals</Link></nav><Button className="md:hidden" size="icon" variant="ghost" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={20}/></Button>
  <Link to="/" className="wordmark" aria-label="FORME HEADWEAR home">FORME<small>HEADWEAR</small></Link>
  <nav className="flex items-center justify-end gap-5" aria-label="Secondary navigation"><Link to="/about" className="nav-link hidden lg:block">Our form</Link><Button variant="ghost" size="icon" className="hidden md:inline-flex" asChild aria-label="Search headwear"><Link to="/shop" search={{ q: '' }}><Search size={18}/></Link></Button><Button variant="ghost" className="gap-2 px-0 text-xs" aria-label={`Open bag (${count})`} onClick={() => setOpen(true)}><ShoppingBag size={17}/><span className="hidden sm:inline">Bag</span><span>({count})</span></Button></nav></header>
  <main>{children}</main>
  <footer className="page-width"><div className="footer-top"><div className="footer-brand"><Link to="/" className="footer-wordmark">FORME</Link><p className="mt-5 text-xs text-muted-foreground">Good form. Every day.</p></div><div className="footer-links"><span className="eyebrow mb-2">EXPLORE</span><Link to="/shop">All headwear</Link><Link to="/new-arrivals">New arrivals</Link><Link to="/about">Our form</Link><Link to="/community">The community</Link></div><div className="footer-links"><span className="eyebrow mb-2">HERE TO HELP</span><Link to="/contact">Contact</Link><Link to="/care">Fit & care</Link><Link to="/shipping">Shipping & returns</Link><Link to="/privacy">Privacy</Link></div></div><div className="footer-bottom"><span>© 2026 FORME HEADWEAR</span><span>CONSIDERED HEADWEAR. AN EVERYDAY POINT OF VIEW.</span><span>Philippines · PHP ₱</span></div></footer><Bag/>
  <Sheet open={menu} onOpenChange={setMenu}><SheetContent side="left"><SheetHeader><SheetTitle>FORME HEADWEAR</SheetTitle><SheetDescription>Everyday, considered.</SheetDescription></SheetHeader><nav className="mt-10 flex flex-col gap-6 text-xl" aria-label="Mobile navigation"><Link to="/shop" onClick={() => setMenu(false)}>Shop all</Link><Link to="/new-arrivals" onClick={() => setMenu(false)}>New arrivals</Link><Link to="/about" onClick={() => setMenu(false)}>Our form</Link><Link to="/community" onClick={() => setMenu(false)}>The community</Link></nav></SheetContent></Sheet>
 </>;
}
