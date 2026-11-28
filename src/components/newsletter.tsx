import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function Newsletter() {
 const [email,setEmail] = useState(''); const [message,setMessage] = useState('');
 return <section className="newsletter"><div className="page-width newsletter-inner">
  <div><span className="eyebrow">STAY IN THE LOOP</span><h2 className="mt-3">A little more FORME.</h2><p className="mt-3 text-xs text-muted-foreground">New collections. Everyday inspiration. Nothing extra.</p></div>
  <div className="w-full max-w-sm"><form className="newsletter-form" onSubmit={e => { e.preventDefault(); setMessage('Newsletter subscriptions are not open yet. Your email has not been saved.'); }}>
   <input type="email" required aria-label="Email address" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)}/><Button type="submit" variant="ghost" size="icon" className="self-center" aria-label="Subscribe to newsletter"><ArrowRight/></Button>
  </form>{message && <p role="status" className="mt-3 text-xs text-muted-foreground">{message}</p>}</div>
 </div></section>;
}
