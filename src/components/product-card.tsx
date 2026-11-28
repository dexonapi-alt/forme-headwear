import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { type Product, money } from '@/lib/shopify';
import { ProductPlaceholder } from './product-placeholder';
export function ProductCard({ product }: { product: Product }) {
 const image = product.images.nodes[0]; const alternate = product.images.nodes[1];
 return <article><Link to="/product/$handle" params={{ handle: product.handle }} className="product-link block">
  <div className="product-image">{image ? <><img src={image.url} alt={image.altText || product.title} loading="lazy"/>{alternate && <img className="alternate" src={alternate.url} alt={alternate.altText || `${product.title} alternate view`} loading="lazy"/>}</> : <ProductPlaceholder title={product.title} type={product.productType}/>}
  <span className="absolute right-4 top-4"><ArrowUpRight size={17}/></span></div>
  <div className="mt-4 flex justify-between gap-3"><h3 className="text-sm font-medium">{product.title}</h3><span className="text-xs">{money(product.priceRange.minVariantPrice)}</span></div>
  <div className="mt-1.5 flex justify-between gap-3 text-xs text-muted-foreground"><span>{product.productType}</span><span>{product.options.find(o => o.name === 'Color')?.values.length || 1} colors</span></div>
 </Link></article>;
}
