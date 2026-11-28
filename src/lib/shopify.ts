import { queryOptions } from '@tanstack/react-query';

const DOMAIN = 'screenshot-perfect-91-9xexc-u08c010n.myshopify.com';
const TOKEN = '99351a842a10ac8948054494b7b0c7c4';
export type Money = { amount: string; currencyCode: string };
export type Variant = { id: string; title: string; price: Money; availableForSale: boolean; selectedOptions: { name: string; value: string }[] };
export type Product = { id: string; title: string; handle: string; description: string; productType: string; tags: string[]; priceRange: { minVariantPrice: Money }; images: { nodes: { url: string; altText: string | null }[] }; variants: { nodes: Variant[] }; options: { name: string; values: string[] }[] };
export type CartLine = { id: string; quantity: number; merchandise: Variant & { product: { title: string; handle: string; featuredImage: { url: string; altText: string | null } | null } } };
export type Cart = { id: string; checkoutUrl: string; totalQuantity: number; lines: { nodes: CartLine[] }; cost: { subtotalAmount: Money; totalAmount: Money } };
export async function storefrontApiRequest<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch(`https://${DOMAIN}/api/2026-10/graphql.json`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  if (response.status === 402) throw new Error('Shopify access is unavailable. Check your store’s billing in Shopify admin.');
  if (!response.ok) throw new Error('The store could not be reached. Please try again.');
  const result = await response.json() as { data?: T; errors?: { message: string }[] };
  if (result.errors?.length) throw new Error(result.errors.map(e => e.message).join(', '));
  if (!result.data) throw new Error('The store returned no data. Please try again.');
  return result.data;
}
const LOCAL_PRODUCT_IMAGES: Record<string, { url: string; altText: string | null }[]> = {
  'everyday-01': [
    { url: '/images/products/everyday-01/main.png', altText: 'EVERYDAY 01 six-panel cap in black cotton twill, front view' },
    { url: '/images/products/everyday-01/front.png', altText: 'EVERYDAY 01 six-panel cap in black cotton twill, three-quarter view' },
    { url: '/images/products/everyday-01/rear.png', altText: 'EVERYDAY 01 six-panel cap in black cotton twill, rear strap and buckle' },
    { url: '/images/products/everyday-01/detail.png', altText: 'EVERYDAY 01 six-panel cap, cotton twill weave and stitching detail' },
  ],
  'washed-form': [
    { url: '/images/products/washed-form/main.png', altText: 'WASHED FORM relaxed dad cap in faded black washed cotton, front view' },
    { url: '/images/products/washed-form/side.png', altText: 'WASHED FORM relaxed dad cap in faded black washed cotton, side profile' },
    { url: '/images/products/washed-form/rear.png', altText: 'WASHED FORM relaxed dad cap in faded black washed cotton, rear strap and buckle' },
    { url: '/images/products/washed-form/detail.png', altText: 'WASHED FORM relaxed dad cap, faded black cotton twill and brim stitching detail' },
  ],
  'structure-06': [
    { url: '/images/products/structure-06/main.png', altText: 'STRUCTURE 06 flat-brim snapback cap in black twill, front view' },
    { url: '/images/products/structure-06/side.png', altText: 'STRUCTURE 06 flat-brim snapback cap in black twill, side profile' },
    { url: '/images/products/structure-06/rear.png', altText: 'STRUCTURE 06 flat-brim snapback cap in black twill, rear snap closure' },
    { url: '/images/products/structure-06/detail.png', altText: 'STRUCTURE 06 flat-brim snapback cap, structured twill crown and flat visor detail' },
  ],
  airframe: [
    { url: '/images/products/airframe/main.png', altText: 'AIRFRAME trucker cap in black twill and cream mesh, front view' },
    { url: '/images/products/airframe/side.png', altText: 'AIRFRAME trucker cap in black twill and cream mesh, side profile' },
    { url: '/images/products/airframe/rear.png', altText: 'AIRFRAME trucker cap in cream breathable mesh with rear snap closure' },
    { url: '/images/products/airframe/detail.png', altText: 'AIRFRAME trucker cap, black twill front and cream mesh seam detail' },
  ],
};

export const DEFAULT_COLORS: Record<string, string> = {
  'everyday-01': 'Black',
  'washed-form': 'Faded Black',
  'structure-06': 'Black',
  airframe: 'Black/Cream',
};

export function getLocalProductImages(handle: string) {
  return LOCAL_PRODUCT_IMAGES[handle] ?? [];
}

export function getDefaultColor(product: Product): string {
  return (
    DEFAULT_COLORS[product.handle] ??
    product.options.find((o) => o.name === 'Color')?.values[0] ??
    ''
  );
}

