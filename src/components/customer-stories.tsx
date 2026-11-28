import { useEffect, useRef, useState } from 'react';
import { Play, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
type Story = { video: string; poster: string; caption: string };
function StorySlot({ index, edit }: { index: number; edit: boolean }) {
 const [story,setStory] = useState<Story>({ video: '',poster: '',caption: '' }); const urls = useRef<string[]>([]);
 useEffect(() => () => { urls.current.forEach(url => URL.revokeObjectURL(url)); },[]);
 const upload = (file: File | undefined,kind: 'video' | 'poster') => { if (!file || !file.type.startsWith(kind === 'video' ? 'video/' : 'image/')) return; const url = URL.createObjectURL(file); urls.current.push(url); setStory(s => ({ ...s,[kind]: url })); };
 return <article><div className={`story-frame ${['sage','','charcoal','clay'][index] || ''}`}>
  {story.video ? <video src={story.video} poster={story.poster || undefined} controls playsInline preload="metadata" aria-label={`Customer video preview ${index+1}`}/> : story.poster ? <img src={story.poster} alt={`Customer story poster preview ${index+1}`}/> : <><span className="frame-index">FORME / 0{index+1}</span><span className="frame-play"><Play strokeWidth={1}/></span><span className="frame-label">YOUR STORY, COMING SOON.</span></>}
 </div><p className="mt-4 text-xs">{story.caption || 'Customer story placeholder'}</p><p className="mt-1 text-[10px] text-muted-foreground">{story.video || story.poster ? 'LOCAL PREVIEW · NOT PUBLISHED' : 'AWAITING REAL COMMUNITY CONTENT'}</p>
 {edit && <div className="mt-4 space-y-3"><label className="block text-xs">Video<input className="mt-1 block w-full text-[10px]" type="file" accept="video/*" aria-label={`Replace video ${index+1}`} onChange={e => upload(e.target.files?.[0],'video')}/></label><label className="block text-xs">Poster image<input className="mt-1 block w-full text-[10px]" type="file" accept="image/*" aria-label={`Replace poster ${index+1}`} onChange={e => upload(e.target.files?.[0],'poster')}/></label><input className="field text-xs" aria-label={`Caption ${index+1}`} placeholder="Approved caption or customer quote" value={story.caption} onChange={e => setStory(s => ({ ...s,caption: e.target.value }))}/></div>}
 </article>;
}
export function CustomerStories() {
 const [edit,setEdit] = useState(false);
 return <section className="page-width py-16"><div className="section-heading"><div><span className="eyebrow">THE PEOPLE. THE EVERYDAY.</span><h2>In good company.</h2></div><Button variant="ghost" size="sm" onClick={() => setEdit(!edit)}>{edit ? <X/> : <Upload/>}{edit ? 'Close' : 'Preview your stories'}</Button></div><p className="mb-7 max-w-lg text-xs leading-6 text-muted-foreground">Real people. Their own perspective. This space is reserved for genuine customer videos — no made-up stories.</p>
 {edit && <p className="mb-6 border-l-2 border-foreground pl-3 text-xs text-muted-foreground">Files and captions are temporary previews in this browser. They are not saved or published.</p>}
 <div className="stories-grid">{[0,1,2,3].map(index => <StorySlot key={index} index={index} edit={edit}/>)}</div></section>;
}
