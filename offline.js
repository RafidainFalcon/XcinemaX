(()=>{
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function dl(url,btn){const r=await fetch(url);if(!r.ok)throw Error("x");const T=+r.headers.get("content-length")||0,rd=r.body.getReader(),ch=[];let g=0;
  for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);g+=value.length;btn.textContent=T?Math.round(g/T*100)+"%":(g/1048576).toFixed(0)+"MB"}
  const c=await caches.open("xw-videos");await c.put(url,new Response(new Blob(ch),{headers:{"Content-Type":r.headers.get("content-type")||"video/mp4"}}))}
async function render(box,online,vEl){box.innerHTML="";let L=[];try{L=await(await fetch("videos/list.json",{cache:"no-store"})).json()}catch{}
  let keys=[];try{keys=(await(await caches.open("xw-videos")).keys()).map(k=>new URL(k.url).pathname)}catch{}
  let n=0;navigator.storage?.persist?.();
  L.forEach(v=>{const url=new URL("videos/"+v.file,location.href).href,path=new URL(url).pathname,saved=keys.includes(path);if(!saved&&!online)return;n++;
    const r=mk("div","crow"),t=mk("div","ct");t.append(mk("b",0,v.title),mk("small",0,saved?"محفوظ — يعمل بدون إنترنت":(v.size||"غير محمّل")));r.append(t);
    const play=mk("button","pri","تشغيل");play.onclick=()=>{vEl.hidden=false;vEl.src=url;vEl.play().catch(()=>{});vEl.scrollIntoView({behavior:"smooth"})};
    if(saved){r.append(play);if(online){const x=mk("button","danger","حذف");x.onclick=async()=>{await(await caches.open("xw-videos")).delete(url);render(box,online,vEl)};r.append(x)}}
    else{const b=mk("button",0,"تحميل للمشاهدة بدون إنترنت");b.onclick=async()=>{b.disabled=true;try{await dl(url,b);render(box,online,vEl)}catch{b.disabled=false;b.textContent="فشل، أعد المحاولة"}};r.append(b)}
    box.append(r)});
  if(!n)box.append(mk("div","empty-s",online?"لا توجد فيديوهات في المكتبة بعد":"لا توجد فيديوهات محفوظة. حمّلها من صفحة «المكتبة» عند توفر الإنترنت."))}
window.XW={render};
})();