export function enrichProduct(product: Product): Product {
  const localImages = getLocalProductImages(product.handle);
  const defaultColor = DEFAULT_COLORS[product.handle];

  const variants = defaultColor
    ? {
        nodes: product.variants.nodes.map((variant) => {
          const color =
            variant.selectedOptions.find((opt) => opt.name === 'Color')?.value ?? variant.title;
          const isDefault = color === defaultColor;
          return isDefault ? variant : { ...variant, availableForSale: false };
        }),
      }
    : product.variants;

  return {
    ...product,
    images: product.images.nodes.length > 0 || !localImages.length ? product.images : { nodes: localImages },
    variants,
  };
}

const PRODUCT_ORDER = ['everyday-01', 'washed-form', 'structure-06', 'airframe'];
const ACTIVE_HANDLES = new Set(PRODUCT_ORDER);

function sortCatalog(products: Product[]): Product[] {
  return products
    .filter((p) => ACTIVE_HANDLES.has(p.handle))
    .sort((a, b) => PRODUCT_ORDER.indexOf(a.handle) - PRODUCT_ORDER.indexOf(b.handle));
}

const PRODUCT_FIELDS = `id title handle description productType tags priceRange { minVariantPrice { amount currencyCode } } images(first: 10) { nodes { url altText } } variants(first: 100) { nodes { id title price { amount currencyCode } availableForSale selectedOptions { name value } } } options { name values }`;
export const productsOptions = queryOptions({
  queryKey: ['shopify', 'products'],
  queryFn: async () => {
    const data = await storefrontApiRequest<{ products: { nodes: Product[] } }>(`query { products(first: 100) { nodes { ${PRODUCT_FIELDS} } } }`);
    return sortCatalog(data.products.nodes.map(enrichProduct));
  },
  staleTime: 60_000,
});
export const productOptions = (handle: string) =>
  queryOptions({
    queryKey: ['shopify', 'product', handle],
    queryFn: async () => {
      if (!ACTIVE_HANDLES.has(handle)) return null;
      const data = await storefrontApiRequest<{ product: Product | null }>(`query($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`, { handle });
      return data.product ? enrichProduct(data.product) : null;
    },
    staleTime: 60_000,
  });
const CART_FIELDS = `id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } lines(first: 100) { nodes { id quantity merchandise { ... on ProductVariant { id title price { amount currencyCode } availableForSale selectedOptions { name value } product { title handle featuredImage { url altText } } } } } }`;
export const readCart = async (id: string) => (await storefrontApiRequest<{ cart: Cart | null }>(`query($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`, { id })).cart;
export async function mutateCart(action: 'cartCreate' | 'cartLinesAdd' | 'cartLinesUpdate' | 'cartLinesRemove', variables: Record<string, unknown>): Promise<Cart> {
  const definitions = { cartCreate: '$input: CartInput!', cartLinesAdd: '$cartId: ID!, $lines: [CartLineInput!]!', cartLinesUpdate: '$cartId: ID!, $lines: [CartLineUpdateInput!]!', cartLinesRemove: '$cartId: ID!, $lineIds: [ID!]!' };
  const args = { cartCreate: 'input: $input', cartLinesAdd: 'cartId: $cartId, lines: $lines', cartLinesUpdate: 'cartId: $cartId, lines: $lines', cartLinesRemove: 'cartId: $cartId, lineIds: $lineIds' };
  const data = await storefrontApiRequest<Record<string, { cart: Cart | null; userErrors: { message: string }[] }>>(`mutation(${definitions[action]}) { ${action}(${args[action]}) { cart { ${CART_FIELDS} } userErrors { message } } }`, variables);
  const payload = data[action];
  if (payload?.userErrors.length) throw new Error(payload.userErrors.map(e => e.message).join(', '));
  if (!payload?.cart) throw new Error('Cart not found. Please add your item again.');
  const url = new URL(payload.cart.checkoutUrl); url.searchParams.set('channel', 'online_store');
  return { ...payload.cart, checkoutUrl: url.toString() };
}
export function money(value: Money) { return new Intl.NumberFormat('en-PH', { style: 'currency', currency: value.currencyCode, maximumFractionDigits: 2 }).format(Number(value.amount)); }
export function filterProducts(products: Product[], category: string, sort: string, search = '') {
  const result = products.filter(p => (category === 'All headwear' || p.productType === category) && `${p.title} ${p.description}`.toLowerCase().includes(search.toLowerCase()));
  if (sort === 'price-asc') result.sort((a,b) => Number(a.priceRange.minVariantPrice.amount)-Number(b.priceRange.minVariantPrice.amount));
  if (sort === 'price-desc') result.sort((a,b) => Number(b.priceRange.minVariantPrice.amount)-Number(a.priceRange.minVariantPrice.amount));
  if (sort === 'name') result.sort((a,b) => a.title.localeCompare(b.title));
  return result;
}
