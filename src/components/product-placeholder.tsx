import { cn } from '@/lib/utils';
export function ProductPlaceholder({ title, type, color, angle = 'Front view', className }: { title: string; type: string; color?: string; angle?: string; className?: string }) {
 const index = ['EVERYDAY 01','WASHED FORM','STRUCTURE 06','AIRFRAME','FIELD 05','PACE'].indexOf(title) + 1;
 return <div className={cn('product-placeholder',className)} aria-label={`${title}, ${angle}, photography placeholder`}>
  <div className="placeholder-top"><span>F / {String(index).padStart(2,'0')}</span><span>{angle}</span></div>
  <div className="placeholder-center"><span className="placeholder-number">{String(index).padStart(2,'0')}</span><span className="placeholder-type">{type}</span></div>
  <div className="placeholder-bottom"><span>PHOTOGRAPHY PENDING</span><span>{color || 'FORME HEADWEAR'}</span></div>
 </div>;
}
