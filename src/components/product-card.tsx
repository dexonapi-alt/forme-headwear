import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { type Product, money } from '@/lib/shopify';
import { ProductPlaceholder } from './product-placeholder';
export function ProductCard({ product }: { product: Product }) {
 const image = product.images.nodes[0]; const alternate = product.images.nodes[1];
 const zoomOut = product.handle === 'structure-06' || product.handle === 'airframe';
 const totalColors = product.options.find(o => o.name === 'Color')?.values.length || 1;
 const availableColors = product.variants.nodes.filter(v => v.availableForSale).length;
 const colorLabel = totalColors > 1 && availableColors === 1 ? `1 of ${totalColors} in stock` : `${totalColors} ${totalColors === 1 ? 'color' : 'colors'}`;
 return <article><Link to="/product/$handle" params={{ handle: product.handle }} className="product-link block">
  <div className={`product-image${zoomOut ? ' zoom-out' : ''}`} data-handle={product.handle}>{image ? <><img src={image.url} alt={image.altText || product.title} loading="lazy" referrerPolicy="no-referrer"/>{alternate && <img className="alternate" src={alternate.url} alt={alternate.altText || `${product.title} alternate view`} loading="lazy" referrerPolicy="no-referrer"/>}</> : <ProductPlaceholder title={product.title} type={product.productType}/>}
  <span className="absolute right-4 top-4"><ArrowUpRight size={17}/></span></div>
  <div className="mt-4 flex justify-between gap-3"><h3 className="text-sm font-medium">{product.title}</h3><span className="text-xs tabular-nums">{money(product.priceRange.minVariantPrice)}</span></div>
  <div className="mt-1.5 flex justify-between gap-3 text-xs text-muted-foreground"><span>{product.productType}</span><span className="tabular-nums">{colorLabel}</span></div>
 </Link></article>;
}
