import {useEffect,useRef,useState} from "react";
import {loadPdfjs} from "@/lib/pdf-extract";
import type {PDFDocumentProxy,PDFDocumentLoadingTask} from "pdfjs-dist";
import {X,ZoomIn,ZoomOut,ChevronLeft,ChevronRight} from "lucide-react";

export function UploadedBookPdfViewer({url,name,onClose,onUseForLesson}:{url:string;name:string;onClose:()=>void;onUseForLesson?:()=>void}){
 const [pdf,setPdf]=useState<PDFDocumentProxy|null>(null);
 const [page,setPage]=useState(1),[pages,setPages]=useState(0),[zoom,setZoom]=useState(1);
 const [viewportSize,setViewportSize]=useState({width:0,height:0});
 const [loading,setLoading]=useState(true),[error,setError]=useState("");
 const canvas=useRef<HTMLCanvasElement>(null),scroller=useRef<HTMLDivElement>(null),wheelTarget=useRef(0),frame=useRef<number|null>(null);
 useEffect(()=>{let cancelled=false;let doc:PDFDocumentProxy|null=null;let loadingTask:PDFDocumentLoadingTask|undefined;setLoading(true);setError("");
  void (async()=>{const response=await fetch(url);if(!response.ok)throw new Error("The signed PDF link expired or the file could not be downloaded. Close this preview and try Open again.");const bytes=new Uint8Array(await response.arrayBuffer());const lib=await loadPdfjs();loadingTask=lib.getDocument({data:bytes});doc=await loadingTask.promise;if(cancelled){await loadingTask.destroy();return;}setPdf(doc);setPages(doc.numPages);setPage(1);})().catch(e=>{if(!cancelled)setError(e instanceof Error?e.message:"This PDF could not be opened.");}).finally(()=>{if(!cancelled)setLoading(false);});
  return()=>{cancelled=true;void loadingTask?.destroy().catch(()=>{});};
 },[url]);
 useEffect(()=>{const element=scroller.current;if(!element)return;const resize=()=>setViewportSize({width:element.clientWidth,height:element.clientHeight});const observer=new ResizeObserver(resize);observer.observe(element);resize();return()=>observer.disconnect();},[]);
 useEffect(()=>{let cancelled=false;let task:{cancel:()=>void}|undefined;if(!pdf||!canvas.current)return;
  void pdf.getPage(page).then(p=>{if(cancelled||!canvas.current)return;const natural=p.getViewport({scale:1});const fit=viewportSize.width&&viewportSize.height?Math.min((viewportSize.width-24)/natural.width,(viewportSize.height-24)/natural.height):1.1;const viewport=p.getViewport({scale:Math.max(.3,fit*zoom)});const target=canvas.current;target.width=Math.ceil(viewport.width);target.height=Math.ceil(viewport.height);target.style.width=viewport.width+"px";target.style.height=viewport.height+"px";const ctx=target.getContext("2d");if(!ctx)throw new Error("PDF canvas is unavailable.");const render=p.render({canvas:target,canvasContext:ctx,viewport});task=render;return render.promise;}).then(()=>{if(!cancelled){wheelTarget.current=0;scroller.current?.scrollTo({top:0,left:0,behavior:"auto"});}}).catch(e=>{if(!cancelled&&e?.name!=="RenderingCancelledException")setError("This PDF page could not be rendered.");});
  return()=>{cancelled=true;task?.cancel();};
 },[pdf,page,zoom,viewportSize]);
 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);
 function changeZoom(delta:number){setZoom(v=>Math.max(.5,Math.min(3,Math.round((v+delta)*100)/100)));}
 return <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-2 sm:p-5" role="dialog" aria-modal="true" aria-label={"PDF preview: "+name} onKeyDown={e=>{if(e.key==="Escape")onClose();if(e.key==="ArrowLeft")setPage(v=>Math.max(1,v-1));if(e.key==="ArrowRight")setPage(v=>Math.min(pages,v+1));}}>
  <section className="flex h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
   <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2"><strong className="min-w-0 flex-1 truncate text-sm">{name}</strong>{onUseForLesson&&<button type="button" onClick={onUseForLesson} className="rounded-md bg-sky-700 px-3 py-2 text-xs font-semibold text-white">Use this book for a lesson</button>}<button type="button" onClick={()=>changeZoom(-.15)} aria-label="Zoom out" className="rounded border p-1.5"><ZoomOut size={16}/></button><span className="min-w-10 text-center text-xs tabular-nums">{Math.round(zoom*100)}%</span><button type="button" onClick={()=>changeZoom(.15)} aria-label="Zoom in" className="rounded border p-1.5"><ZoomIn size={16}/></button><button type="button" onClick={onClose} aria-label="Close PDF preview" className="rounded border p-1.5"><X size={17}/></button></header>
   <div className="flex items-center justify-center gap-3 border-b px-3 py-2"><button type="button" disabled={!pdf||page<=1} onClick={()=>setPage(v=>Math.max(1,v-1))} aria-label="Previous PDF page" className="rounded border p-2 disabled:opacity-40"><ChevronLeft size={17}/></button><span className="text-xs tabular-nums">Page {page} of {pages||"—"}</span><button type="button" disabled={!pdf||page>=pages} onClick={()=>setPage(v=>Math.min(pages,v+1))} aria-label="Next PDF page" className="rounded border p-2 disabled:opacity-40"><ChevronRight size={17}/></button><span className="ml-auto hidden text-xs text-muted-foreground sm:block">Ctrl + mouse wheel to zoom · Scroll to read</span></div>
   <div ref={scroller} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-slate-100 p-3" onWheel={e=>{const el=scroller.current;if(!el)return;if(e.ctrlKey||e.metaKey){e.preventDefault();changeZoom(e.deltaY>0?-.1:.1);return;}e.preventDefault();wheelTarget.current=Math.max(0,Math.min(el.scrollHeight-el.clientHeight,Math.max(el.scrollTop,wheelTarget.current)+e.deltaY*.55));if(frame.current===null)frame.current=requestAnimationFrame(()=>{if(scroller.current)scroller.current.scrollTop=wheelTarget.current;frame.current=null;});}}>
    {loading&&<p role="status" className="p-6 text-center text-sm">Opening uploaded PDF…</p>}
    {error&&<p role="alert" className="m-4 rounded border border-amber-300 bg-amber-50 p-4 text-sm">{error}</p>}
    {pdf&&<div className="mx-auto w-fit bg-white shadow"><canvas ref={canvas} className="block"/></div>}
   </div>
  </section>
 </div>;
}
