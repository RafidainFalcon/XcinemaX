import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getDatabase,ref,set,push,remove,onValue,onChildAdded,onChildRemoved,query,limitToLast,serverTimestamp,onDisconnect,get,update,increment} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig={
  apiKey:"AIzaSyBrqDWbkUnzhM0ceMBFfIcfED26YeFssFk",
  authDomain:"xwatch-546f6.firebaseapp.com",
  databaseURL:"https://xwatch-546f6-default-rtdb.firebaseio.com",
  projectId:"xwatch-546f6",
  storageBucket:"xwatch-546f6.firebasestorage.app",
  messagingSenderId:"876402331807",
  appId:"1:876402331807:web:ad10f90808001b5a6992aa"
};
window.__xw=1;
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const $=id=>document.getElementById(id);
const vid=u=>(u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)||[])[1];
let me,rid,isOwner=false,player,ready=false,offset=0,state=null,unsubs=[],seeking=false,vw,rl,sp=0;
onValue(ref(db,".info/serverTimeOffset"),x=>offset=x.val()||0);
const now=()=>Date.now()+offset;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---- أيقونات ---- */
const I={chair:'<path d="M8 3h8a1 1 0 0 1 1 1v7H7V4a1 1 0 0 1 1-1zM5 11h14v4H5zM7 15v6M17 15v6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',chev:'<path d="M6 9l6 6 6-6"/>',gear:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',badge:'<path d="M12 2l2.4 2 3.1-.2 1 3 2.6 1.8-.9 3 .9 3-2.6 1.8-1 3-3.1-.2L12 22l-2.4-2-3.1.2-1-3L3 15.4l.9-3-.9-3L5.5 7.6l1-3 3.1.2z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 20a2 2 0 0 0 3.4 0"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',vol:'<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',check2:'<path d="M1.5 12.5L6 17l9-9.5M10 16l1 1 10-9.5"/>',rew:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/><text x="12" y="15.5" font-size="8" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">10</text>',fwd:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/><text x="12" y="15.5" font-size="8" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">10</text>',home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6A8 8 0 1 1 21 12z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 0 0 8 0M9 9h.01M15 9h.01"/>',rotate:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',back:'<path d="M5 12h14M13 5l7 7-7 7"/>',more:'<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',clip:'<path d="M21 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5L13 4a4 4 0 0 1 5.7 5.7l-8.8 8.8a2 2 0 0 1-2.8-2.8L15 8"/>',mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',play:'<path d="M7 4l13 8-13 8z"/>',pause:'<path d="M8 5v14M16 5v14"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',down:'<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>',eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',wifioff:'<path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5-2.7M19 12.9a10 10 0 0 0-2.4-1.8M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-10-3.7M12 20h.01"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const ic=n=>{const s=document.createElement("span");s.className="ic";s.innerHTML=svg(n);return s};
document.querySelectorAll("[data-i]").forEach(e=>e.innerHTML=svg(e.dataset.i));
const toast=t=>{const d=el("div","toast",t);document.body.append(d);setTimeout(()=>d.remove(),2400)};

/* ---- الثيم والتنقل ---- */
const setTheme=t=>{document.documentElement.dataset.theme=localStorage.theme=t;$("theme").innerHTML=svg(t=="dark"?"sun":"moon")};
setTheme(document.documentElement.dataset.theme);
$("theme").onclick=()=>setTheme(document.documentElement.dataset.theme=="dark"?"light":"dark");
const views=["dash","tasks","shop","login","register","lobby","room","dev","moments","profile","msgs","chat","admin","banned","sup","lib","notifs","favs","hist","blocked","settings","setup","terms","privacy"];
const show=s=>{if(!$("offline").hidden)return;vw=s;views.forEach(v=>$(v).hidden=v!==s&&!(v=="room"&&inRoom));$("room").classList.toggle("bgr",!!inRoom&&s!="room");fl.hidden=!(inRoom&&s!="room");if(!fl.hidden)flPlace();const m=["lobby","dev","moments","profile","msgs","admin","lib","notifs","favs","hist","blocked","settings","shop","dash","tasks"].includes(s);$("nav").hidden=$("top").hidden=$("side").hidden=!m;document.body.classList.toggle("shell",m);$("fab").hidden=!(s=="lobby"||s=="moments");if(s=="moments")loadPosts();if(s=="favs")drawFavs();if(s=="settings")drawSet();if(s=="hist")loadHist();if(s=="blocked")drawBlocked();
  document.querySelectorAll("#nav [data-go],#side [data-go]").forEach(b=>b.classList.toggle("act",b.dataset.go==s));if(s!="room")fsOff();$("adminb").hidden=!(me&&(me.email==ADMIN||MYPERM.length));if(s=="lib")XW.render($("libbody"),true,$("libv"));scrollTo(0,0);if(s=="tasks")drawTasks();if(s=="shop"){drawShop();drawVipShop()}};
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const g=b.dataset.go;g=="soon"?toast("قريباً في التحديث القادم"):g=="profile"?openProfile(me.uid):g=="msgs"?openMsgs():g=="notifs"?$("bell").click():show(g)});

/* ---- الحساب ---- */
const M={"invalid-credential":"البريد أو كلمة المرور غير صحيحة","invalid-login-credentials":"البريد أو كلمة المرور غير صحيحة","user-not-found":"لا يوجد حساب بهذا البريد","wrong-password":"كلمة المرور غير صحيحة","invalid-email":"البريد الإلكتروني غير صالح","missing-email":"أدخل البريد الإلكتروني","email-already-in-use":"هذا البريد مستخدم مسبقاً","weak-password":"كلمة المرور ضعيفة (6 أحرف على الأقل)","network-request-failed":"تحقق من اتصالك بالإنترنت","too-many-requests":"محاولات كثيرة، حاول لاحقاً","missing-password":"أدخل كلمة المرور","user-disabled":"تم تعطيل هذا الحساب","operation-not-allowed":"تسجيل الدخول بالبريد غير مفعّل في Firebase (Authentication ‹ Sign-in method ‹ Email/Password)","internal-error":"خطأ داخلي، حاول لاحقاً"};
const E=e=>{const c=String(e&&e.code||"").replace("auth/","");console.warn("auth error:",e);return M[c]||(c?"حدث خطأ ("+c+")":"حدث خطأ، حاول مرة أخرى")};
const busy=(b,on)=>b.disabled=on;
let reg=0;
const doLogin=async()=>{const em=$("lem").value.trim(),pw=$("lpw").value,r=$("lerr");r.textContent="";
  if(!em)return r.textContent=M["missing-email"];if(!pw)return r.textContent=M["missing-password"];
  busy($("lbtn"),1);try{await signInWithEmailAndPassword(auth,em,pw)}catch(e){r.textContent=E(e)}busy($("lbtn"),0)};
$("lbtn").onclick=doLogin;$("lem").onkeydown=$("lpw").onkeydown=e=>{if(e.key=="Enter")doLogin()};
const doReg=async()=>{const n=$("rnm").value.trim(),em=$("rem").value.trim(),p=$("rpw").value,r=$("rerr");r.textContent="";
  if(!n)return r.textContent="اكتب اسمك";if(!em)return r.textContent=M["missing-email"];
  if(p.length<6)return r.textContent=M["weak-password"];if(p!==$("rpw2").value)return r.textContent="كلمتا المرور غير متطابقتين";if(!$("ragree").checked)return r.textContent="يجب الموافقة على شروط الاستخدام وسياسة الخصوصية";
  busy($("rbtn"),1);reg=1;let c;
  try{c=await createUserWithEmailAndPassword(auth,em,p)}catch(e){reg=0;r.textContent=E(e);busy($("rbtn"),0);return}
  try{await updateProfile(c.user,{displayName:n});await set(ref(db,"users/"+c.user.uid),{name:n,at:serverTimestamp(),agreed:serverTimestamp()})}
  catch(e){console.warn("profile save failed",e);toast("تم إنشاء الحساب لكن تعذّر حفظ الملف الشخصي")}
  reg=0;busy($("rbtn"),0);me=c.user;toast("أهلاً بك "+n);watchBan(c.user)};
$("rbtn").onclick=doReg;$("rnm").onkeydown=$("rem").onkeydown=$("rpw").onkeydown=$("rpw2").onkeydown=e=>{if(e.key=="Enter")doReg()};
const logout=async()=>{try{await signOut(auth)}catch{}location.reload()};
$("out").onclick=logout;
onAuthStateChanged(auth,u=>{me=u;
  if(!sp){sp=1;setTimeout(()=>{$("splash").classList.add("hide");setTimeout(()=>$("splash").remove(),700)},1500)}
  if(!u){unb?.();unb=null;BAN=null;if(vw!="register")show("login");return}
  if(reg)return;
  watchBan(u)});

/* ---- الغرف ---- */
let all=[];
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%60;return 250+h};
const draw=()=>{const q=nz($("q").value.trim()),b=$("rooms");b.innerHTML="";drawUsersSearch(q);
  const L=qm=="users"||q[0]=="@"?[]:smartRooms(q);
  if(!L.length&&qm!="users"&&q[0]!="@")b.append(el("div","empty-s",q||qm!="all"?"لا توجد نتائج مطابقة":"لا توجد غرف، أنشئ غرفتك الأولى بزر +"));
  L.forEach(([k,r])=>{const d=el("div","room"),h=hue(r.name),c=el("div","cover");
    c.style.background=`linear-gradient(135deg,hsl(${h} 75% 55%),hsl(${h+25} 70% 35%))`;
    if(r.img)c.style.background=`linear-gradient(#0000,#0008),url(${r.img}) center/cover`;if(r.state?.v)c.append(el("span","live","مباشر"));if(r.lock||r.custom){const l=ic("lock");l.classList.add("lk");if(r.custom)l.classList.add("cu");l.title=r.custom?"غرفة مخصصة":"غرفة خاصة";c.append(l)}if(r.hidden){const hd=el("span","hid","مخفية");c.append(hd)}{const p=ic("play");p.classList.add("pl");c.append(p)}
    const i=el("div","info");i.append(el("b",0,r.name),el("small",0,`${r.ownerName||"مالك"} · ${Object.keys(r.members||{}).length} مشاهد`));if(r.code)i.append(el("small","rid","ID: "+r.code));
    const fb=el("button","ib favb"+(FV.rooms[k]?" on":""));fb.innerHTML=svg("star");fb.setAttribute("aria-label","مفضلة");fb.onclick=e=>{e.stopPropagation();toggleFavRoom(k,r)};c.append(fb);d.append(c,i);d.onclick=()=>enter(k,r);b.append(d)})};
function loadRooms(){if(rl)return;rl=1;sk($("rooms"),6,"room");onValue(ref(db,"rooms"),s=>{all=[];s.forEach(c=>{all.push([c.key,c.val()])});draw();if(PR){const x=all.find(a=>a[0]==PR);if(x){PR=null;history.replaceState(null,"",location.pathname);enter(x[0],x[1])}}},e=>toast("تعذر تحميل الغرف: "+e.code))}
$("q").oninput=draw;
$("fab").onclick=()=>(vw=="moments"?$("pdlg"):$("dlg")).showModal();$("dcancel").onclick=()=>$("dlg").close();
$("mk").onclick=async()=>{const n=$("rname").value.trim();if(!n)return;const r=push(ref(db,"rooms"));
  try{const pw=$("rpwn").value,im=$("rimgn").files[0],img=im?await upl(im,240,240):null,code=await genCode(r.key);await set(r,{name:n,owner:me.uid,ownerName:me.displayName||"مالك",code,...(img?{img}:{}),...(pw?{lock:await hp(pw)}:{})})}catch(e){return toast("تعذر إنشاء الغرفة: "+e.code)}$("rname").value=$("rpwn").value=$("rimgn").value="";$("dlg").close();enter(r.key,{name:n,owner:me.uid,code})};
async function genCode(k){for(let i=0;i<12;i++){const c=String(Math.floor(1e7+Math.random()*9e7));try{await set(ref(db,"roomCodes/"+c),k);return c}catch{}}throw Error("تعذر توليد ID")}

/* ---- مشغل يوتيوب ---- */
const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.append(s);
const mk=()=>{if(!location.protocol.startsWith("http")&&!window.__warned){window.__warned=1;alert("افتح الموقع من رابط https (مثل GitHub Pages). التشغيل من ملف محلي أو تلغرام لا يعمل مع يوتيوب.")}
  if(player||!window.YT||!YT.Player)return;
  player=new YT.Player("yt",{width:"100%",height:"100%",playerVars:{controls:0,disablekb:1,rel:0,modestbranding:1,playsinline:1,...(location.protocol.startsWith("http")?{origin:location.origin}:{})},
  events:{onReady:()=>{ready=true;try{player.getIframe().setAttribute("tabindex","-1")}catch{}state&&apply()},
  onError:e=>alert("تعذر تشغيل الفيديو (كود "+e.data+"). غالباً صاحبه منع التضمين، جرّب فيديو ثاني.")}})};
window.onYouTubeIframeApiReady=()=>{if(!$("room").hidden)mk()};

function expected(){return state.p?state.t+(now()-state.u)/1000:state.t}
function apply(){
  if(!ready||!state||!state.v)return;$("emp").hidden=true;
  player.setVolume(state.vol??80);
  if(player.getVideoData?.().video_id!==state.v){player.loadVideoById(state.v,expected());}
  else if(Math.abs(player.getCurrentTime()-expected())>2)player.seekTo(expected(),true);
  const ps=player.getPlayerState();
  if(state.p&&ps!==1&&ps!==3)player.playVideo();
  if(!state.p&&ps===1)player.pauseVideo();
}
const typing=()=>document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
setInterval(()=>{if(state&&ready&&!isOwner&&!typing())apply();
  if(isOwner&&ready&&state?.v&&!seeking){const d=player.getDuration();if(d){$("seek").max=Math.floor(d);$("seek").value=player.getCurrentTime()}}},3000);
setInterval(()=>{if(ready&&state?.v){try{const ps=player.getPlayerState();$("tap").hidden=!(state.p&&ps!==1&&ps!==3)}catch{}}else $("tap").hidden=true;
  if(isOwner&&ready&&!seeking){try{$("seek").value=player.getCurrentTime()}catch{}}},1000);
$("tap").onclick=()=>{if(ready&&state?.v){player.seekTo(expected(),true);player.playVideo();$("tap").hidden=true}};

const push_=(o)=>set(ref(db,`rooms/${rid}/state`),{v:state?.v||null,p:state?.p||false,t:state?.t||0,vol:state?.vol??80,...o,u:serverTimestamp()}).catch(e=>alert('فشل الحفظ في قاعدة البيانات: '+e.code+'\nتأكد من Rules ومن databaseURL'));
const cur=()=>ready?player.getCurrentTime():0;
$("vgo").onclick=()=>{const v=vid($("vurl").value);if(v){push_({v,p:true,t:0});$("vurl").value=""}else alert("رابط غير صالح")};
$("pp").onclick=()=>state?.v&&push_({p:!state.p,t:cur()});
$("b10").onclick=()=>state?.v&&push_({t:Math.max(0,cur()-10)});
$("f10").onclick=()=>state?.v&&push_({t:cur()+10});
$("vol").onchange=e=>push_({vol:+e.target.value,t:cur()});
$("seek").oninput=()=>seeking=true;
$("seek").onchange=e=>{seeking=false;state?.v&&push_({t:+e.target.value})};

/* ---- دخول الغرفة ---- */
function enter(id,r){if(inRoom&&rid===id)return show("room");if(r.lock&&r.owner!==me.uid&&!UNL[id])return askPw(id,r);enter2(id,r)}
function enter2(id,r){try{enter2Core(id,r)}catch(e){console.error("enter room:",e);alert("خطأ عند دخول الغرفة: "+(e.message||e))}}
function enter2Core(id,r){if(inRoom)leave();inRoom=1;
  rid=id;rinfo={id,name:r.name,owner:r.owner||"",ownerName:r.ownerName||""};micReq=r.micMode==="req";isOwner=r.owner===me.uid;if(isOwner&&!r.code)genCode(id).then(c=>update(ref(db,"rooms/"+id),{code:c})).catch(()=>{});state=null;show("room");mk();$("rt").textContent=r.name;setImg(r.img);bgOn();
  $("owner").hidden=!isOwner;$("rmore").hidden=!(isOwner||me.email==ADMIN);$("rcode").textContent=r.code?"ID "+r.code+" ":"";$("emp").hidden=false;$("rchat").replaceChildren(el("div","cw","مرحباً بكم في غرفة المشاهدة. أي محتوى مخالف أو مسيء سيتم حظره، ويمكنك الإبلاغ عن الغرفة أو أي عضو في أي وقت."));
  if(ready){try{player.stopVideo()}catch{}}
  const my=ref(db,`rooms/${id}/members/${me.uid}`);set(my,true);onDisconnect(my).remove();if(!isOwner)update(ref(db,`rooms/${id}/stats`),{joins:increment(1)}).catch(()=>{});push(ref(db,`rooms/${id}/chat`),{u:me.uid,n:me.displayName||"ضيف",ty:"join",at:serverTimestamp()}).catch(()=>{});
  const R=p=>ref(db,`rooms/${id}/${p}`);
  unsubs=[
    onValue(R("state"),x=>{state=x.val();state&&apply()}),onValue(R("stats"),x=>{ST0=x.val()||{};drawStats()}),onValue(R("img"),x=>setImg(x.val())),onValue(R("code"),x=>{if(rinfo)rinfo.code=x.val()||"";$("rcode").textContent=x.val()?"ID "+x.val()+" ":""}),
    onValue(R("members"),x=>{MEM=Object.keys(x.val()||{});$("cnt").replaceChildren(ic("users"),document.createTextNode(" "+MEM.length));drawMembers();if(isOwner){if(MEM.length>(ST0.peak||0))update(ref(db,`rooms/${rid}/stats`),{peak:MEM.length}).catch(()=>{});drawStats()}}),
    onChildAdded(query(R("chat"),limitToLast(60)),chatMsg),onChildRemoved(query(R("chat"),limitToLast(60)),x=>$("rchat").querySelector(`[data-k="${x.key}"]`)?.remove()),
    onValue(R("stage"),x=>{STG={};SEATS={};const taken={},list=[];x.forEach(c=>{const v=c.val()||{};STG[c.key]=1;list.push([c.key,v])});
      list.forEach(([k,v])=>{const n=+v.s;if(n>=1&&n<=8&&!taken[n]){taken[n]=[k,v]}});
      list.forEach(([k,v])=>{if([...Object.values(taken)].some(t=>t[0]==k))return;for(let n=1;n<=8;n++)if(!taken[n]){taken[n]=[k,v];break}});
      Object.entries(taken).forEach(([n,t])=>SEATS[n]=t[0]);drawSeats(taken);
      const on=!!STG[me.uid];if(on&&!armed){armed=1;onDisconnect(ref(db,`rooms/${rid}/stage/${me.uid}`)).remove()}if(!on)armed=0}),
    onValue(R("micMode"),x=>{micReq=x.val()==="req";drawSeats()}),
    onValue(R("micReq"),x=>{MQ={};x.forEach(c=>{MQ[c.key]=c.val()});drawMicReqs()}),
    onValue(R("name"),x=>{if(x.val()&&rinfo){rinfo.name=x.val();$("rt").textContent=x.val()}}),
    onChildAdded(query(R("reactions"),limitToLast(5)),onFx),
    onValue(R("requests"),x=>{const b=$("reqs");b.innerHTML="";$("rc").textContent=x.size?`(${x.size})`:"";
      x.forEach(c=>{const q=c.val(),d=el("div","req");d.append(el("b",0,q.title),el("small",0,"بواسطة "+q.n));
        const a=el("a",0,q.url);a.href=q.url;a.target="_blank";a.rel="noopener";d.append(a);
        if(isOwner){const r=el("div","row"),ok=el("button","pri"),no=el("button","danger");ok.append(ic("check"),document.createTextNode(" تشغيل"));no.append(ic("x"));
          ok.onclick=()=>{push_({v:q.v,p:true,t:0});remove(R("requests/"+c.key))};no.onclick=()=>remove(R("requests/"+c.key));r.append(ok,no);d.append(r)}
        b.append(d)})}),
    onValue(R("mods"),x=>{MODS=x.val()||{};drawMembers();drawMicReqs();drawSeats();document.querySelectorAll(".seat.on").forEach(s=>{s.classList.toggle("mod",!!MODS[s.dataset.uid]&&s.dataset.uid!==rinfo.owner)})}),
    onValue(R("muted/"+me.uid),x=>MUTE=x.val()||0),
    onValue(R("kicked/"+me.uid),x=>{if((x.val()||0)>now()){toast("تم طردك من الغرفة مؤقتاً");leave()}})
  ];
  MEM=[];MODS={};MUTE=0;ST0={};micReq=false;MQ={};SEATS={};armed=0;lastTaken={};drawSeats({});tab(1);syncRfav();
  get(R("kicked/"+me.uid)).then(x=>{if((x.val()||0)>now()){toast("أنت مطرود من هذه الغرفة مؤقتاً");leave()}}).catch(()=>{});
}
const leave=()=>{inRoom=0;bgOff();unsubs.forEach(u=>u());remove(ref(db,`rooms/${rid}/members/${me.uid}`));remove(ref(db,`rooms/${rid}/stage/${me.uid}`));remove(ref(db,`rooms/${rid}/micReq/${me.uid}`)).catch(()=>{});try{player.pauseVideo()}catch{}show("lobby")};
$("back").onclick=()=>show("lobby");const askLeave=()=>$("lvdlg").showModal();$("rx").onclick=askLeave;$("lvno").onclick=()=>$("lvdlg").close();$("lvok").onclick=()=>{$("lvdlg").close();leave()};


/* ---- المنصة والدردشة والطلبات ---- */
let SEATS={},micReq=false,MQ={},armed=0,lastTaken={};
const canMod=()=>isOwner||!!MODS[me.uid];
function drawSeats(taken){if(taken)lastTaken=taken;taken=lastTaken;const st=$("stage");if(!st)return;st.innerHTML="";const mine=!!STG[me.uid];
  for(let i=1;i<=8;i++){const q=el("div","seat");q.dataset.num=i;const t=taken[i];
    if(!t){const waiting=micReq&&!isOwner&&!mine;if(micReq&&!(isOwner||mine)){q.classList.add("chair");q.innerHTML=svg("chair");if(MQ[me.uid]?.s==i)q.classList.add("wait")}else q.textContent="+";
      q.onclick=()=>seatTap(i);}
    else{const [k,v]=t;q.className="seat on";const bsn=isB(k),sn=bsn?"مستخدم Xcinema":(v.n||"");q.textContent=sn[0]||"?";q.dataset.uid=k;q.dataset.n=sn.slice(0,9);
      if(!bsn&&U[k]?.photo){q.textContent="";q.style.background=`url(${U[k].photo}) center/cover`}
      q.onclick=()=>seatMenu(k,v.n);if(k===rinfo.owner)q.classList.add("own");else if(MODS[k])q.classList.add("mod")}
    st.append(q)}}
function seatTap(n){if(!rid||SEATS[n])return;const p=ref(db,`rooms/${rid}/stage/${me.uid}`),nm=me.displayName||"ضيف";
  if(MUTE>now())return toast("أنت مكتوم في هذه الغرفة مؤقتاً");
  if(micReq&&!canMod()&&!STG[me.uid]){
    if(MQ[me.uid]){if(MQ[me.uid].s==n)return menu2([["إلغاء طلب المايك",()=>remove(ref(db,`rooms/${rid}/micReq/${me.uid}`)).then(()=>toast("تم إلغاء الطلب")),"danger"]]);}
    return menu2([[`طلب مايك ${n}`,()=>set(ref(db,`rooms/${rid}/micReq/${me.uid}`),{n:nm,s:n,at:serverTimestamp()}).then(()=>{onDisconnect(ref(db,`rooms/${rid}/micReq/${me.uid}`)).remove();toast("تم إرسال طلبك لمالك الغرفة")}).catch(e=>toast("تعذر الطلب: "+e.code))]]);}
  set(p,{n:nm,s:n}).then(()=>{onDisconnect(p).remove();remove(ref(db,`rooms/${rid}/micReq/${me.uid}`)).catch(()=>{})}).catch(e=>toast("تعذر الصعود: "+e.code))}
function drawMicReqs(){const b=$("mqs");if(!b)return;b.replaceChildren();const ks=Object.keys(MQ).filter(k=>!isB(k)),can=canMod();
  $("t3").textContent=can&&ks.length?`الأعضاء (${ks.length})`:"الأعضاء";if(!can||!ks.length){b.hidden=true;return}b.hidden=false;
  b.append(el("div","mqh","طلبات المايك"));
  ks.forEach(k=>{const q=MQ[k],r=el("div","crow mq"),t=el("div","ct"),n=el("b");n.append(nmb(k,q.n||U[k]?.name||"عضو"));t.append(n,el("small",0,`يطلب المايك رقم ${q.s||"?"}`));
    const ok=el("button","pri"),no=el("button","danger");ok.append(ic("check"));no.append(ic("x"));ok.setAttribute("aria-label","قبول");no.setAttribute("aria-label","رفض");
    ok.onclick=()=>{const n=SEATS[q.s]?[1,2,3,4,5,6,7,8].find(i=>!SEATS[i]):q.s;if(!n)return toast("المايكات ممتلئة");
      set(ref(db,`rooms/${rid}/stage/${k}`),{n:q.n||U[k]?.name||"عضو",s:n}).then(()=>remove(ref(db,`rooms/${rid}/micReq/${k}`))).catch(e=>toast("تعذر: "+e.code))};
    no.onclick=()=>remove(ref(db,`rooms/${rid}/micReq/${k}`)).catch(e=>toast("تعذر: "+e.code));
    r.append(av(k,q.n),t,ok,no);b.append(r)});
  if(canMod()&&vw=="room"&&ks.some(k=>!SEEN_MQ[k])){ks.forEach(k=>SEEN_MQ[k]=1);toast("طلب مايك جديد")}}
const SEEN_MQ={};
const send=()=>{const c=$("cm"),t=c.value.trim();if(!t)return;if(MUTE>now())return toast("أنت مكتوم في هذه الغرفة مؤقتاً");push(ref(db,`rooms/${rid}/chat`),{u:me.uid,n:me.displayName||"ضيف",t:t.slice(0,300),at:serverTimestamp()}).catch(e=>toast("تعذر إرسال الرسالة: "+e.code));
  /* لا نمسح الحقل أثناء تركيب الكيبورد (IME) حتى لا يتعطل الحذف/الكتابة */
  const clr=()=>{c.value="";c.setRangeText?.("");};requestAnimationFrame(()=>setTimeout(clr,0))};
{const c=$("cm");let comp=0;c.addEventListener("compositionstart",()=>comp=1);c.addEventListener("compositionend",()=>comp=0);
  c.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&!comp&&e.keyCode!==229){e.preventDefault();send()}});
  c.addEventListener("focus",()=>{document.body.classList.add("typing");setTimeout(()=>{$("roomv").scrollTop=1e9;$("rchat").scrollTop=1e9},320)});
  c.addEventListener("blur",()=>document.body.classList.remove("typing"));
  /* زر الإرسال لا يسحب التركيز فيبقى الكيبورد مفتوحاً */
  $("cs").addEventListener("pointerdown",e=>e.preventDefault());$("cs").addEventListener("mousedown",e=>e.preventDefault());
  $("cs").onclick=()=>{send();c.focus({preventScroll:true})}}
$("rts").onclick=()=>{const v=vid($("rtu").value),t=$("rtn").value.trim();if(!v||!t)return alert("أدخل اسم الفيديو ورابط يوتيوب صحيح");
  push(ref(db,`rooms/${rid}/requests`),{title:t,url:$("rtu").value,v,n:me.displayName||"ضيف",uid:me.uid});$("rtn").value=$("rtu").value=""};
const tab=n=>{$("chatp").style.display=n==1?"flex":"none";$("reqp").style.display=n==2?"flex":"none";$("memp").style.display=n==3?"flex":"none";["t1","t2","t3"].forEach((x,i)=>$(x).className=n==i+1?"act":"")};
$("t1").onclick=()=>tab(1);$("t2").onclick=()=>tab(2);$("t3").onclick=()=>tab(3);


/* ---- ملصقات متحركة (Google Noto Animated Emoji) ---- */
const CDN="https://fonts.gstatic.com/s/e/notoemoji/latest/";
let tgt=null,lastFx=0;
const ST=[["1f618","بوسة يمين",0],["1f618","بوسة يسار",1],["1f602","ضحك"],["1f60d","عشق"],["1f970","حب"],["1f62d","بكاء"],["1f621","غضب"],["1f612","ضيق"],["1f973","احتفال"],["1f92f","صدمة"],["1f631","خوف"],["1f60e","كوول"],["1f917","حضن"],["1f97a","رجاء"],["1f914","تفكير"],["1f634","نوم"],["1f92a","مجنون"],["1f60f","غمزة"],["1f525","نار"],["2764_fe0f","قلب"],["1f44d","إعجاب"],["1f44f","تصفيق"]];
ST.forEach(([e,n,f])=>{const b=el("button"),i=new Image();i.src=CDN+e+"/emoji.svg";i.alt=n;if(f)i.style.transform="scaleX(-1)";b.append(i,el("span",0,n));
  b.onclick=()=>{if(Date.now()-lastFx<1200)return;lastFx=Date.now();$("stkd").close();
    push(ref(db,`rooms/${rid}/reactions`),{u:me.uid,n:me.displayName||"ضيف",e,f:f||0,t:tgt,at:serverTimestamp()})};$("sg").append(b)});
$("stk").onclick=()=>{tgt=null;$("stkt").textContent="ملصقات متحركة";$("stkd").showModal()};
function onFx(x){const m=x.val();if(m.at&&now()-m.at>5000)return;fx(m);if(m.u===me.uid)setTimeout(()=>remove(x.ref),5000)}
function fx(m){
  const seat=u=>document.querySelector(`.seat[data-uid="${u}"]`);
  const w=el("div","fxw"),i=new Image();i.src=CDN+m.e+"/512.webp";if(m.f)i.style.transform="scaleX(-1)";w.append(i,el("small",0,m.n));$("fx").append(w);
  /* الملصق يبقى ثابتاً فوق صورة صاحبه على المايك (يتبع مكان المايك إذا تحرك) */
  let fb=null;const where=()=>{const e=seat(m.u);
    if(e&&e.offsetParent){const r=e.getBoundingClientRect();return[r.left+r.width/2-36,r.top+r.height/2-36]}
    if(!fb){const r=document.querySelector(".screen").getBoundingClientRect();fb=[r.left+r.width/2-36,r.bottom-100]}return fb};
  let alive=true;const place=()=>{if(!alive)return;const p=where();w.style.transform=`translate(${p[0]}px,${p[1]}px)`;requestAnimationFrame(place)};place();
  w.firstChild.animate([{transform:(m.f?"scaleX(-1) ":"")+"scale(.3)",opacity:0},{transform:(m.f?"scaleX(-1) ":"")+"scale(1.1)",opacity:1,offset:.12},{transform:(m.f?"scaleX(-1) ":"")+"scale(1)",opacity:1,offset:.85},{transform:(m.f?"scaleX(-1) ":"")+"scale(1)",opacity:0}],{duration:3200,easing:"ease-out"}).onfinish=()=>{alive=false;w.remove()}}

/* ---- ملء الشاشة ---- */
const sc=()=>document.querySelector(".screen");let land=true;
async function fsOn(){sc().classList.add("fs");$("fsb").hidden=true;$("fsx").hidden=$("fsr").hidden=false;try{await document.documentElement.requestFullscreen();await screen.orientation.lock("landscape")}catch{}}
function fsOff(){if(!sc().classList.contains("fs"))return;sc().classList.remove("fs");$("fsb").hidden=false;$("fsx").hidden=$("fsr").hidden=true;try{screen.orientation.unlock()}catch{}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
$("fsb").onclick=fsOn;$("fsx").onclick=fsOff;
$("fsr").onclick=()=>{land=!land;try{screen.orientation.lock(land?"landscape":"portrait")}catch{}};
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)fsOff()});


/* ---- رفع الصور (Cloudinary) — ضع بياناتك هنا ---- */
/* الصور تُضغط وتُحفظ داخل قاعدة بيانات Firebase مباشرة (بدون Storage أو أي خدمة خارجية) */
const shrink=(f,w,h)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{let sw=i.width,sh=i.height,sx=0,sy=0,tw,th;
  if(h){const r=w/h;if(sw/sh>r){const n=sh*r;sx=(sw-n)/2;sw=n}else{const n=sw/r;sy=(sh-n)/2;sh=n}tw=w;th=h}else{const k=Math.min(1,w/Math.max(sw,sh));tw=sw*k;th=sh*k}
  const c=document.createElement("canvas");c.width=tw;c.height=th;c.getContext("2d").drawImage(i,sx,sy,sw,sh,0,0,tw,th);c.toBlob(b=>b?ok(b):no(Error("img")),"image/jpeg",.72)};i.onerror=()=>no(Error("img"));i.src=URL.createObjectURL(f)});
const upl=async(f,w,h)=>{const b=await shrink(f,w,h);return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error("read"));r.readAsDataURL(b)})};
const uerr=e=>toast(e.u?e.message:"فشل الحفظ: "+e.message);

/* ---- المستخدمون والملف الشخصي ---- */
let U={},ul;function loadU(){if(ul)return;ul=1;onValue(ref(db,"users"),s=>{U=s.val()||{};setAcc()},e=>console.warn("users read failed",e.code))}
const av=(u,n,c="avs",ph)=>{const d=el("div",c+(ON[u]?" on":"")),p=ph||U[u]?.photo;if(isB(u)){d.className=c+" banav";d.innerHTML=svg("ban");return d}if(p){const i=new Image();i.src=p;d.append(i)}else d.textContent=(n||"?")[0];return d};
const ago=t=>{const s=(now()-(t||now()))/1000;return s<60?"الآن":s<3600?Math.floor(s/60)+" د":s<86400?Math.floor(s/3600)+" س":Math.floor(s/86400)+" يوم"};
async function openProfile(u){show("profile");const b=$("pbody");sk(b,1,"pskl");
  if(isB(u)){const h=el("div","phead");h.append(av(u,"","avl"));const x=el("div","pinfo");x.append(el("h2",0,"مستخدم Xcinema"),el("p","mut","هذا الحساب محظور من المنصة"));b.replaceChildren(el("div","cover3"),h,x);return}
  const [s,f,cvs,rq,rq2]=await Promise.all([get(ref(db,"users/"+u)),get(ref(db,"followers/"+u)),get(ref(db,"covers/"+u)),get(ref(db,`followReq/${u}/${me.uid}`)).catch(()=>null),get(ref(db,`followReq/${me.uid}/${u}`)).catch(()=>null)]),inc=!!(rq2&&rq2.exists()),d=s.val()||{},F=f.val()||{},mine=u===me.uid,pend=!!(rq&&rq.exists()),conn=!!(F[me.uid]||FR[u]);
  const cv=el("div","cover3");if(cvs.val())cv.style.backgroundImage=`url(${cvs.val()})`;
  const h=el("div","phead");h.append(av(u,d.name,"avl",d.photo));
  const x=el("div","pinfo");x.append((()=>{const t=el("h2");t.append(nmb(u,d.name));return t})(),(()=>{const m=el("div","pmeta");if(d.username)m.append(el("span","uname","@"+d.username));const g=gbadge(d);if(g)m.append(g);if(d.country)m.append(el("span","cbadge",flag(d.country)+" "+cname(d.country)));return m})(),el("p","mut",d.bio||""),el("p","mut",Object.keys(F).length+" متابِع"));
  const btn=el("button",mine?"":"pri",mine?"تعديل الملف الشخصي":F[me.uid]?"إلغاء المتابعة":pend?"إلغاء الطلب":"طلب متابعة");
  btn.onclick=mine?openEdit
    :async()=>{try{if(F[me.uid]){await remove(ref(db,`followers/${u}/${me.uid}`));await remove(ref(db,`following/${me.uid}/${u}`))}else if(pend){await remove(ref(db,`followReq/${u}/${me.uid}`));delete PEND[u]}else await sendReq(u)}catch(e){toast("تعذر: "+e.code)}openProfile(u)};
  if(inc&&!mine){const ar=el("div","row"),ok=el("button","pri","قبول طلب المتابعة"),no=el("button","danger","رفض");ok.onclick=async()=>{await acceptReq(u,"freq_"+u);openProfile(u)};no.onclick=async()=>{await rejectReq(u,"freq_"+u);openProfile(u)};ar.append(ok,no);x.append(ar)}else x.append(btn);if(!mine&&conn){const mb=el("button",0,"مراسلة");mb.onclick=()=>BL[u]?toast("ألغِ حظر المستخدم أولاً"):openChat(u);x.append(mb)}
  if(!mine){const bb=el("button","danger",BL[u]?"إلغاء الحظر":"حظر");bb.onclick=()=>toggleBlock(u,d.name);x.append(bb)}
  if(mine){const q=el("div","qlinks");[["star","المفضلة","favs"],["film","سجل المشاهدة","hist"],["shield","المحظورون","blocked"]].forEach(([i,t,g])=>{const z=el("button");z.append(ic(i),document.createTextNode(" "+t));z.onclick=()=>show(g);q.append(z)});x.append(q)}
  b.replaceChildren(cv,h,x)}
$("esave").onclick=async()=>{const b=$("esave");b.disabled=true;b.textContent="جارٍ الحفظ…";
  try{const o={name:$("ename").value.trim()||me.displayName||"مستخدم",bio:$("ebio").value.trim()},p=$("ephoto").files[0],c=$("ecover").files[0];
    const nu=$("euser").value.trim().replace(/^@/,"").toLowerCase(),ou=U[me.uid]?.username||"";if(nu&&nu!=ou.toLowerCase()){chkUser(nu);await claimUser(nu,ou)}
    if($("eage").value){const ag=+$("eage").value;if(!(ag>=13&&ag<=99))throw ue("العمر من 13 إلى 99");o.age=ag}if(PF.e.c)o.country=PF.e.c;if(PF.e.g)o.gender=PF.e.g;
    if(p)o.photo=await upl(p,200,200);const cv=c?await upl(c,1000,333):null;
    await update(ref(db,"users/"+me.uid),o);if(cv)await set(ref(db,"covers/"+me.uid),cv);await updateProfile(me,{displayName:o.name});
    $("edlg").close();toast("تم الحفظ");openProfile(me.uid)}catch(e){uerr(e)}
  b.disabled=false;b.textContent="حفظ"};

async function sendReq(u){await set(ref(db,`followReq/${u}/${me.uid}`),{n:me.displayName||"",at:serverTimestamp()});PEND[u]=1;set(ref(db,`notifs/${u}/freq_${me.uid}`),{ty:"freq",from:me.uid,fn:me.displayName||"",at:serverTimestamp(),read:false}).catch(e=>console.warn("notif write failed",e.code));toast("تم إرسال طلب المتابعة")}
async function acceptReq(f,k){try{await update(ref(db),{[`followers/${me.uid}/${f}`]:true,[`following/${f}/${me.uid}`]:true,[`followReq/${me.uid}/${f}`]:null});remove(ref(db,`notifs/${me.uid}/${k}`)).catch(()=>{});notify(f,{ty:"facc"}).catch(()=>{});toast("تم قبول الطلب")}catch(e){toast("تعذر: "+e.code)}}
async function rejectReq(f,k){try{await remove(ref(db,`followReq/${me.uid}/${f}`));remove(ref(db,`notifs/${me.uid}/${k}`)).catch(()=>{})}catch(e){toast("تعذر: "+e.code)}}

/* ---- اللحظات ---- */
let posts=[],pl,pend,opened=new Set();
function loadPosts(){if(pl)return;pl=1;sk($("feed"),2,"post");onValue(query(ref(db,"posts"),limitToLast(20)),s=>{posts=[];s.forEach(c=>{posts.unshift([c.key,c.val()])});
  if(document.activeElement?.closest("#feed")&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))pend=1;else drawPosts()})}
document.addEventListener("focusout",()=>{if(pend){pend=0;setTimeout(drawPosts,200)}});
function drawPosts(){const f=$("feed");f.innerHTML="";if(!posts.length)f.append(el("div","empty-s","لا توجد لحظات بعد، شارك أول لحظة بزر +"));
  posts.filter(([k,p])=>!BL[p.u]&&!isB(p.u)).forEach(([k,p])=>{const c=el("article","post"),h=el("div","ph"),l=p.likes||{},n=Object.keys(l).filter(x=>!isB(x)).length,mine=!!l[me.uid];
    const liked=()=>{const q=posts.find(x=>x[0]==k);return !!(q&&q[1].likes&&q[1].likes[me.uid])};
    const like=()=>{const pr=ref(db,`posts/${k}/likes/${me.uid}`);
      if(liked())return remove(pr).catch(e=>toast("تعذر: "+e.code));
      return set(pr,true).then(()=>{if(p.u!==me.uid)set(ref(db,`notifs/${p.u}/like_${k}_${me.uid}`),{ty:"like",pk:k,from:me.uid,fn:me.displayName||"",at:serverTimestamp(),read:false}).catch(()=>{})}).catch(e=>toast("تعذر الإعجاب: "+e.code))};
    const a=av(p.u,p.n);a.onclick=()=>openProfile(p.u);const nm=el("div");nm.append((()=>{const b=el("b");b.append(nmb(p.u,p.n));return b})(),el("small",0,ago(p.at)));h.append(a,nm);
    if(p.u===me.uid){const x=el("button","ib");x.innerHTML=svg("trash");x.style.marginInlineStart="auto";x.onclick=()=>confirm("حذف المنشور؟")&&remove(ref(db,"posts/"+k));h.append(x)}
    const im=new Image();im.src=p.img;im.className="pimg";im.loading="lazy";const hr=el("span","bigheart");hr.innerHTML=svg("heart");const w=el("div","pw");w.append(im,hr);
    w.ondblclick=()=>{hr.classList.remove("go");void hr.offsetWidth;hr.classList.add("go");if(!liked())like()};
    const ac=el("div","pa"),hb=el("button","ib"+(mine?" liked":""));hb.innerHTML=svg("heart");hb.setAttribute("aria-label","إعجاب");hb.onclick=like;
    const cb=el("button","ib");cb.innerHTML=svg("chat");cb.setAttribute("aria-label","تعليقات");cb.onclick=()=>openComments(k,p);
    const bk=el("button","ib bkb"+(FV.posts[k]?" on":""));bk.innerHTML=svg("bookmark");bk.style.marginInlineStart="auto";bk.setAttribute("aria-label","حفظ");bk.onclick=()=>{const pp=ref(db,`favs/${me.uid}/posts/${k}`);FV.posts[k]?remove(pp):set(pp,true)};ac.append(hb,cb,bk);
    const cn=Object.values(p.comments||{}).filter(m=>!isB(m.u)).length,info=el("div","pi");info.append(el("b",0,n+" إعجاب"));
    if(p.cap){const t=el("p");t.append(el("b",0,p.n+" "),document.createTextNode(p.cap));info.append(t)}
    if(cn){const m=el("button","lnk","عرض "+cn+" تعليق");m.onclick=()=>openComments(k,p);info.append(m)}
    c.append(h,w,ac,info);f.append(c)})}

/* ---- نافذة التعليقات: ردود، تعديل، حذف، منشن ---- */
let CM=null,CMP=null,CMV={},CMST=null,CMOPEN=new Set();
function appendMentions(p,text){String(text).split(/(@[A-Za-z0-9_\-]{1,20})/).forEach((seg,i)=>{if(i%2)p.append(el("span","mention",seg));else p.append(document.createTextNode(seg))})}
async function notifyMentions(text,pk){const names=[...new Set((text.match(/@[A-Za-z0-9_\-]{1,20}/g)||[]).map(s=>s.slice(1).toLowerCase()))];
  for(const nm of names){try{const uid=(await get(ref(db,"usernames/"+nm))).val();if(uid&&uid!==me.uid)notify(uid,{ty:"mention",pk,t:text.slice(0,80)}).catch(()=>{})}catch{}}}
function drawCm(v){CMV=v;const l=$("cmlist");l.replaceChildren();
  const all=Object.keys(v).filter(x=>v[x]&&!isB(v[x].u)).map(x=>[x,v[x]]).sort((a,b)=>(a[1].at||0)-(b[1].at||0));
  const tops=all.filter(([x,m])=>!m.r),reps={};
  all.forEach(([x,m])=>{if(m.r)(reps[m.r]=reps[m.r]||[]).push([x,m])});
  if(!tops.length)return l.append(el("div","empty-s","لا توجد تعليقات بعد، كن أول من يعلّق"));
  tops.forEach(([x,m])=>{l.append(cmRow(x,m,false));const R=reps[x]||[];if(!R.length)return;
    const open=CMOPEN.has(x),tg=el("button","cmtog"),arr=ic("chev");if(open)arr.classList.add("up");
    tg.append(arr,document.createTextNode(open?" إخفاء الردود":` عرض ${R.length} ${R.length==1?"رد":"ردود"}`));
    tg.onclick=()=>{open?CMOPEN.delete(x):CMOPEN.add(x);drawCm(CMV)};
    const wrap=el("div","cmreps");wrap.append(tg);if(open)R.forEach(([rx,rm])=>wrap.append(cmRow(rx,rm,true)));l.append(wrap)});
}
function cmRow(x,m,isReply){const mine=m.u===me.uid,canDel=mine||!!(CMP&&CMP.u===me.uid);
  const r=el("div","cmr"+(isReply?" rp":""));const a=av(m.u,m.n);a.onclick=e=>{e.stopPropagation();openProfile(m.u)};
  const b=el("div","cmb"),nmEl=el("b");nmEl.append(nmb(m.u,m.n));
  const tx=el("p","cmt2");appendMentions(tx,m.t||"");
  b.append(nmEl,tx,el("small","cmtm",(m.at?ago(m.at):"")+(m.ed?" · معدّل":"")));
  r.append(a,b);r.onclick=()=>cmMenu(x,m,mine,canDel);return r}
function cmMenu(x,m,mine,canDel){const L=[["رد",()=>cmReply(x,m)]];
  if(mine)L.push(["تعديل التعليق",()=>cmEdit(x,m)]);
  if(canDel)L.push(["حذف التعليق",()=>cmDelete(x),"danger"]);
  menu2(L)}
function cmBar(t){$("cmbarT").textContent=t;$("cmbar").hidden=false}
function cmReply(x,m){CMST={mode:"reply",id:m.r||x};const h=U[m.u]?.username;cmBar("رد على "+(m.n||"مستخدم"));$("cmin").value=h?"@"+h+" ":"";$("cmin").focus()}
function cmEdit(x,m){CMST={mode:"edit",id:x};cmBar("تعديل التعليق");$("cmin").value=m.t||"";$("cmin").focus()}
function cmCancel(){CMST=null;$("cmbar").hidden=true;$("cmin").value=""}
async function cmDelete(x){if(!confirm("حذف التعليق؟"))return;try{await remove(ref(db,`posts/${CMP.k}/comments/${x}`))}catch(e){toast("تعذر الحذف: "+e.code)}}
function openComments(k,p){if(CM)CM();CM=null;CMP={k,u:p.u};CMOPEN=new Set();cmCancel();
  CM=onValue(ref(db,`posts/${k}/comments`),s=>drawCm(s.val()||{}),e=>toast("تعذر تحميل التعليقات: "+e.code));
  if(!$("cmdlg").open)$("cmdlg").showModal()}
async function sendComment(){const inp=$("cmin"),t=inp.value.trim();if(!t||!CMP)return;const st=CMST,k=CMP.k;
  try{
    if(st&&st.mode=="edit"){await update(ref(db,`posts/${k}/comments/${st.id}`),{t:t.slice(0,200),ed:true});cmCancel();return}
    const d={u:me.uid,n:me.displayName||"ضيف",t:t.slice(0,200),at:serverTimestamp()};
    if(st&&st.mode=="reply")d.r=st.id;
    await push(ref(db,`posts/${k}/comments`),d);
    cmCancel();
    if(st&&st.mode=="reply"){const par=CMV[st.id];if(par&&par.u!==me.uid)notify(par.u,{ty:"reply",pk:k,t:t.slice(0,80)}).catch(()=>{})}
    else if(CMP.u!==me.uid)notify(CMP.u,{ty:"comment",pk:k,t:t.slice(0,80)}).catch(()=>{});
    notifyMentions(t,k);
  }catch(e){toast("تعذر التعليق: "+e.code)}}
$("cmsend").onclick=sendComment;
$("cmin").onkeydown=e=>{if(e.key=="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();sendComment()}};
$("cmbarX").onclick=cmCancel;
$("cmx").onclick=()=>$("cmdlg").close();
$("cmdlg").addEventListener("close",()=>{if(CM)CM();CM=null;CMP=null;CMST=null});


$("ppub").onclick=async()=>{const f=$("pfile").files[0];if(!f)return toast("اختر صورة");const b=$("ppub");b.disabled=true;b.textContent="جارٍ النشر…";
  try{const img=await upl(f,800);await push(ref(db,"posts"),{u:me.uid,n:me.displayName||"ضيف",img,cap:$("pcap").value.trim(),at:serverTimestamp()});
    $("pdlg").close();$("pfile").value=$("pcap").value="";toast("تم النشر")}catch(e){uerr(e)}
  b.disabled=false;b.textContent="نشر"};


/* ---- الرسائل ---- */
let peer,cid,rep,cu=[],MS=[],rd=0,UC={},FL={},ucl,onceK;
const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const snip=m=>m.t||({img:"صورة",once:"صورة مؤقتة",file:"ملف",aud:"رسالة صوتية"})[m.ty]||"";
async function openMsgs(){show("msgs");sk($("clist"),5,"crow");if(!ucl){ucl=1;onValue(ref(db,"userChats/"+me.uid),s=>{UC=s.val()||{};if(vw=="msgs")drawList()})}
  const [a,b]=await Promise.all([get(ref(db,"following/"+me.uid)),get(ref(db,"followers/"+me.uid))]);FL={...a.val(),...b.val()};drawList()}
let MTAB="inbox";
function drawList(){drawNotes();const b=$("clist");b.replaceChildren();
  const conn=u=>!!(FW[u]||FR[u]);
  const at=u=>UC[u]?.at||0;
  const ids=[...new Set([...Object.keys(UC).filter(k=>UC[k]&&UC[k].last),...Object.keys(FW||{}),...Object.keys(FR||{})])].filter(i=>i!=me.uid&&!BL[i]&&!isB(i));
  const inbox=ids.filter(conn).sort((x,y)=>at(y)-at(x));
  const reqs=ids.filter(i=>!conn(i)&&UC[i]?.last).sort((x,y)=>at(y)-at(x));
  const mr=$("mreq");
  if(mr){mr.textContent=MTAB=="req"?tr("messages"):tr("requests")+(reqs.length?" ("+reqs.length+")":"");mr.onclick=()=>{MTAB=MTAB=="req"?"inbox":"req";drawList()}}
  const q=nz(($("msrch")?.value||"").trim());
  const L=(MTAB=="req"?reqs:inbox).filter(i=>!q||nz((U[i]?.name||"")+" "+(U[i]?.username||"")).includes(q));
  if(!L.length)return b.append(el("div","empty-s",MTAB=="req"?"لا توجد طلبات رسائل":"لا توجد محادثات بعد، تابع أشخاصاً أو ادخل بروفايلهم لتبدأ"));
  L.forEach(u=>{const d=U[u]||{},c=UC[u],r=el("div","crow"+(c?.unread?" un":"")),t=el("div","ct");
    const nm=el("b");nm.append(nmb(u,d.name));
    t.append(nm,el("small",0,c?.last?(c.from===me.uid?"أنت: ":"")+c.last:"رحّب بـ "+(d.name||"صديقك")+" وابدأ المحادثة"));
    r.append(av(u,d.name),t);
    if(c?.at)r.append(el("small","mtm",ago(c.at)));
    if(c?.unread)r.append(el("i","dot"));
    r.onclick=()=>openChat(u);b.append(r)})}
$("msrch").oninput=drawList;

function openChat(u){peer=u;LASTSIG="";PMK=new Set();cid=[me.uid,u].sort().join("_");show("chat");const d=U[u]||{};$("cname").replaceChildren(nmb(u,d.name));$("cav").replaceChildren(av(u,d.name));
  rep=null;$("rbar").hidden=true;$("mt").value="";btnIc();cu.forEach(f=>f());MS=[];rd=0;
  cu=[onValue(query(ref(db,`chats/${cid}/messages`),limitToLast(60)),s=>{MS=[];s.forEach(c=>{MS.push([c.key,c.val()])});drawMsgs();if(vw=="chat")markRead()}),
      onValue(ref(db,`chats/${cid}/read/${u}`),s=>{rd=s.val()||0;drawMsgs()})]}
const markRead=()=>{set(ref(db,`chats/${cid}/read/${me.uid}`),serverTimestamp());if(UC[peer]?.unread)update(ref(db,`userChats/${me.uid}/${peer}`),{unread:false})};
$("cback").onclick=()=>{cu.forEach(f=>f());cu=[];openMsgs()};
$("cname").onclick=()=>openProfile(peer);
$("cmore").onclick=()=>{const b=$("mbtns");b.innerHTML="";const A=(t,f,c)=>{const x=el("button",c,t);x.onclick=()=>{$("mdlg").close();f()};b.append(x)};A("إبلاغ عن المستخدم",()=>report(peer,null,""),"danger");A(BL[peer]?"إلغاء حظر المستخدم":"حظر المستخدم",()=>toggleBlock(peer,U[peer]?.name),"danger");$("mdlg").showModal()};
const btnIc=()=>$("sb").innerHTML=svg($("mt").value.trim()?"send":"mic");
$("mt").oninput=btnIc;$("mt").onkeydown=e=>{if(e.key=="Enter")$("sb").click()};
async function sendMsg(o){if(BL[peer])return toast("ألغِ حظر المستخدم أولاً");try{if((await get(ref(db,`blocks/${peer}/${me.uid}`))).exists())return toast("لا يمكنك مراسلة هذا المستخدم")}catch{}const base={u:me.uid,at:serverTimestamp()};if(rep){base.r=rep;rep=null;$("rbar").hidden=true}
  const pv=snip(o),a=serverTimestamp();
  await push(ref(db,`chats/${cid}/messages`),{...base,...o});
  await update(ref(db),{[`userChats/${me.uid}/${peer}`]:{last:pv,from:me.uid,at:a,unread:false},[`userChats/${peer}/${me.uid}`]:{last:pv,from:me.uid,at:a,unread:true}})}
$("sb").onclick=()=>{const t=$("mt").value.trim();if(!t)return recStart();$("mt").value="";btnIc();sendMsg({t:t.slice(0,1000)}).catch(e=>toast("تعذر الإرسال: "+(e.code||e.message)))};
$("att").onclick=()=>$("adlg").showModal();
$("a1").onclick=()=>$("fimg").click();$("a2").onclick=()=>$("fonce").click();$("a3").onclick=()=>$("ffile").click();
$("fimg").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();try{sendMsg({ty:"img",img:await upl(f,900)})}catch(x){uerr(x)}};
$("fonce").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();try{sendMsg({ty:"once",img:await upl(f,900)})}catch(x){uerr(x)}};
$("ffile").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();if(f.size>2e6)return toast("الحد الأقصى للملف 2MB");
  const r=new FileReader();r.onload=()=>sendMsg({ty:"file",f:{n:f.name,s:f.size,d:r.result}});r.readAsDataURL(f)};

/* ---- فيديو داخل المحادثة: بطاقة + مشغل داخلي + تنزيل ---- */
const isVid=n=>/\.(mp4|webm|mov|ogg|m4v)$/i.test(n||"");
function vidCard(m){const w=el("div","vcard");const v=document.createElement("video");v.src=m.f.d;v.preload="metadata";v.muted=true;v.playsInline=true;
  const p=el("div","vplay");p.innerHTML=svg("play");
  w.append(v,p,el("small","vsz",(m.f.s/1048576).toFixed(1)+" MB"));w.onclick=()=>openVid(m);return w}
function openVid(m){const d=$("vidd"),v=$("vidp");v.src=m.f.d;$("vidn").textContent=m.f.n;$("vdl").href=m.f.d;$("vdl").download=m.f.n;
  v.onloadedmetadata=()=>{const land=v.videoWidth>v.videoHeight;d.classList.toggle("land",land);d.classList.toggle("port",!land)};
  d.showModal();v.play().catch(()=>{})}
$("vidx").onclick=()=>$("vidd").close();
$("vidd").addEventListener("close",()=>{const v=$("vidp");v.pause();v.removeAttribute("src");v.load()});
let LASTSIG="",PMK=new Set();
const msgPreview=m=>m.ty=="img"?"📷 صورة":m.ty=="aud"?"🎤 رسالة صوتية":m.ty=="once"?"👁 صورة مؤقتة":m.ty=="file"?(isVid(m.f?.n)?"🎬 فيديو":"📎 ملف"):(m.t||"");
function drawMsgs(){const sg=MS.map(x=>x[0]).join(",")+"|"+rd+"|"+peer;if(sg===LASTSIG&&$("mlist").children.length)return;LASTSIG=sg;
  const l=$("mlist"),nb=l.scrollHeight-l.scrollTop-l.clientHeight<120||!l.children.length;l.innerHTML="";
  MS.forEach(([k,m])=>{try{const mine=m.u===me.uid,b=el("div","bub "+(mine?"me":"he"));
    if(m.r){const q=el("div","rq");q.append(el("b",0,m.r.n),el("span",0,m.r.t));b.append(q)}
    if(m.ty=="img"){const i=new Image();i.src=m.img;i.className="mimg";i.onclick=()=>{$("vimg").src=m.img;$("vdlg").showModal()};b.append(i)}
    else if(m.ty=="once"){const o=el("div","once"+(m.img?"":" gone"));o.innerHTML=svg("eye");o.append(el("span",0,m.img?(mine?"صورة مؤقتة (لم تُفتح بعد)":"صورة مؤقتة · اضغط للعرض"):"تم قراءتها"));
      if(m.img&&!mine)o.onclick=()=>{onceK=k;$("vimg").src=m.img;$("vdlg").showModal()};b.append(o)}
    else if(m.ty=="file"&&isVid(m.f.n)){b.append(vidCard(m))}
    else if(m.ty=="file"){const f=el("div","fc"),ic=el("div","fic");ic.innerHTML=svg("file");const t=el("div");t.style.display="grid";t.append(el("b",0,m.f.n),el("small",0,(m.f.s/1024).toFixed(0)+" KB"));
      const a=el("a","ib btn");a.href=m.f.d;a.download=m.f.n;a.innerHTML=svg("down");a.style.cssText="width:38px;height:38px;padding:0;border-radius:50%";f.append(ic,t,a);b.append(f)}
    else if(m.ty=="aud"){const v=el("div","vb"),pb=el("button","ib"),au=new Audio(m.a),wf=el("div","wf");pb.innerHTML=svg("play");
      (m.w||[]).forEach(x=>{const i=el("i");i.style.height=Math.min(100,12+x*2)+"%";wf.append(i)});
      au.ontimeupdate=()=>{const p=au.currentTime/((isFinite(au.duration)&&au.duration)||m.du||1);[...wf.children].forEach((e,i)=>e.classList.toggle("on",i/wf.children.length<p))};
      au.onended=()=>pb.innerHTML=svg("play");pb.onclick=()=>{if(au.paused){au.play();pb.innerHTML=svg("pause")}else{au.pause();pb.innerHTML=svg("play")}};
      v.append(pb,wf,el("small",0,fmt(m.du||0)));b.append(v)}
    else b.append(el("span",0,m.t));
    const s=el("small"),tm=m.at?new Date(m.at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"}):"";s.append(document.createTextNode(tm));if(mine){const sn=m.at&&rd>=m.at,t=ic(sn?"check2":"check");t.classList.add("tick");if(sn)t.classList.add("seen");s.append(t)}
    const mm=el("button");mm.innerHTML=svg("more");mm.onclick=()=>menu(k,m);s.append(mm);b.append(s);
    let tmr;b.onpointerdown=()=>tmr=setTimeout(()=>menu(k,m),500);b.onpointerup=b.onpointerleave=()=>clearTimeout(tmr);l.append(b)}catch(err){console.warn("bad msg",k,err)}});
  if(nb)l.scrollTop=l.scrollHeight}
$("vdlg").onclose=()=>{if(onceK){update(ref(db,`chats/${cid}/messages/${onceK}`),{img:null,viewed:true});onceK=null}$("vimg").src=""};
function menu(k,m){const b=$("mbtns");b.innerHTML="";const A=(t,f,c)=>{const x=el("button",c,t);x.onclick=()=>{$("mdlg").close();f()};b.append(x)};
  A("رد",()=>{rep={n:m.u===me.uid?"أنت":(U[m.u]?.name||"مستخدم"),t:snip(m).slice(0,60)};const r=$("rbar");r.hidden=false;r.innerHTML="";r.append(el("span",0,"رد على: "+rep.t));const x=el("button","ib");x.innerHTML=svg("x");x.onclick=()=>{rep=null;r.hidden=true};r.append(x);$("mt").focus()});
  if(m.t)A("نسخ",()=>{navigator.clipboard?.writeText(m.t);toast("تم النسخ")});
  if(m.u!==me.uid)A("إبلاغ عن الرسالة",()=>report(m.u,k,snip(m)),"danger");
  else A("حذف الرسالة",()=>remove(ref(db,`chats/${cid}/messages/${k}`)),"danger");
  $("mdlg").showModal()}
const WHY=["رسائل مزعجة","إساءة أو تحرش","محتوى غير لائق","احتيال أو انتحال","أخرى"];
function report(u,mid,txt){const b=$("rwhy");b.innerHTML="";WHY.forEach(w=>{const x=el("button",0,w);x.onclick=async()=>{$("rdlg").close();
  await push(ref(db,"reports"),{by:me.uid,byN:me.displayName||"",u,uN:U[u]?.name||"",cid:cid||null,mid,txt:txt.slice(0,200),why:w,at:serverTimestamp()});toast("تم إرسال البلاغ للإدارة")};b.append(x)});$("rdlg").showModal()}

/* ---- الرسائل الصوتية ---- */
let mr,chunks,rt,wv,ac,t0;
async function recStart(){try{const st=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(st);chunks=[];wv=[];mr.ondataavailable=e=>chunks.push(e.data);mr.start();
  ac=new AudioContext();const an=ac.createAnalyser();an.fftSize=256;ac.createMediaStreamSource(st).connect(an);const buf=new Uint8Array(an.frequencyBinCount);t0=Date.now();
  rt=setInterval(()=>{an.getByteFrequencyData(buf);wv.push(Math.round(buf.reduce((a,b)=>a+b,0)/buf.length));const d=(Date.now()-t0)/1000;$("rtm").textContent=fmt(d);if(d>90)recStop(true)},200);
  $("rec").hidden=false;$("comp").hidden=true}catch{toast("اسمح بالوصول للمايكروفون")}}
function recStop(go){clearInterval(rt);const st=mr.stream,du=(Date.now()-t0)/1000;
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());ac.close();if(!go||du<1)return;
    const d=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(new Blob(chunks,{type:mr.mimeType}))});
    const n=28,w=[],k=Math.max(1,wv.length/n);for(let i=0;i<n;i++)w.push(wv[Math.floor(i*k)]||2);sendMsg({ty:"aud",a:d,du,w}).catch(e=>toast("تعذر إرسال الصوت: "+(e.code||e.message)))};
  mr.stop();$("rec").hidden=true;$("comp").hidden=false}
$("rcx").onclick=()=>recStop(false);$("rok").onclick=()=>recStop(true);


/* ---- الإدارة والحظر والدعم ---- */
const ADMIN="hrh30956@gmail.com";let BAN,unb,bt,banU,adt="stats",supU,supBack,sunsub;
const leftT=ms=>{const m=Math.max(1,Math.ceil(ms/6e4));if(m<60)return m+" دقيقة";const h=Math.floor(m/60);if(h<48)return h+" ساعة";const d=Math.floor(h/24);return d<730?d+" يوم":Math.floor(d/365)+" سنة"};
function watchBan(u){unb?.();BAN=null;let got=0;const go=()=>{if(!got){got=1;applyBan()}};
  unb=onValue(ref(db,"bans/"+u.uid),s=>{got=1;BAN=s.val();applyBan()},e=>{console.warn("bans read failed:",e.code);go()});
  setTimeout(go,6000)}
function applyBan(){clearTimeout(bt);const act=BAN&&(BAN.until==0||BAN.until>now());
  if(act){show("banned");$("bdet").textContent=(BAN.reason?"السبب: "+BAN.reason+" — ":"")+(BAN.until?"ينتهي بعد "+leftT(BAN.until-now()):"حظر دائم");if(BAN.until)bt=setTimeout(applyBan,Math.min(BAN.until-now()+500,2e9))}
  else if(!vw||["login","register","banned"].includes(vw))gate()}
$("bout").onclick=logout;$("bsup").onclick=()=>openSup(me.uid,()=>show("banned"));
$("dsup").onclick=()=>openSup(me.uid,()=>show("dev"));
function openSup(uid,back){supU=uid;supBack=back;show("sup");$("sname").textContent=uid===me.uid?"الدعم الفني":(U[uid]?.name||"مستخدم");sunsub?.();
  sunsub=onValue(query(ref(db,"support/"+uid),limitToLast(80)),s=>{const l=$("smlist");l.innerHTML="";
    s.forEach(c=>{const m=c.val(),b=el("div","bub "+(m.f===me.uid?"me":"he"));b.append(el("span",0,m.t),el("small",0,(m.adm?"الإدارة · ":"")+(m.at?new Date(m.at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"}):"")));l.append(b)});l.scrollTop=l.scrollHeight});
  if(me.email==ADMIN&&uid!==me.uid)update(ref(db,"supportMeta/"+uid),{unread:false})}
$("sback").onclick=()=>{sunsub?.();supBack()};
$("ssend").onclick=async()=>{const t=$("st").value.trim();if(!t)return;$("st").value="";const a=serverTimestamp(),adm=me.email==ADMIN;
  await push(ref(db,"support/"+supU),{f:me.uid,t:t.slice(0,800),at:a,adm});
  await update(ref(db,"supportMeta/"+supU),adm?{last:t.slice(0,60),at:a,unread:false}:{name:me.displayName||"مستخدم",last:t.slice(0,60),at:a,unread:true})};
$("st").onkeydown=e=>{if(e.key=="Enter")$("ssend").click()};

[["stats","الإحصاءات"],["users","المستخدمون"],["bans","المحظورون"],["reps","البلاغات"],["sup","الدعم"]].forEach(([k,n])=>{const x=el("button",0,n);x.dataset.t=k;x.onclick=()=>adTab(k);$("atabs").append(x)});
$("adminb").onclick=()=>{show("admin");adTab(adt)};
function banDlg(uid,name){banU=uid;$("btitle").textContent="حظر "+(name||"مستخدم");$("bdlg").showModal()}
$("bgo").onclick=async()=>{const un=$("bunit").value,n=+$("bnum").value||1,ms={m:6e4,h:36e5,d:864e5,y:31536e6}[un];
  const until=un=="p"?0:now()+n*ms;await set(ref(db,"banned/"+banU),until);await set(ref(db,"bans/"+banU),{until,reason:$("brs").value.trim(),at:serverTimestamp(),name:U[banU]?.name||""});$("bdlg").close();$("brs").value="";toast("تم الحظر");adTab(adt)};
async function adTab(t){adt=t;[...$("atabs").children].forEach(b=>b.classList.toggle("act",b.dataset.t==t));const b=$("abody");b.innerHTML="";
  const g=async p=>(await get(ref(db,p))).val()||{},btn=(x,f,c)=>{const y=el("button",c,x);y.onclick=f;return y};
  const row=(box,u,n,sub,...bs)=>{const r=el("div","crow"),x=el("div","ct");x.append(el("b",0,n||"مستخدم"),el("small",0,sub||""));r.append(av(u,n),x);bs.forEach(y=>r.append(y));box.append(r);return r};
  const none=x=>b.append(el("div","empty-s",x));
  if(t=="stats"){const [r,bn]=await Promise.all([g("reports"),g("bans")]),w=el("div","grid");
    [["المستخدمون",Object.keys(U).length],["الغرف",all.length],["البلاغات",Object.keys(r).length],["المحظورون",Object.keys(bn).length]].forEach(([a,n])=>{const c=el("div","card");c.append(el("h2",0,n),el("p","mut",a));w.append(c)});b.append(w)}
  else if(t=="users"){const bn=await g("bans"),q=el("input"),L=el("div");q.placeholder="ابحث بالاسم أو اليوزر…";b.append(q,L);
    const d=()=>{L.innerHTML="";Object.entries(U).filter(([k,v])=>{const t=q.value.toLowerCase().replace(/^@/,"");return (v.name||"").toLowerCase().includes(t)||(v.username||"").toLowerCase().includes(t)}).forEach(([k,v])=>row(L,k,v.name,(v.username?"@"+v.username+" · ":"")+(bn[k]?"محظور":k),btn("اليوزر",()=>adUser(k,v)),
      btn(VF[k]?"إلغاء التوثيق":"توثيق",async()=>{try{if(VF[k]){await remove(ref(db,"verified/"+k));delete VF[k]}else{await set(ref(db,"verified/"+k),true);VF[k]=true}d()}catch(e){toast("تعذر: "+e.code)}},VF[k]?"":"pri"),bn[k]?btn("رفع الحظر",async()=>{await unban(k);adTab("users")}):btn("حظر",()=>banDlg(k,v.name),"danger")))};q.oninput=d;d()}
  else if(t=="bans"){const bn=await g("bans"),ks=Object.keys(bn);
    if(!ks.length)return none("لا يوجد محظورون");
    b.append(btn("رفع الحظر عن الجميع",async()=>{if(confirm("رفع الحظر عن جميع المحظورين؟")){await unbanAll();adTab("bans")}},"danger"));
    ks.forEach(k=>{const x=bn[k];row(b,k,x.name||U[k]?.name,(x.until?(x.until<now()?"منتهي":"ينتهي بعد "+leftT(x.until-now())):"دائم")+(x.reason?" · "+x.reason:""),btn("رفع",async()=>{await unban(k);adTab("bans")}))})}
  else if(t=="reps"){const rp=await g("reports"),ks=Object.keys(rp).sort((x,y)=>(rp[y].at||0)-(rp[x].at||0));if(!ks.length)return none("لا توجد بلاغات");
    ks.forEach(k=>{const r=rp[k],c=el("div","card rep"),isR=r.kind=="room",hd=el("div","rhd"),w=el("div");
      w.append(el("b",0,r.byN||"مستخدم"),el("small",0,"مبلّغ · "+ago(r.at)));hd.append(av(r.by,r.byN),w,el("span","tag",isR?"غرفة":r.mid?"رسالة":"مستخدم"));
      c.append(hd,el("div","rtg",isR?"الغرفة: "+(r.rn||r.rid)+(r.roN?" — مالكها: "+r.roN:""):"ضد: "+(r.uN||r.u)),el("div","rwhy","نوع البلاغ: "+r.why));
      if(r.txt)c.append(el("p","rtx",r.txt));
      if(r.img){const im=new Image();im.src=r.img;im.className="rimg";im.onclick=()=>{$("vimg").src=r.img;$("vdlg").showModal()};c.append(im)}
      const subj=isR?"الغرفة «"+(r.rn||"")+"»":"المستخدم «"+(r.uN||"")+"»";
      const fin=ok=>async()=>{try{await notify(r.by,{ty:"sys",ok:ok?1:0,t:ok?"تم تلبية بلاغك بخصوص "+subj+" واتخاذ الإجراء المناسب. شكراً لمساعدتك في إبقاء XWatch آمناً.":"تمت مراجعة بلاغك بخصوص "+subj+" ولم يتبيّن وجود أي مخالفة. نشكرك على اهتمامك بسلامة المجتمع."});
        await remove(ref(db,"reports/"+k));toast(ok?"تم إرسال إشعار التلبية للمبلّغ":"تم إرسال إشعار الرفض للمبلّغ");adTab("reps")}catch(e){toast("تعذر الإرسال: "+e.code)}};
      const a1=el("div","row");a1.append(btn("تم تلبية البلاغ",fin(1),"pri"),btn("رفض البلاغ",fin(0),"danger"));
      const a2=el("div","row");
      if(isR){a2.append(btn("حذف الغرفة",async()=>{if(confirm("حذف الغرفة نهائياً؟")){await remove(ref(db,"rooms/"+r.rid));toast("تم حذف الغرفة")}}),btn("حظر المالك",()=>banDlg(r.ro,r.roN)))}
      else{a2.append(btn("حظر المستخدم",()=>banDlg(r.u,r.uN)));if(r.mid)a2.append(btn("حذف الرسالة",()=>remove(ref(db,`chats/${r.cid}/messages/${r.mid}`)).then(()=>toast("تم الحذف"))))}
      c.append(a1,a2);b.append(c)})}
  else if(t=="sup"){const sm=await g("supportMeta"),ks=Object.keys(sm).sort((x,y)=>(sm[y].at||0)-(sm[x].at||0));if(!ks.length)return none("لا توجد رسائل دعم");
    ks.forEach(k=>{const r=row(b,k,sm[k].name,sm[k].last);if(sm[k].unread)r.append(el("i","dot"));r.onclick=()=>openSup(k,()=>{show("admin");adTab("sup")})})}}

/* ---- تثبيت التطبيق ---- */
let ip;addEventListener("beforeinstallprompt",e=>{e.preventDefault();ip=e;$("inst").hidden=false});
$("inst").onclick=async()=>{if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$("inst").hidden=true};


/* ---- اللغة (عربي / إنجليزي) ---- */
const TR={ar:{home:"الرئيسية",moments:"المنشورات",messages:"الرسائل",notifications:"الإشعارات",profile:"حسابي",settings:"الإعدادات",library:"المكتبة",favorites:"المفضلة",history:"سجل المشاهدة",follow:"المتابعات",dev:"المطوّر",logout:"خروج",live:"الغرف المباشرة",account:"الحساب",privacy:"الخصوصية",legal:"المعلومات القانونية",appearance:"المظهر",language:"اللغة",requests:"الطلبات",add_note:"+ ملاحظة",edit:"تعديل",delete:"حذف",reply:"رد",like:"إعجاب",liked:"أُعجب",search_msgs:"ابحث في الرسائل…",note_title:"ملاحظتك",note_ph:"ملاحظة قصيرة (تظهر 24 ساعة)",publish:"نشر",cancel:"إلغاء",your_note:"ملاحظتك",note_liked:"أعجب بملاحظتك",note_saved:"تم حفظ الملاحظة",note_too_long:"الملاحظة طويلة"},
 en:{home:"Home",moments:"Posts",messages:"Messages",notifications:"Notifications",profile:"Profile",settings:"Settings",library:"Library",favorites:"Favorites",history:"Watch history",follow:"Following",dev:"Developer",logout:"Log out",live:"Live rooms",account:"Account",privacy:"Privacy",legal:"Legal",appearance:"Appearance",language:"Language",requests:"Requests",add_note:"+ Note",edit:"Edit",delete:"Delete",reply:"Reply",like:"Like",liked:"Liked",search_msgs:"Search messages…",note_title:"Your note",note_ph:"Short note (visible 24 hours)",publish:"Post",cancel:"Cancel",your_note:"Your note",note_liked:"liked your note",note_saved:"Note saved",note_too_long:"Note is too long"}};
let LG=localStorage.xwlang||((navigator.language||"ar").toLowerCase().startsWith("ar")?"ar":"en");
const tr=k=>(TR[LG]&&TR[LG][k])||TR.ar[k]||k;
function applyLang(){document.documentElement.lang=LG;document.documentElement.dir=LG=="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=tr(e.dataset.t));
  document.querySelectorAll("[data-tp]").forEach(e=>e.placeholder=tr(e.dataset.tp));
  document.querySelectorAll("#slang button").forEach(b=>b.classList.toggle("act",b.dataset.v==LG))}
function setLang(v){LG=v;localStorage.xwlang=v;applyLang();drawNotes();drawList();if(vw=="notifs")drawN()}
$("slang").onclick=e=>{const v=e.target.closest("button")?.dataset.v;if(v)setLang(v)};


/* ---- الملاحظات (تظهر 24 ساعة) ---- */
let NOTES={};const NTL=24*3600*1000;
const activeNote=u=>{const n=NOTES[u];return n&&n.t&&(now()-(n.at||0))<NTL?n:null};
function loadNotes(){onValue(ref(db,"notes"),s=>{NOTES=s.val()||{};drawNotes()},e=>console.warn("notes read failed:",e.code))}
function drawNotes(){const box=$("nstrip");if(!box)return;box.replaceChildren();
  const addCard=(u,n,isMe)=>{const c=el("div","ncard");c.append(av(u,U[u]?.name||me.displayName));
    c.append(el("div","nbub",n?n.t:(isMe?tr("add_note"):"")));
    c.onclick=()=>isMe?ownNoteMenu():peerNoteMenu(u,n);box.append(c)};
  addCard(me.uid,activeNote(me.uid),true);
  [...new Set([...Object.keys(FW||{}),...Object.keys(FR||{})])].filter(u=>u!=me.uid&&!BL[u]&&!isB(u)&&activeNote(u)).forEach(u=>addCard(u,activeNote(u),false))}
function openNoteDlg(text){$("notein").value=text||"";$("notedlg").showModal();$("notein").focus()}
function ownNoteMenu(){const n=activeNote(me.uid);if(!n)return openNoteDlg("");
  menu2([[tr("edit"),()=>openNoteDlg(n.t)],[tr("delete"),()=>remove(ref(db,"notes/"+me.uid)).catch(e=>toast(e.code)),"danger"]])}
function peerNoteMenu(u,n){const liked=!!(NOTES[u]&&NOTES[u].likes&&NOTES[u].likes[me.uid]);
  menu2([[tr("reply"),()=>{openChat(u);$("mt").value="↩ "+n.t+": ";$("mt").focus()}],[liked?tr("liked"):tr("like"),()=>{if(liked)return;set(ref(db,`notes/${u}/likes/${me.uid}`),true).then(()=>notify(u,{ty:"nlike",t:n.t.slice(0,60)})).catch(e=>toast(e.code))}]])}
$("notesave").onclick=async()=>{const v=$("notein").value.trim();if(!v)return;if(v.length>60)return toast(tr("note_too_long"));
  try{const cur=activeNote(me.uid);
    if(cur)await update(ref(db,"notes/"+me.uid),{t:v});else await set(ref(db,"notes/"+me.uid),{t:v,at:serverTimestamp()});
    $("notedlg").close();toast(tr("note_saved"))}catch(e){toast("تعذر الحفظ: "+e.code)}};


/* ---- إشعارات فورية: شريط داخل الموقع + إشعار الجهاز ---- */
let NSEEN=null,LASTUN=null,BTM=null;
const notifText=n=>({like:"أعجب بمنشورك",comment:"علّق على منشورك",reply:"رد على تعليقك",mention:"ذكرك في تعليق",nlike:"أعجب بملاحظتك",follow:"بدأ بمتابعتك",facc:"قبل طلب متابعتك",freq:"أرسل لك طلب متابعة",sys:n.t||"تنبيه جديد"}[n.ty]||"إشعار جديد");
function bannerShow(u,name,text,onc){const b=$("banner");if(!b)return;
  const av0=b.querySelector(".bav");av0.replaceChildren(av(u,name));
  $("bn_t").textContent=name||"XWatch";$("bn_b").textContent=text;b.hidden=false;
  clearTimeout(BTM);BTM=setTimeout(()=>b.hidden=true,4500);
  b.onclick=()=>{b.hidden=true;onc&&onc()}}
function sysNotify(title,body,tag){if(!document.hidden||!("Notification" in window)||Notification.permission!="granted")return;
  navigator.serviceWorker?.ready.then(r=>r.showNotification(title,{body,icon:"icon-192.png",tag:tag||String(Date.now())})).catch(()=>{})}
function checkNewNotifs(){const keys=Object.keys(N);
  if(NSEEN){keys.filter(k=>!NSEEN.has(k)&&!N[k].read&&nVis(N[k])).forEach(k=>{const n=N[k],txt=notifText(n),nm=n.fn||"XWatch";
    bannerShow(n.from,nm,txt,()=>{show("notifs");NTAB=IS_INTER(n)?"inter":"notif";drawN()});sysNotify(nm,txt,k)})}
  NSEEN=new Set(keys)}
const IS_INTER=n=>["like","comment","reply","mention","nlike"].includes(n.ty);
let LASTAT=null;
function checkNewMsgs(){const cur={};Object.keys(UC).forEach(k=>{const c=UC[k];if(c&&c.last&&c.from!==me.uid&&!BL[k])cur[k]=c.at||0});
  if(LASTAT){Object.keys(cur).filter(k=>cur[k]>(LASTAT[k]||0)).forEach(k=>{const c=UC[k],nm=U[k]?.name||"";
    bannerShow(k,nm,c.last,()=>openChat(k));sysNotify(nm||"رسالة جديدة",c.last,"msg_"+k)})}
  LASTAT=cur}
function enableNotifs(){if(!("Notification" in window))return toast("المتصفح ما يدعم الإشعارات");
  Notification.requestPermission().then(p=>{toast(p=="granted"?"تم تفعيل إشعارات الجهاز":"لم تُفعّل الإشعارات");updNotifBtn()})}
function updNotifBtn(){const b=$("nperm");if(!b)return;b.textContent=("Notification" in window)?(Notification.permission=="granted"?"مفعّلة":"تفعيل"):"غير مدعوم";b.disabled=Notification.permission=="granted"}
$("nperm").onclick=enableNotifs;


/* ---- عجلة الحظ (عرض تجريبي: الاحتمالات تُطبّق على السيرفر لاحقاً) ---- */
const WHEEL_PRIZES=[{v:50,w:25},{v:100,w:20},{v:200,w:15},{v:500,w:12},{v:1000,w:10},{v:2000,w:7},{v:5000,w:6},{v:10000,w:5}];
let WANG=0,AC=null;
const wheelCol=["#7C3AED","#A855F7","#6D28D9","#C084FC","#7C3AED","#A855F7","#6D28D9","#F59E0B"];
function drawWheel(){const cv=$("wheelC"),x=cv.getContext("2d"),R=cv.width/2,n=WHEEL_PRIZES.length,A=2*Math.PI/n;
  x.clearRect(0,0,cv.width,cv.height);x.save();x.translate(R,R);x.rotate(WANG);
  WHEEL_PRIZES.forEach((p,i)=>{x.beginPath();x.moveTo(0,0);x.arc(0,0,R-8,i*A,(i+1)*A);x.closePath();x.fillStyle=wheelCol[i];x.fill();
    x.strokeStyle="#fff3";x.lineWidth=3;x.stroke();
    x.save();x.rotate(i*A+A/2);x.fillStyle="#fff";x.font="bold 30px system-ui";x.textAlign="right";x.textBaseline="middle";
    x.fillText(p.v>=1000?(p.v/1000)+"K":p.v,R-30,0);x.restore()});
  x.beginPath();x.arc(0,0,58,0,2*Math.PI);x.fillStyle="#1e1b4b";x.fill();x.strokeStyle="#A855F7";x.lineWidth=6;x.stroke();
  x.fillStyle="#fff";x.font="bold 24px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("X",0,2);x.restore()}
function beep(f,d,t=0,type="sine",v=0.08){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(AC.destination);const s=AC.currentTime+t;o.start(s);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(0.0001,s+d);o.stop(s+d+0.02)}catch{}}
function pickPrize(){let r=Math.random()*100,acc=0;for(let i=0;i<WHEEL_PRIZES.length;i++){acc+=WHEEL_PRIZES[i].w;if(r<acc)return i}return WHEEL_PRIZES.length-1}
async function api(path,body){try{const t=await auth.currentUser.getIdToken();const h={Authorization:"Bearer "+t};const o={method:"POST",headers:h};if(body){h["Content-Type"]="application/json";o.body=JSON.stringify(body)}const r=await fetch(path,o);return await r.json()}catch(e){return {ok:false,msg:"تعذر الاتصال بالسيرفر"}}}
const VIP_NAMES=["","برونزي","فضي","ذهبي","بلاتيني","ماسي","تاج","ملكي","أسطوري","كوكبي","إمبراطوري","خالد","الأساطير"];
function setVip(l){const b=$("xvip");if(!b)return;if(!l){b.hidden=true;return}b.hidden=false;b.className="vipb lv"+l;const im=new Image();im.src="vip"+l+".svg";im.alt="";im.className="xvipimg";const tx=document.createElement("span");tx.textContent="VIP "+l+" · "+VIP_NAMES[l];b.replaceChildren(im,tx)}
function loadCoins(){onValue(ref(db,"coins/"+me.uid),s=>{const v=s.val()||{};const b=(v.bal||0).toLocaleString("en");if($("xbal"))$("xbal").textContent=b;if($("shopBal"))$("shopBal").textContent=b+" XCoin";setVip(v.vip||0)},()=>{})}
async function claimGifts(){const w=await api("/api/welcome");if(w.granted)toast("🎁 هدية الترحيب: 100 XCoin");openDaily()}
const DAILY_DAY=864e5;
async function openDaily(force){const v=(await get(ref(db,"coins/"+me.uid))).val()||{};
  const last=v.dailyAt||0,now=Date.now(),claimable=!last||now-last>=DAILY_DAY;
  const cont=last>0&&now-last<2*DAILY_DAY;
  const cur=claimable?(cont?((v.streak||0)%7)+1:1):(v.streak||1);
  const grid=$("dgrid");grid.replaceChildren();
  for(let d=1;d<=7;d++){const done=claimable?d<cur:d<=cur,t=el("div","dt"+(done?" done":"")+(d==cur?" today":"")+(d==7?" vip":""));
    t.append(el("b",0,d==7?"VIP 1":"اليوم "+d),el("span",0,"+"+(100+50*(d-1)).toLocaleString("en")),el("small",0,done?"✓ استلمت":(d==cur&&claimable?"اليوم":"")));grid.append(t)}
  $("dsub").textContent=claimable?"اجمع هديتك اليوم وحافظ على السلسلة":"رجعت لك الهدية بعد "+Math.ceil((last+DAILY_DAY-now)/3600000)+" ساعة تقريباً";
  $("dgo").disabled=!claimable;
  if((claimable||force)&&!$("dailyd").open)$("dailyd").showModal()}
$("dgo").onclick=async()=>{$("dgo").disabled=true;const d=await api("/api/daily");
  if(d.granted){toast("🎁 حصلت "+d.reward.toLocaleString("en")+" XCoin");if(d.day==7)toast("👑 فتحت VIP 1!")}else toast(d.msg||"تعذر الاستلام");
  $("dailyd").close()};
$("dclose").onclick=()=>$("dailyd").close();

let WSPIN=false;
async function spinWheel(){if(WSPIN)return;WSPIN=true;$("spinBtn").disabled=true;$("wres").textContent="...";
  const r=await api("/api/spin");
  if(!r.ok){WSPIN=false;$("spinBtn").disabled=false;$("wres").textContent=r.msg||"تعذر اللف";return}
  const idx=r.idx,n=WHEEL_PRIZES.length,A=2*Math.PI/n,TAU=2*Math.PI;
  const base=(((-Math.PI/2-(idx*A+A/2))%TAU)+TAU)%TAU;
  const start=WANG,delta=(((base-start)%TAU)+TAU)%TAU;
  const dist=delta+TAU*(5+Math.floor(Math.random()*3));
  const t0=performance.now(),D=5200;let lastSlice=-1;
  const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,4);
    WANG=start+dist*e;
    const slice=Math.floor((((-Math.PI/2-WANG)%TAU)+2*TAU)%TAU/A);
    if(slice!==lastSlice){lastSlice=slice;beep(900-k*400,0.04,0,"square",0.05)}
    drawWheel();
    if(k<1)requestAnimationFrame(step);
    else{WSPIN=false;$("spinBtn").disabled=false;
      $("wres").textContent=idx==n-1?"🎉 الجائزة الكبرى! "+r.v.toLocaleString("en")+" XCoin":"ربحت "+r.v.toLocaleString("en")+" XCoin";
      if(idx==n-1){[523,659,784,1046].forEach((f,i)=>beep(f,0.35,i*0.12,"triangle",0.12))}else beep(660,0.2,0,"sine",0.1)}};
  requestAnimationFrame(step)}
$("wheelBtn").onclick=()=>{drawWheel();$("wheeld").showModal()};
$("wheelX").onclick=()=>$("wheeld").close();
$("spinBtn").onclick=spinWheel;
drawWheel();


/* ---- ربط تيليجرام بدون تسجيل دخول: افتح البوت، ثم تحقّق من الانضمام للقناة ---- */
function renderTg(){const box=$("tgbox");if(!box||box.dataset.ready)return;box.dataset.ready=1;box.replaceChildren();
  const b1=el("button","pri","افتح البوت للربط");const b2=el("button","lnk","تحقق واستلم 50 XCoin");
  b1.onclick=async()=>{b1.disabled=true;const r=await api("/api/tg-link");b1.disabled=false;
    if(r.ok){window.open(r.url,"_blank","noopener");toast("اضغط Start في البوت، ثم ارجع واضغط تحقق")}else toast(r.msg||"تعذر")};
  b2.onclick=async()=>{b2.disabled=true;const r=await api("/api/tg-claim");b2.disabled=false;toast(r.msg||"تعذر")};
  box.append(b1,b2)}

/* ---- رتب VIP: شراء بالعملات (الرتبة التالية فقط) ---- */
const VIP_PRICES=[0,1000,2500,5000,9000,15000,25000,40000,65000,100000,160000,250000];
async function drawVipShop(){const box=$("vipList");if(!box)return;box.replaceChildren();
  const PR=((await get(ref(db,"site/config/vipPrices"))).val()) || VIP_PRICES;
  const v=(await get(ref(db,"coins/"+me.uid))).val()||{};const cur=v.vip||0;
  for(let l=1;l<=12;l++){const cd=el("div","vipcard lv"+l);
    const b=new Image();b.src="vip"+l+".svg";b.alt="VIP "+l+" · "+VIP_NAMES[l];b.className="vipimg";b.loading="lazy";
    const pr=el("small",0,Number(PR[l]||VIP_PRICES[l]).toLocaleString("en")+" XCoin");
    const bt=el("button",l==cur+1?"pri":"lnk",l<=cur?"مفعّلة ✓":(l==cur+1?"اشترِ":"مقفلة"));
    bt.disabled=l!=cur+1;
    bt.onclick=async()=>{bt.disabled=true;const r=await api("/api/buy-vip",{level:l});toast(r.ok?"👑 تمت ترقيتك إلى VIP "+l:(r.msg||"تعذر"));drawVipShop()};
    cd.append(b,pr,bt);box.append(cd)}}


/* ---- صفحة المهام ---- */
function drawTasks(){renderTg();loadCoins()}
$("dailyBtn").onclick=()=>openDaily(true);

/* ---- شراء العملات: باقات + محادثة خاصة مع الإدارة ---- */
const DEF_SHOP=[{c:500},{c:1000},{c:5000},{c:10000}];
async function drawShop(){const box=$("shopList");box.replaceChildren();
  const L=((await get(ref(db,"site/shop"))).val())||DEF_SHOP;
  (Array.isArray(L)?L:Object.values(L)).forEach(p=>{const cd=el("div","shopcard");
    const im=new Image();im.src="xcoin.png";im.alt="";
    cd.append(im,el("b",0,Number(p.c).toLocaleString("en")+" XCoin"),el("small",0,p.p?String(p.p):"تواصل للسعر"));
    const bt=el("button","pri","شراء");bt.onclick=()=>buyCoins(p.c);cd.append(bt);box.append(cd)})}
async function buyCoins(c){const oid=(await get(ref(db,"site/ownerUid"))).val();
  if(!oid||oid==me.uid)return toast(oid?"هذا حسابك":"قسم الشراء غير متاح حالياً");
  await openChat(oid);
  $("cname").textContent="قسم شراء العملات";
  const im=new Image();im.src="xcoin.png";im.className="avs-img";$("cav").replaceChildren(im);
  $("mt").value="أريد شراء "+Number(c).toLocaleString("en")+" XCoin";$("mt").focus()}
$("shopBtn").onclick=()=>show("shop");


/* ---- نافذة الترحيب (تتحكم فيها الإدارة من site/popup) ---- */
function showPromo(p,key){
  $("promoTx").textContent=p.text||"";
  const im=$("promoImg");if(p.img){im.src=p.img;im.hidden=false}else im.hidden=true;
  const bx=$("promoBtns");bx.replaceChildren();
  (p.buttons||[]).forEach((b,i)=>{const bt=el("button",b.primary?"pri":"",b.label||"...");
    bt.onclick=async()=>{
      if(b.type=="link"){if(b.url)window.open(b.url,"_blank","noopener");if(key)localStorage.setItem(key,"1");$("promod").close();return}
      if(b.type=="coins"){if(!key)return toast("هذي معاينة فقط");bt.disabled=true;const r=await api("/api/popup-claim",{i});
        toast(r.ok?"🎁 حصلت "+Number(r.amount).toLocaleString("en")+" XCoin":(r.msg||"تعذر"));
        if(r.ok||/قبل/.test(r.msg||"")){localStorage.setItem(key,"1");$("promod").close()}else bt.disabled=false}};
    bx.append(bt)});
  if(!$("promod").open)$("promod").showModal();
  if(key)$("promod").addEventListener("close",()=>localStorage.setItem(key,"1"),{once:true})}
async function loadPopup(){try{const p=(await get(ref(db,"site/popup"))).val();if(!p||!p.version)return;
  const key="xwp_"+p.version;if(localStorage.getItem(key))return;showPromo(p,key)}catch(e){console.warn("popup:",e)}}
$("promoX").onclick=()=>$("promod").close();


/* ---- لوحة الإدارة (داشبورد) ---- */
const DASH_BAR=(vals,labels,cls)=>{const mx=Math.max(1,...vals);const wrap=el("div","dbars");
  vals.forEach((v,i)=>{const col=el("div","dcol");const b=el("div","dbar "+(cls||""));b.style.height=Math.max(4,(v/mx)*100)+"%";b.title=v;
    col.append(el("small","dval",String(v)),b,el("small","dlab",labels[i]));wrap.append(col)});return wrap};
let PB=[];
const ADM={tab:"overview",stats:null};
const DEF_VIP=[0,1000,2500,5000,9000,15000,25000,40000,65000,100000,160000,250000];
function pbRow(bt){const r=el("div","pbrow");
  const lab=document.createElement("input");lab.placeholder="نص الزر";lab.value=bt.label||"";lab.oninput=()=>bt.label=lab.value;
  const ty=document.createElement("select");[["coins","عملات"],["link","رابط"]].forEach(([v,t])=>ty.add(new Option(t,v)));ty.value=bt.type||"coins";
  const val=document.createElement("input");
  const sync=()=>{const isC=ty.value=="coins";val.type=isC?"number":"url";val.placeholder=isC?"عدد العملات":"https://…";val.value=isC?(bt.amount||""):(bt.url||"")};
  val.oninput=()=>{if(ty.value=="coins")bt.amount=Number(val.value);else bt.url=val.value};
  ty.onchange=()=>{bt.type=ty.value;sync()};sync();
  const pr=document.createElement("input");pr.type="checkbox";pr.checked=!!bt.primary;pr.onchange=()=>bt.primary=pr.checked;
  const pl=el("label","pchk");pl.append(pr,document.createTextNode(" أساسي"));
  const rm=el("button","lnk","حذف");rm.onclick=()=>{PB=PB.filter(x=>x!==bt);r.remove()};
  r.append(lab,ty,val,pl,rm);return r}
const ADM_TABS=[["overview","نظرة عامة","stats"],["users","المستخدمون","users"],["reports","البلاغات","reports"],["rooms","الغرف","owner"],["broadcast","إشعار جماعي","owner"],["economy","الاقتصاد","economy"],["shop","المتجر","owner"],["popup","نافذة الترحيب","owner"],["audit","السجل","owner"],["backup","النسخ","owner"],["mods","المشرفون","owner"],["system","النظام","owner"]];
let MYPERM=[];
const isOwnerAdm=()=>!!(me&&me.email==ADMIN);
const canTab=perm=>isOwnerAdm()||(perm!=="owner"&&MYPERM.includes(perm));
async function loadMyPerms(){try{const v=(await get(ref(db,"admins/"+me.uid))).val();MYPERM=(v&&v.perms)||[];show(vw||"lobby")}catch(e){}}
function admCard(t,body){const p=el("div","dpanel");p.append(el("h3",0,t));body.forEach(x=>p.append(x));return p}
function admField(label,input){const w=el("label","afield");w.append(el("span",0,label),input);return w}
function numIn(v,min){const i=document.createElement("input");i.type="number";i.min=String(min??0);i.value=v??"";return i}
async function drawDash(){
  const root=$("dashBody");root.replaceChildren();
  const tabs=el("div","dtabs");ADM_TABS.filter(([k,t,p])=>canTab(p)).forEach(([k,t])=>{const b=el("button",ADM.tab==k?"dtab act":"dtab",t);b.onclick=()=>{ADM.tab=k;drawDash()};tabs.append(b)});
  root.append(tabs);const body=el("div","dbody");root.append(body);
  body.append(el("div","empty-s","جاري التحميل…"));
  try{
    if(ADM.tab=="overview")await admOverview(body);
    else if(ADM.tab=="users")admUsers(body);
    else if(ADM.tab=="reports")await admReports(body);
    else if(ADM.tab=="mods")await admMods(body);
    else if(ADM.tab=="rooms")await admRooms(body);
    else if(ADM.tab=="broadcast")admBroadcast(body);
    else if(ADM.tab=="audit")await admAudit(body);
    else if(ADM.tab=="backup")admBackup(body);
    else if(ADM.tab=="economy")await admEconomy(body);
    else if(ADM.tab=="shop")await admShop(body);
    else if(ADM.tab=="popup")await admPopup(body);
    else admSystem(body);
  }catch(e){body.replaceChildren(el("div","empty-s","تعذر التحميل: "+(e.message||e)))}}
async function admOverview(body){const r=await api("/api/admin-stats");body.replaceChildren();
  if(!r.ok)return body.append(el("div","empty-s",r.msg||"تعذر تحميل البيانات"));
  const kpi=(t,v)=>{const k=el("div","kpi");k.append(el("small",0,t),el("b",0,Number(v).toLocaleString("en")));return k};
  const g=el("div","kpis");g.append(kpi("المستخدمون",r.users),kpi("العملات المتداولة",r.circulation),kpi("أعضاء VIP",r.vipUsers),kpi("الهدية الأساسية",r.base));body.append(g);
  body.append(admCard("هدايا اليوم (آخر 7 أيام)",[DASH_BAR(r.daily.map(d=>d.claims),r.daily.map(d=>d.day.slice(5)),"a")]));
  body.append(admCard("توزيع رتب VIP",[DASH_BAR(r.vipDist,r.vipDist.map((_,i)=>String(i+1)),"v")]));
  const ev=r.events||[];if(ev.length)body.append(admCard("التسجيلات والنشاط (آخر 7 أيام)",[DASH_BAR(ev.map(e=>e.signup||0),ev.map(e=>e.day.slice(5)),"a")]));
  const rf=el("button","lnk","تحديث");rf.onclick=()=>drawDash();body.append(rf)}
function admUsers(body){body.replaceChildren();
  const q=document.createElement("input");q.placeholder="معرّف المستخدم (UID)";
  const go=el("button","pri","بحث");const out=el("div");
  const show=async uid=>{out.replaceChildren(el("div","empty-s","جاري التحميل…"));
    const r=await api("/api/admin-action",{action:"info",uid});if(!r.ok)return out.replaceChildren(el("div","empty-s",r.msg||"تعذر"));
    const c=r.coins||{};out.replaceChildren();
    const info=el("div","kpis");info.append(
      (()=>{const k=el("div","kpi");k.append(el("small",0,"الرصيد"),el("b",0,Number(c.bal||0).toLocaleString("en")));return k})(),
      (()=>{const k=el("div","kpi");k.append(el("small",0,"VIP"),el("b",0,String(c.vip||0)));return k})(),
      (()=>{const k=el("div","kpi");k.append(el("small",0,"تيليجرام"),el("b",0,r.tg?("@"+(r.tg.username||"—")):"غير مربوط"));return k})(),
      (()=>{const k=el("div","kpi");k.append(el("small",0,"آخر هدية يومية"),el("b",0,c.dailyAt?new Date(c.dailyAt).toLocaleDateString("ar"):"—"));return k})());
    out.append(info);
    const amt=numIn("",1);const note=document.createElement("input");note.placeholder="ملاحظة (اختياري)";
    const act=(label,val)=>{const b=el("button",val>0?"pri":"lnk",label);b.onclick=async()=>{const x=await api("/api/admin-action",{action:"grant",uid,amount:val,note:note.value});toast(x.ok?"تم، الرصيد الآن "+Number(x.bal).toLocaleString("en"):x.msg);if(x.ok)show(uid)};return b};
    const ga=el("div","drow");const ab=el("button","pri","تطبيق المبلغ");
    ab.onclick=async()=>{const n=Math.trunc(Number(amt.value));if(!n)return toast("أدخل مبلغ");const x=await api("/api/admin-action",{action:"grant",uid,amount:n,note:note.value});toast(x.ok?"تم":x.msg);if(x.ok)show(uid)};
    ga.append(admField("مبلغ (سالب للخصم)",amt),note,ab);
    const sel=document.createElement("select");for(let l=0;l<=12;l++)sel.add(new Option(l==0?"بدون رتبة":"VIP "+l,l));sel.value=c.vip||0;
    const sv=el("button","pri","تطبيق الرتبة");sv.onclick=async()=>{const x=await api("/api/admin-action",{action:"setvip",uid,level:Number(sel.value)});toast(x.ok?"تم تغيير الرتبة":x.msg);if(x.ok)show(uid)};
    const rd=el("button","lnk","إعادة تعيين الهدية اليومية");rd.onclick=async()=>{const x=await api("/api/admin-action",{action:"reset_daily",uid});toast(x.ok?"تمت الإعادة":x.msg)};
    const qb=el("div","pbtns2");[[100,"+100"],[500,"+500"],[1000,"+1000"],[-100,"-100"]].forEach(([v,l])=>qb.append(act(l,v)));
    out.append(admCard("تعديل الرصيد",[ga,admField("أزرار سريعة",qb)]));
    out.append(admCard("الرتبة وأدوات",[admField("رتبة VIP",sel),sv,rd]));
    const lg=el("div","dlist");(r.logs||[]).forEach(l=>{const row=el("div","dlog");row.textContent=(l.type||"")+" · "+(l.amount!=null?Number(l.amount).toLocaleString("en"):(l.level?"VIP "+l.level:""))+" · "+(l.at?new Date(l.at).toLocaleString("ar"):"");lg.append(row)});
    const bt=(r.ban===null||r.ban===undefined)?"غير محظور":(r.ban===0?"محظور دائماً":(r.ban>Date.now()?"محظور حتى "+new Date(r.ban).toLocaleString("ar"):"انتهى الحظر"));
    const bs=document.createElement("select");[[1,"ساعة"],[24,"24 ساعة"],[168,"أسبوع"],[720,"شهر"],[0,"دائم"]].forEach(([v,t])=>bs.add(new Option(t,v)));
    const br=document.createElement("input");br.placeholder="سبب الحظر";
    const bb=el("button","danger","حظر");bb.onclick=async()=>{const x=await api("/api/admin-action",{action:"ban",uid,hours:Number(bs.value),reason:br.value});toast(x.ok?"تم الحظر":x.msg);if(x.ok)show(uid)};
    const ub=el("button","pri","رفع الحظر");ub.onclick=async()=>{const x=await api("/api/admin-action",{action:"unban",uid});toast(x.ok?"تم رفع الحظر":x.msg);if(x.ok)show(uid)};
    const bw=el("div","pbtns2");bw.append(bb,ub);
    out.append(admCard("الحظر · "+bt,[admField("المدة",bs),admField("السبب",br),bw]));
    out.append(admCard("آخر العمليات",[lg]))};
  go.onclick=()=>{const v=q.value.trim();if(v)show(v)};
  const sr=el("div","drow");sr.append(q,go);body.append(admCard("بحث عن مستخدم",[sr]));
  body.append(out)}
async function admEconomy(body){body.replaceChildren();
  const cfg=(await get(ref(db,"site/config"))).val()||{};
  const base=numIn(cfg.dailyBase||100,1);
  const sb=el("button","pri","حفظ");sb.onclick=async()=>{const n=Number(base.value);if(!(n>0))return toast("قيمة غير صحيحة");try{await set(ref(db,"site/config/dailyBase"),n);toast("تم الحفظ")}catch(e){toast(e.code)}};
  const dr=el("div","drow");dr.append(admField("الهدية الأساسية لليوم الأول (تزيد 50 لكل يوم)",base),sb);body.append(admCard("الهدية اليومية",[dr]));
  const cur=Array.isArray(cfg.vipPrices)?cfg.vipPrices:DEF_VIP;
  const inputs=[];const grid=el("div","vgrid");
  for(let l=1;l<=12;l++){const i=numIn(cur[l]??DEF_VIP[l],1);inputs.push(i);grid.append(admField("VIP "+l+" · "+VIP_NAMES[l],i))}
  const sv=el("button","pri","حفظ أسعار VIP");sv.onclick=async()=>{const arr=[0,...inputs.map(i=>Number(i.value))];if(arr.slice(1).some(x=>!(x>0)))return toast("كل الأسعار لازم تكون أكبر من صفر");try{await set(ref(db,"site/config/vipPrices"),arr);toast("تم حفظ أسعار VIP")}catch(e){toast(e.code)}};
  body.append(admCard("أسعار رتب VIP (بالعملات)",[grid,sv]))}
async function admShop(body){body.replaceChildren();
  const L=(await get(ref(db,"site/shop"))).val()||[];const packs=(Array.isArray(L)?L:Object.values(L)).map(x=>({...x}));
  const list=el("div","pblist");
  const row=p=>{const r=el("div","pbrow");const c=numIn(p.c,1),pr=document.createElement("input");pr.type="text";pr.placeholder="السعر (مثلاً 5$)";pr.value=p.p||"";
    c.oninput=()=>p.c=Number(c.value);pr.oninput=()=>p.p=pr.value;const rm=el("button","lnk","حذف");rm.onclick=()=>{packs.splice(packs.indexOf(p),1);r.remove()};
    r.append(c,pr,rm);return r};
  packs.forEach(p=>list.append(row(p)));
  const add=el("button","lnk","+ باقة");add.onclick=()=>{const p={c:100,p:""};packs.push(p);list.append(row(p))};
  const sv=el("button","pri","حفظ الباقات");sv.onclick=async()=>{const clean=packs.filter(p=>p.c>0).map(p=>({c:Number(p.c),p:p.p||""}));try{await set(ref(db,"site/shop"),clean);toast("تم حفظ "+clean.length+" باقة")}catch(e){toast(e.code)}};
  body.append(admCard("باقات العملات",[list,add,sv]))}
async function admPopup(body){body.replaceChildren();
  const cur=(await get(ref(db,"site/popup"))).val()||{};PB=(cur.buttons||[]).map(x=>({...x}));
  const tx=document.createElement("textarea");tx.rows=4;tx.placeholder="النص…";tx.value=cur.text||"";
  const im=document.createElement("input");im.type="url";im.placeholder="رابط الصورة (اختياري)";im.value=cur.img||"";
  const list=el("div","pblist");PB.forEach(bt=>list.append(pbRow(bt)));
  const add=el("button","lnk","+ إضافة زر");add.onclick=()=>{const bt={label:"",type:"coins",amount:100,primary:false};PB.push(bt);list.append(pbRow(bt))};
  const build=()=>({version:String(Date.now()),text:tx.value.trim(),img:im.value.trim()||null,
    buttons:PB.filter(b=>b.label&&(b.type=="coins"?Number(b.amount)>0:/^https?:\/\//.test(b.url||""))).map(b=>b.type=="coins"
      ?{label:b.label,type:"coins",amount:Number(b.amount),primary:!!b.primary}:{label:b.label,type:"link",url:b.url,primary:!!b.primary})});
  const pv=el("button","lnk","معاينة");pv.onclick=()=>showPromo(build(),null);
  const pub=el("button","pri","نشر للجميع");pub.onclick=async()=>{const o=build();if(!o.text&&!o.img)return toast("أضف نص أو صورة");try{await set(ref(db,"site/popup"),o);toast("تم النشر")}catch(e){toast(e.code)}};
  const clr=el("button","lnk","إيقاف النافذة");clr.onclick=async()=>{try{await remove(ref(db,"site/popup"));toast("تم الإيقاف")}catch(e){toast(e.code)}};
  const bt2=el("div","pbtns2");bt2.append(pv,pub,clr);body.append(admCard("نافذة الترحيب",[tx,im,list,add,bt2]))}

async function admReports(body){body.replaceChildren();const r=await api("/api/admin-action",{action:"list_reports"});
  if(!r.ok)return body.append(el("div","empty-s",r.msg||"تعذر"));
  if(!r.rows.length)return body.append(el("div","empty-s","لا توجد بلاغات"));
  r.rows.forEach(x=>{const row=el("div","dpanel");
    row.append(el("b",0,(x.byN||"مستخدم")+" بلّغ عن "+(x.uN||"مستخدم")),el("p","mut",(x.why||"")+(x.txt?" · "+x.txt:"")),el("small","mut",x.at?new Date(x.at).toLocaleString("ar"):""));
    const bh=el("button","danger","حظر 24 ساعة");bh.onclick=async()=>{const y=await api("/api/admin-action",{action:"ban",uid:x.u,hours:24,reason:"بلاغ: "+(x.why||"")});toast(y.ok?"تم الحظر":y.msg)};
    const dl=el("button","lnk","إغلاق البلاغ");dl.onclick=async()=>{const y=await api("/api/admin-action",{action:"close_report",rid:x.id});if(y.ok){row.remove();toast("أُغلق البلاغ")}else toast(y.msg)};
    const bw=el("div","pbtns2");bw.append(bh,dl);row.append(bw);body.append(row)})}
async function admRooms(body){body.replaceChildren();const rm=(await get(ref(db,"rooms"))).val()||{};
  const ks=Object.keys(rm);
  if(!ks.length)return body.append(el("div","empty-s","لا توجد غرف"));
  ks.forEach(k=>{const r=rm[k];const mem=Object.keys(r.members||{}).length;const row=el("div","dpanel");
    row.append(el("b",0,r.name||k),el("p","mut","المالك: "+(r.ownerName||"—")+" · الأعضاء: "+mem+" · "+(r.state?.v?"مباشر":"متوقف")));
    const del=el("button","danger","حذف الغرفة");
    del.onclick=async()=>{if(!confirm("حذف الغرفة نهائياً؟"))return;try{await remove(ref(db,"rooms/"+k));api("/api/admin-action",{action:"log",text:"delete_room "+(r.name||k)});row.remove();toast("تم الحذف")}catch(e){toast(e.code)}};
    const bw=el("div","pbtns2");bw.append(del);row.append(bw);body.append(row)})}
function admBroadcast(body){body.replaceChildren();
  const t=document.createElement("textarea");t.rows=3;t.placeholder="نص الإشعار (يوصل لكل المستخدمين)";
  const b=el("button","pri","إرسال للجميع");
  b.onclick=async()=>{if(!t.value.trim())return toast("اكتب نص");if(!confirm("إرسال هذا الإشعار لكل المستخدمين؟"))return;b.disabled=true;const r=await api("/api/admin-action",{action:"broadcast",text:t.value});b.disabled=false;toast(r.ok?"أُرسل إلى "+r.sent+" مستخدم":r.msg);if(r.ok)t.value=""};
  body.append(admCard("إشعار جماعي",[t,b]))}
async function admAudit(body){body.replaceChildren();const r=await api("/api/admin-action",{action:"audit"});
  if(!r.ok)return body.append(el("div","empty-s",r.msg||"تعذر تحميل السجل"));
  const list=el("div","dlist");
  r.rows.forEach(x=>{const d=el("div","dlog");
    d.textContent=(x.at?new Date(x.at).toLocaleString("ar"):"")+" · "+x.action+(x.uid?" · "+String(x.uid).slice(0,10)+"…":"")+(x.amount!=null?" · "+x.amount:"")+(x.hours!=null?" · "+(x.hours||"دائم"):"");
    list.append(d)});
  body.append(admCard("سجل الإجراءات (آخر 100)",[list]))}
function admBackup(body){body.replaceChildren();
  const ex=el("button","pri","تصدير الإعدادات");
  ex.onclick=async()=>{const [c,sh,p]=await Promise.all([get(ref(db,"site/config")),get(ref(db,"site/shop")),get(ref(db,"site/popup"))]);
    const data={exportedAt:new Date().toISOString(),config:c.val(),shop:sh.val(),popup:p.val()};
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="xwatch-settings.json";a.click()};
  const fi=document.createElement("input");fi.type="file";fi.accept="application/json";
  const im=el("button","pri","استيراد من ملف");
  im.onclick=async()=>{const f=fi.files[0];if(!f)return toast("اختر ملف أولاً");
    try{const d=JSON.parse(await f.text());if(d.config)await set(ref(db,"site/config"),d.config);if(d.shop)await set(ref(db,"site/shop"),d.shop);if(d.popup)await set(ref(db,"site/popup"),d.popup);toast("تم الاستيراد")}catch(e){toast("ملف غير صالح")}};
  body.append(admCard("نسخ احتياطي للإعدادات",[el("p","mut","يصدّر الإعدادات والباقات ونافذة الترحيب. لا يشمل الأرصدة أو المستخدمين."),ex,fi,im]))}

async function admMods(body){body.replaceChildren();
  const r=await api("/api/admin-action",{action:"mods_list"});if(!r.ok)return body.append(el("div","empty-s",r.msg||"تعذر"));
  const list=el("div","dlist");
  r.rows.forEach(m=>{const row=el("div","dlog");row.textContent=m.uid+" · "+(m.perms||[]).join("، ");
    const rm=el("button","lnk","إزالة");rm.onclick=async()=>{const y=await api("/api/admin-action",{action:"mods_set",uid:m.uid,perms:[]});toast(y.ok?"أُزيل المشرف":y.msg);drawDash()};
    row.append(rm);list.append(row)});
  const uid=document.createElement("input");uid.placeholder="UID المشرف";
  const boxes={};const pw=el("div","pbtns2");
  [["stats","الإحصائيات"],["users","المستخدمون والحظر"],["reports","البلاغات"],["economy","الاقتصاد والعملات"]].forEach(([k,t])=>{const c=document.createElement("input");c.type="checkbox";boxes[k]=c;const l=el("label","pchk");l.append(c,document.createTextNode(" "+t));pw.append(l)});
  const save=el("button","pri","حفظ الصلاحيات");
  save.onclick=async()=>{const v=uid.value.trim();if(!v)return toast("أدخل UID");const perms=Object.keys(boxes).filter(k=>boxes[k].checked);
    const y=await api("/api/admin-action",{action:"mods_set",uid:v,perms});toast(y.ok?(perms.length?"تم حفظ الصلاحيات":"أُزيل المشرف"):y.msg);if(y.ok)drawDash()};
  body.append(admCard("المشرفون الحاليون",[list]));
  body.append(admCard("إضافة مشرف أو تعديل صلاحياته",[admField("UID",uid),pw,save]));
  body.append(el("p","mut","المشرف يشوف فقط التبويبات اللي تعطيه صلاحيتها، ولا يقدر يغيّر الإعدادات أو الباقات أو نافذة الترحيب أو يشوف السجل الكامل."))}
function admSystem(body){body.replaceChildren();
  body.append(admCard("الحساب والنظام",[
    el("p","mut","هذي الإعدادات ثابتة في Vercel (Environment Variables) وما تنعدّل من هنا:"),
    el("p",0,"TELEGRAM_BOT_TOKEN · TELEGRAM_BOT_USERNAME · TELEGRAM_CHANNEL · TELEGRAM_WEBHOOK_SECRET · FIREBASE_SERVICE_ACCOUNT"),
    (()=>{const b=el("button","lnk","لوحة الإدارة القديمة");b.onclick=()=>{show("admin");adTab(adt)};return b})(),
    (()=>{const row=el("div","drow");const th=numIn("",0);get(ref(db,"site/config/alerts/signupsPerDay")).then(x=>th.value=x.val()||"");
      const sv=el("button","pri","حفظ التنبيه");sv.onclick=async()=>{try{await set(ref(db,"site/config/alerts/signupsPerDay"),Number(th.value)||0);toast("تم الحفظ")}catch(e){toast(e.code)}};
      row.append(admField("تنبيه عند وصول التسجيلات اليومية إلى (0 = بدون تنبيه)",th),sv);return row})()]))}
$("dashRefresh").onclick=()=>drawDash();
$("adminb").onclick=()=>{show("dash");drawDash()};

/* ---- الإشعارات والتفاعلات والمتابعات ---- */
let nl,N={},NTAB="notif",PIMG={},rinfo,NGOT=-1;
const notify=(uid,o)=>set(push(ref(db,"notifs/"+uid)),{...o,from:me.uid,fn:me.displayName||"",at:serverTimestamp(),read:false}).catch(e=>{console.error("notify failed:",e);toast("تعذر إرسال الإشعار: "+e.code);throw e});
function loadN(){if(nl)return;nl=1;onValue(query(ref(db,"notifs/"+me.uid),limitToLast(80)),s=>{N={};s.forEach(c=>{N[c.key]=c.val()});NGOT=Object.keys(N).length;checkNewNotifs();drawN()},e=>{console.warn("notifs read failed:",e.code);toast("تعذر تحميل الإشعارات: "+e.code)})}
const nVis=n=>!!n&&!BL[n.from]&&!isB(n.from);
function drawN(){
  const un=Object.values(N).filter(n=>!n.read&&nVis(n)).length;
  [$("nb"),$("nb2"),$("nb3")].filter(Boolean).forEach(b=>{b.hidden=!un;b.textContent=un>9?"9+":un});
  const pg=$("notifs");if(!pg||pg.hidden)return;
  try{renderNotifs()}catch(e){console.error("notifs render:",e);if($("nlist"))$("nlist").replaceChildren(el("div","empty-s","تعذر عرض الإشعارات: "+(e.message||e)))}
}
function renderNotifs(){
  const box=$("nlist");box.replaceChildren();
  [["nt1","notif"],["nt2","inter"],["nt3","follow"]].forEach(([id,t])=>$(id).classList.toggle("act",NTAB==t));
  if(NTAB=="follow")return drawFollowTab(box);
  const IT=["like","comment","reply","mention","nlike"];
  const types=NTAB=="inter"?IT:[...IT,"sys","follow","facc"];
  const ks=Object.keys(N).filter(k=>types.includes(N[k].ty)&&nVis(N[k])).sort((a,b)=>(N[b].at||0)-(N[a].at||0));
  $("nclr").hidden=!ks.length;
  if(!ks.length)return box.append(el("div","empty-s",(NTAB=="inter"?"لا توجد تفاعلات بعد":"لا توجد إشعارات بعد")+(NGOT>=0?" (السجلات المستلمة: "+NGOT+")":"")));
  const row=k=>IT.includes(N[k].ty)?interRow(k,N[k]):notifRow(k,N[k]);
  const unr=ks.filter(k=>!N[k].read),rdd=ks.filter(k=>N[k].read);
  if(unr.length){box.append(secTitle("جديد"));unr.forEach(k=>box.append(row(k)))}
  if(rdd.length){box.append(secTitle("سابقاً"));rdd.forEach(k=>box.append(row(k)))}
}
function notifRow(k,n){const r=el("div","crow nit"+(n.read?"":" un")),t=el("div","ct");
  if(n.ty=="sys"){const lg=el("div","nlogo");lg.innerHTML='<svg><use href="#logo"/></svg>';r.append(lg);t.append(el("b",0,"XWatch"),el("span","nt",n.t||""))}
  else{r.append(av(n.from,n.fn));t.append(el("b",0,n.fn||U[n.from]?.name||"مستخدم"),el("span","nt",{follow:"بدأ بمتابعتك",facc:"قبل طلب متابعتك"}[n.ty]||""))}
  t.append(el("small",0,ago(n.at)));r.append(t);
  if(n.ty=="follow"&&n.from&&FR[n.from]&&!FW[n.from]){const fb=el("button","pri nfbtn","متابعة بالمثل");fb.onclick=e=>{e.stopPropagation();sendReq(n.from).catch(x=>toast("تعذر: "+x.code))};r.append(fb)}
  if(!n.read)r.append(el("i","dot"));
  r.onclick=()=>{if(n.ty!="sys"&&n.from)openProfile(n.from)};return r}
function interRow(k,n){const r=el("div","crow inter"+(n.read?"":" un")),t=el("div","ct");
  const nm=el("b");nm.append(nmb(n.from,n.fn));
  const what={like:"أعجب بمنشورك",comment:"علّق على منشورك",reply:"رد على تعليقك",mention:"ذكرك في تعليق",nlike:"أعجب بملاحظتك"}[n.ty]||"";
  t.append(nm,el("span","nt",what));if(n.t)t.append(el("p","nq",n.t));t.append(el("small",0,ago(n.at)));
  r.append(av(n.from,n.fn),t);
  if(n.pk){const im=new Image();im.className="nthumb";im.loading="lazy";thumbOf(n.pk,im);r.append(im)}
  if(!n.read)r.append(el("i","dot"));
  r.onclick=()=>{if(n.pk)show("moments")};return r}
function thumbOf(pk,im){if(PIMG[pk]){im.src=PIMG[pk];return}
  get(ref(db,"posts/"+pk+"/img")).then(s=>{if(s.exists()){PIMG[pk]=s.val();im.src=PIMG[pk]}else im.classList.add("gone")}).catch(()=>im.classList.add("gone"))}
function secTitle(t){const h=el("h3",0,t);h.style.margin="14px 0 8px";return h}
function userRow(f,name,username,btns=[]){const u=U[f]||{};const r=el("div","crow"),t=el("div","ct");const nm=el("b");nm.append(nmb(f,name||u.name));t.append(nm,el("small",0,username?"@"+username:(u.username?"@"+u.username:"")));
  r.append(av(f,name||u.name),t);btns.forEach(b=>r.append(b));r.onclick=e=>{if(e.target.closest("button"))return;openProfile(f)};return r}
function drawFollowTab(box){
  $("nclr").hidden=true;
  const req=Object.keys(FQ||{}).filter(f=>!BL[f]&&!isB(f));
  const fol=Object.keys(FR||{}).filter(f=>!BL[f]&&!isB(f));
  const acc=Object.keys(FW||{}).filter(f=>!BL[f]&&!isB(f));
  box.append(secTitle("طلبات المتابعة"));
  if(!req.length)box.append(el("div","empty-s","لا توجد طلبات متابعة"));
  req.forEach(f=>{const ok=el("button","pri","قبول"),no=el("button","danger","رفض");
    ok.onclick=()=>acceptReq(f,"freq_"+f);no.onclick=()=>rejectReq(f,"freq_"+f);
    box.append(userRow(f,FQ[f]?.n,null,[ok,no]))});
  box.append(secTitle("يتابعونك"));
  if(!fol.length)box.append(el("div","empty-s","لا يوجد متابعون بعد"));
  fol.forEach(f=>box.append(userRow(f)));
  box.append(secTitle("وافقوا على طلبك"));
  if(!acc.length)box.append(el("div","empty-s","لا توجد موافقات بعد"));
  acc.forEach(f=>box.append(userRow(f)));
}
$("ntabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const t={nt1:"notif",nt2:"inter",nt3:"follow"}[b.id];if(!t)return;NTAB=t;drawN()});
$("bell").onclick=()=>{show("notifs");drawN();setTimeout(()=>{const u={};Object.keys(N).forEach(k=>{if(!N[k].read)u[k+"/read"]=true});if(Object.keys(u).length)update(ref(db,"notifs/"+me.uid),u).catch(()=>{})},1500)};
$("nclr").onclick=()=>confirm("مسح كل الإشعارات؟")&&remove(ref(db,"notifs/"+me.uid)).catch(e=>toast("تعذر: "+e.code));

/* ---- الإبلاغ عن غرفة ---- */
const RT=["محتوى مخالف أو غير لائق","إساءة أو تحرش","انتحال أو احتيال","سبام أو إعلانات","أخرى (اكتب بلاغك)"];let rpT=null,rpLast=0;
RT.forEach((t,i)=>{const b=el("button","chip",t);b.onclick=()=>{rpT=i;[...$("rptypes").children].forEach((c,j)=>c.classList.toggle("act",j==i));$("rptxt").placeholder=i==4?"اكتب بلاغك هنا (إلزامي)":"تفاصيل إضافية (اختياري)"};$("rptypes").append(b)});
$("rrep").onclick=()=>{if(isOwner)return toast("لا يمكنك الإبلاغ عن غرفتك");$("rpname").textContent=rinfo?.name||"";rpT=null;[...$("rptypes").children].forEach(c=>c.classList.remove("act"));$("rptxt").value=$("rpimg").value="";$("rperr").textContent="";$("rpdlg").showModal()};
$("rpgo").onclick=async()=>{const e=$("rperr"),tx=$("rptxt").value.trim(),f=$("rpimg").files[0];e.textContent="";
  if(rpT==null)return e.textContent="اختر نوع البلاغ";if(rpT==4&&tx.length<5)return e.textContent="اكتب نص البلاغ (5 أحرف على الأقل)";
  if(Date.now()-rpLast<30000)return e.textContent="انتظر قليلاً قبل إرسال بلاغ آخر";
  const b=$("rpgo");b.disabled=true;
  try{const o={kind:"room",rid:rinfo.id,rn:rinfo.name,ro:rinfo.owner,roN:rinfo.ownerName,by:me.uid,byN:me.displayName||"",why:rpT==4?"بلاغ مخصص":RT[rpT],txt:tx.slice(0,500),at:serverTimestamp()};
    if(f)o.img=await upl(f,900);await push(ref(db,"reports"),o);rpLast=Date.now();$("rpdlg").close();toast("تم إرسال البلاغ للإدارة")}catch(x){e.textContent="تعذر الإرسال: "+(x.code||x.message)}
  b.disabled=false};

/* ---- المرحلة 2: التوثيق، الحظر، المفضلة، السجل، الإشراف، البحث الذكي ---- */
let VF={},BL={},FV={rooms:{},posts:{}},FW={},FR={},FQ={},PEND={},BNL={},flg,qm="all",fvt=1,MEM=[],MODS={},MUTE=0,lastH="";
function loadF(){if(flg)return;flg=1;
  onValue(ref(db,"banned"),s=>{BNL=s.val()||{};if(vw=="lobby")draw();if(vw=="moments")drawPosts();if(vw=="room")drawMembers();if(vw=="msgs")drawList();drawN()},()=>{});
  if(me.email==ADMIN)get(ref(db,"bans")).then(s=>{const u={};s.forEach(c=>{u[c.key]=c.val().until||0});if(Object.keys(u).length)update(ref(db,"banned"),u)}).catch(()=>{});
  onValue(ref(db,"following/"+me.uid),s=>{FW=s.val()||{};if(vw=="lobby")draw();if(vw=="notifs")drawN()},()=>{});onValue(ref(db,"followers/"+me.uid),s=>{FR=s.val()||{};if(vw=="lobby")draw();if(vw=="notifs")drawN()},()=>{});onValue(ref(db,"followReq/"+me.uid),s=>{FQ=s.val()||{};drawN()},()=>{});
  onValue(ref(db,"verified"),s=>{VF=s.val()||{}},()=>{});
  onValue(ref(db,"blocks/"+me.uid),s=>{BL=s.val()||{};if(vw=="lobby")draw();if(vw=="moments")drawPosts();if(vw=="blocked")drawBlocked();if(vw=="msgs")drawList();drawN()},()=>{});
  onValue(ref(db,"favs/"+me.uid),s=>{const v=s.val()||{};FV={rooms:v.rooms||{},posts:v.posts||{}};if(vw=="lobby")draw();if(vw=="moments")drawPosts();if(vw=="favs")drawFavs();if(vw=="room")syncRfav()},()=>{})}
const nmb=(u,n)=>{const s=el("span","nm"),bn=isB(u);s.append(document.createTextNode(bn?"مستخدم Xcinema":(n||"مستخدم")));if(u&&VF[u]&&!bn){const b=el("span","vb2");b.innerHTML=svg("badge");b.title="حساب موثّق";s.append(b)}return s};
const tagEl=(t,c)=>el("span","rtag "+c,t);
const syncRfav=()=>$("rfav").classList.toggle("on",!!FV.rooms[rid]);
$("rfav").onclick=()=>rinfo&&toggleFavRoom(rid,rinfo);
function toggleFavRoom(k,r){const on=!!FV.rooms[k],p=ref(db,`favs/${me.uid}/rooms/${k}`);(on?remove(p):set(p,{name:r.name||"",at:serverTimestamp()})).then(()=>toast(on?"أُزيلت من المفضلة":"أُضيفت إلى المفضلة")).catch(e=>toast("تعذر: "+e.code))}
/* بحث ذكي: يتجاهل التشكيل والهمزات ويطابق كل الكلمات */
const nz=t=>(t||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
const scr=(txt,q)=>{if(!q)return 1;const t=nz(txt),w=q.split(/\s+/).filter(Boolean);if(!w.every(x=>t.includes(x)))return 0;return t.startsWith(w[0])?3:t.split(/\s+/).some(x=>x.startsWith(w[0]))?2:1};
function smartRooms(q){let L=all.filter(([k,r])=>!BL[r.owner]&&!isB(r.owner)&&(!r.hidden||r.owner===me.uid||me.email==ADMIN||(q&&nz(r.code||"")==q)));if(qm=="live")L=L.filter(([k,r])=>r.state?.v);if(qm=="favs")L=L.filter(([k])=>FV.rooms[k]);
  const S=L.map(([k,r])=>[k,r,q&&nz(r.code||"")==q?9:scr(r.name+" "+(r.ownerName||"")+" "+(r.code||""),q)]).filter(x=>x[2]);
  S.sort((a,b)=>b[2]-a[2]||(!!b[1].state?.v)-(!!a[1].state?.v)||Object.keys(b[1].members||{}).length-Object.keys(a[1].members||{}).length);return S.map(([k,r])=>[k,r])}
function drawUsersSearch(q){const b=$("qu");b.innerHTML="";if((!q&&qm!="users")||qm=="live"||qm=="favs")return;
  const uq=q.replace(/^@+/,""),L=Object.entries(U).filter(([k])=>k!=me.uid&&!BL[k]&&!isB(k)).map(([k,v])=>[k,v,(v.username||"").toLowerCase()==uq&&uq?9:scr((v.name||"")+" "+(v.bio||"")+" "+(v.username||""),uq)]).filter(x=>x[2]).sort((a,c)=>c[2]-a[2]).slice(0,30);
  if(!L.length)return b.append(el("div","empty-s","لا يوجد أشخاص مطابقون"));const h=el("h3",0,"مستخدمون");h.style.margin="6px 0 10px";b.append(h);
  L.forEach(([k,v])=>{const r=el("div","crow"),t=el("div","ct"),n=el("b");n.append(nmb(k,v.name));t.append(n,el("small",0,(v.username?"@"+v.username+" · ":"")+(v.bio||"")));{const g=gbadge(v);if(g)n.append(g)}r.append(av(k,v.name),t);const cn=!!(FW[k]||FR[k]),bt=el("button",cn?"":"pri",cn?"مراسلة":PEND[k]?"تم الإرسال":"طلب متابعة");bt.onclick=e=>{e.stopPropagation();if(cn)return BL[k]?toast("ألغِ حظر المستخدم أولاً"):openChat(k);if(PEND[k])return;sendReq(k).then(()=>{bt.textContent="تم الإرسال"}).catch(e=>toast("تعذر الإرسال: "+e.code))};r.append(bt);r.onclick=()=>openProfile(k);b.append(r)});
  if(qm=="all"&&q[0]!="@"){const h2=el("h3",0,"غرف");h2.style.margin="14px 0 10px";b.append(h2)}}
[["all","الكل"],["live","مباشر الآن"],["favs","المفضلة"],["users","مستخدمون"]].forEach(([k,t])=>{const b=el("button","chip"+(k=="all"?" act":""),t);b.onclick=()=>{qm=k;[...$("qf").children].forEach(c=>c.classList.toggle("act",c===b));draw()};$("qf").append(b)});
/* المفضلة */
$("ft1").onclick=()=>{fvt=1;drawFavs()};$("ft2").onclick=()=>{fvt=2;drawFavs()};
async function drawFavs(){["ft1","ft2"].forEach((x,i)=>$(x).className=fvt==i+1?"act":"");const b=$("fbody");b.innerHTML="";
  if(fvt==1){const ks=Object.keys(FV.rooms);if(!ks.length)return b.append(el("div","empty-s","لم تضف أي غرفة بعد — اضغط النجمة على أي غرفة"));
    ks.forEach(k=>{const room=all.find(x=>x[0]==k),f=FV.rooms[k],r=el("div","crow"),t=el("div","ct"),ico=ic("film");ico.classList.add("fic2");
      t.append(el("b",0,room?room[1].name:(f&&f.name)||"غرفة"),el("small",0,room?(room[1].state?.v?"مباشر الآن":"متاحة"):"الغرفة غير متاحة"));r.append(ico,t);
      if(room){const g=el("button","pri","دخول");g.onclick=()=>enter(k,room[1]);r.append(g)}
      const x=el("button","ib");x.innerHTML=svg("trash");x.onclick=()=>remove(ref(db,`favs/${me.uid}/rooms/${k}`));r.append(x);b.append(r)})}
  else{const ks=Object.keys(FV.posts);if(!ks.length)return b.append(el("div","empty-s","لم تحفظ أي منشور بعد — اضغط أيقونة الحفظ تحت المنشور"));
    const L=await Promise.all(ks.map(k=>get(ref(db,"posts/"+k)).then(s=>[k,s.val()]).catch(()=>[k,null])));if(fvt!=2)return;
    L.forEach(([k,p])=>{const r=el("div","crow"),t=el("div","ct");
      if(p){const im=new Image();im.src=p.img;im.className="fthumb";r.append(im);const n=el("b");n.append(nmb(p.u,p.n));t.append(n,el("small",0,p.cap||""))}else t.append(el("b",0,"المنشور محذوف"));
      r.append(t);const x=el("button","ib");x.innerHTML=svg("trash");x.onclick=()=>remove(ref(db,`favs/${me.uid}/posts/${k}`));r.append(x);b.append(r)})}}
/* سجل المشاهدة */
setInterval(()=>{if(vw!="room"||!ready||!state?.v||lastH===rid+state.v)return;let d;try{d=player.getVideoData()}catch{return}
  if(!d||d.video_id!==state.v||!d.title)return;lastH=rid+state.v;set(ref(db,`hist/${me.uid}/${state.v}`),{v:state.v,t:d.title.slice(0,120),rid,rn:rinfo?.name||"",at:serverTimestamp()}).catch(()=>{})},4000);
async function loadHist(){const b=$("hbody");b.innerHTML="";let H={};try{H=(await get(ref(db,"hist/"+me.uid))).val()||{}}catch(e){return b.append(el("div","empty-s","تعذر تحميل السجل"))}
  const ks=Object.keys(H).sort((x,y)=>(H[y].at||0)-(H[x].at||0)).slice(0,60);$("hclr").hidden=!ks.length;
  if(!ks.length)return b.append(el("div","empty-s","لا يوجد سجل بعد — سيظهر هنا ما تشاهده في الغرف"));
  ks.forEach(k=>{const h=H[k],room=all.find(x=>x[0]==h.rid),r=el("div","crow"),t=el("div","ct"),im=new Image();im.src="https://i.ytimg.com/vi/"+h.v+"/mqdefault.jpg";im.className="hthumb";im.loading="lazy";
    t.append(el("b",0,h.t||"فيديو"),el("small",0,(h.rn?"غرفة «"+h.rn+"» · ":"")+ago(h.at)));r.append(im,t);
    if(room){const g=el("button","pri","الغرفة");g.onclick=()=>enter(room[0],room[1]);r.append(g)}
    const y=el("a","btn","يوتيوب");y.href="https://youtu.be/"+h.v;y.target="_blank";y.rel="noopener";r.append(y);b.append(r)})}
$("hclr").onclick=()=>confirm("مسح سجل المشاهدة؟")&&remove(ref(db,"hist/"+me.uid)).then(loadHist).catch(()=>{});
/* الحظر */
function drawBlocked(){const b=$("bbody");b.innerHTML="";const ks=Object.keys(BL);if(!ks.length)return b.append(el("div","empty-s","لا يوجد مستخدمون محظورون"));
  ks.forEach(u=>{const d=U[u]||{},r=el("div","crow"),t=el("div","ct");t.append(el("b",0,d.name||"مستخدم"));const x=el("button",0,"إلغاء الحظر");x.onclick=()=>toggleBlock(u,d.name);r.append(av(u,d.name),t,x);b.append(r)})}
async function toggleBlock(u,name){const p=ref(db,`blocks/${me.uid}/${u}`);
  try{if(BL[u]){await remove(p);delete BL[u];toast("تم إلغاء الحظر")}else{if(!confirm("حظر "+(name||"هذا المستخدم")+"؟ لن ترى محتواه ولن يستطيع مراسلتك."))return;await set(p,true);BL[u]=true;toast("تم الحظر")}}catch(e){return toast("تعذر التنفيذ: "+e.code)}
  if(vw=="profile")openProfile(u);else if(vw=="blocked")drawBlocked();else if(vw=="chat"){cu.forEach(f=>f());cu=[];openMsgs()}}
/* مشرفو الغرفة */
function drawMembers(){const b=$("meml");if(!b||!rinfo)return;b.innerHTML="";const can=isOwner||MODS[me.uid];
  [...MEM].filter(u=>!isB(u)).sort((x,y)=>(y==rinfo.owner)-(x==rinfo.owner)||(!!MODS[y])-(!!MODS[x])).forEach(u=>{const d=U[u]||{},r=el("div","crow"),t=el("div","ct"),n=el("b");n.append(nmb(u,d.name||"مستخدم"));t.append(n);{const g=gbadge(d);if(g)t.append(g)}r.append(av(u,d.name),t);
    if(u==rinfo.owner)r.append(tagEl("مالك","own"));else if(MODS[u])r.append(tagEl("مشرف","mod"));
    if(can&&u!=me.uid&&u!=rinfo.owner&&(isOwner||!MODS[u])){const m=el("button","ib");m.innerHTML=svg("more");m.onclick=()=>modMenu(u,d.name);r.append(m)}b.append(r)})}
async function modMenu(u,name){let m=0;try{m=(await get(ref(db,`rooms/${rid}/muted/${u}`))).val()||0}catch{}const b=$("mbtns");b.innerHTML="";
  const A=(t,f,c)=>{const x=el("button",c,t);x.onclick=()=>{$("mdlg").close();Promise.resolve(f()).catch(e=>toast("تعذر التنفيذ: "+e.code))};b.append(x)},R=p=>ref(db,`rooms/${rid}/${p}`);
  A("عرض الملف الشخصي",()=>openProfile(u));A(STG[u]?"إنزال من المايك":"تصعيد إلى المايك",()=>STG[u]?remove(R("stage/"+u)):(()=>{const f=[1,2,3,4,5,6,7,8].find(i=>!SEATS[i]);return f?set(R("stage/"+u),{n:name||U[u]?.name||"عضو",s:f}):toast("المايكات ممتلئة")})());A(m>now()?"إلغاء الكتم":"كتم 30 دقيقة",()=>m>now()?remove(R("muted/"+u)):set(R("muted/"+u),now()+18e5));
  A("طرد 10 دقائق",async()=>{await set(R("kicked/"+u),now()+6e5);await remove(R("members/"+u));await remove(R("stage/"+u));toast("تم طرد "+(name||"العضو"))},"danger");
  if(isOwner)A(MODS[u]?"إزالة الإشراف":"تعيين مشرف",()=>MODS[u]?remove(R("mods/"+u)):set(R("mods/"+u),true));$("mdlg").showModal()}


/* ---- v3: الهيكل الجديد، الإعدادات، الخصوصية، الحضور ---- */
const hp=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const sk=(b,n,c)=>{b.replaceChildren();for(let i=0;i<n;i++)b.append(el("div","skl "+c))};
const UNL={};let ON={},HIDE=localStorage.xwh=="1",PR=new URLSearchParams(location.search).get("room"),ST0={},pres;
function askPw(id,r){$("pwn").textContent=r.name;$("pwi").value="";$("pwe").textContent="";$("pwdlg").showModal();
  $("pwgo").onclick=async()=>{if(await hp($("pwi").value)===r.lock){UNL[id]=1;$("pwdlg").close();enter2(id,r)}else $("pwe").textContent="كلمة السر غير صحيحة"}}
$("pwi").onkeydown=e=>e.key=="Enter"&&$("pwgo").click();
$("rshare").onclick=async()=>{const u=location.origin+location.pathname+"?room="+rid;try{if(navigator.share)await navigator.share({title:rinfo.name,url:u});else{await navigator.clipboard.writeText(u);toast("تم نسخ رابط الغرفة")}}catch{}};
const drawStats=()=>{$("ostats").replaceChildren(...[["المشاهدون الآن",MEM.length],["الذروة",ST0.peak||0],["مرات الدخول",ST0.joins||0],["طلبات",document.querySelectorAll("#reqs .req").length]].map(([a,n])=>{const d=el("div","stt");d.append(el("b",0,n),el("small",0,a));return d}))};
const goOn=()=>{if(!me)return;const p=ref(db,"presence/"+me.uid);if(HIDE)return remove(p).catch(()=>{});set(p,true).catch(()=>{});onDisconnect(p).remove()};
function loadPres(){if(pres)return;pres=1;onValue(ref(db,".info/connected"),s=>{if(s.val())goOn()});
  onValue(ref(db,"presence"),s=>{ON=s.val()||{};if(vw=="msgs")drawList();if(vw=="room")drawMembers()},()=>{})}
const setAcc=()=>{if(me)$("accb").replaceChildren(av(me.uid,me.displayName||U[me.uid]?.name))};
$("accb").onclick=e=>{e.stopPropagation();$("accm").hidden=!$("accm").hidden};addEventListener("click",()=>$("accm").hidden=true);
$("gq").oninput=e=>{if(vw!="lobby")show("lobby");$("q").value=e.target.value;draw()};
function drawSet(){setAcc();$("sn2").textContent=me.displayName||"مستخدم";$("sml").textContent=me.email||"";$("sonl").checked=!HIDE}
$("sonl").onchange=e=>{HIDE=!e.target.checked;localStorage.xwh=HIDE?"1":"0";goOn()};
$("sedit").onclick=openEdit;
$("sout").onclick=logout;
const SZ={s:14,m:16,l:18},applySz=k=>document.documentElement.style.fontSize=SZ[k]+"px";
const setMode=m=>{if(m=="auto"){localStorage.removeItem("theme");setTheme(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");localStorage.removeItem("theme")}else setTheme(m)};
const seg=(id,k,f,d)=>{const b=$(id),up=()=>[...b.children].forEach(c=>c.classList.toggle("act",c.dataset.v==(localStorage[k]||d)));b.onclick=e=>{const v=e.target.closest("button")?.dataset.v;if(!v)return;localStorage[k]=v;f(v);up()};up()};
applySz(localStorage.xwsz||"m");seg("smode","xwmode",setMode,"auto");seg("ssz","xwsz",applySz,"m");


/* ---- v4: غرفة صوتية، سجل دردشة، أيقونة عائمة ---- */
let inRoom=0,STG={};const fl=$("fl");
const setImg=v=>{if(rinfo)rinfo.img=v;[$("rav"),$("fli")].forEach(e=>{e.style.backgroundImage=v?`url(${v})`:"";e.textContent=v?"":(rinfo?.name||"")[0]||""});$("room").style.setProperty("--rbg",v?`url(${v})`:"none");if(bga&&inRoom)mediaSess()};
function chatMsg(x){const m=x.val();if(m.u&&(BL[m.u]||isB(m.u)))return;const d=el("div",m.ty=="join"?"cj":"cm");d.dataset.k=x.key;const nm=el("b","cn");nm.append(nmb(m.u,m.n));nm.onclick=()=>openProfile(m.u);
  if(m.ty=="join")d.append(el("span",0,"تم الانضمام للغرفة "),nm);
  else{const a=av(m.u,m.n);a.onclick=()=>openProfile(m.u);const b=el("div","cb"),hd=el("div","ch");hd.append(nm);{const g=gbadge(U[m.u]||{});if(g)hd.append(g)}if(m.u===rinfo?.owner)hd.append(tagEl("مالك","own"));else if(MODS[m.u])hd.append(tagEl("مشرف","mod"));b.append(hd,el("div","ct2",m.t));d.append(a,b)}
  if(m.ty!="join"&&m.at){const tm=el("small","tm",new Date(m.at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"}));d.querySelector(".ch")?.append(tm)}
  $("rchat").append(d);$("rchat").scrollTop=1e9}
const menu2=L=>{const b=$("mbtns");b.innerHTML="";L.forEach(([t,f,c])=>{const x=el("button",c,t);x.onclick=()=>{$("mdlg").close();f()};b.append(x)});$("mdlg").showModal()};
function seatMenu(u,n){const L=[["عرض الملف الشخصي",()=>openProfile(u)]];if(u===me.uid)L.push(["انزل من المايك",()=>remove(ref(db,`rooms/${rid}/stage/${u}`)),"danger"]);if(u!==me.uid)L.push(["إرسال ملصق",()=>{tgt=u;$("stkt").textContent="أرسل لـ "+n;$("stkd").showModal()}]);
  if((isOwner||MODS[me.uid])&&u!==rinfo.owner)L.push(["إنزال من المايك",()=>remove(ref(db,`rooms/${rid}/stage/${u}`)),"danger"]);menu2(L)}
$("rmore").onclick=()=>{const L=[["تغيير اسم الغرفة",()=>{$("rnin").value=rinfo.name||"";$("rner").textContent="";$("rndlg").showModal()}],["تغيير صورة الغرفة",()=>$("rimgf").click()],[micReq?"المايكات: تحويل إلى حرّة":"المايكات: تحويل إلى بالطلب (كراسي انتظار)",()=>update(ref(db,"rooms/"+rid),{micMode:micReq?null:"req"}).then(()=>toast(micReq?"أصبحت المايكات حرّة":"أصبحت المايكات بالطلب")).catch(e=>toast("تعذر: "+e.code))],["غرفة مخصصة…",()=>openCustom()],["مسح سجل الدردشة",()=>confirm("مسح كل رسائل الدردشة؟")&&remove(ref(db,`rooms/${rid}/chat`)).then(()=>{$("rchat").querySelectorAll(".cm,.cj").forEach(x=>x.remove());toast("تم مسح سجل الدردشة")}).catch(e=>toast("تعذر: "+e.code)),"danger"]];
  if(me.email==ADMIN)L.unshift(["تخصيص ID للغرفة (للإدارة)",()=>{$("idin").value=rinfo.code||"";$("ider").textContent="";$("iddlg").showModal()}]);
  L.push(["حذف الغرفة",async()=>{if(confirm("حذف الغرفة؟")){const i=rid,c=rinfo.code;leave();if(c)await remove(ref(db,"roomCodes/"+c)).catch(()=>{});await remove(ref(db,"rooms/"+i))}},"danger"]);menu2(L)};
$("idok").onclick=async()=>{const v=$("idin").value.trim(),e=$("ider");e.textContent="";if(!/^[A-Za-z0-9]{4,6}$/.test(v))return e.textContent="من 4 إلى 6 أحرف أو أرقام إنجليزية فقط";
  const lv=v.toLowerCase();if(all.some(([k,r])=>k!=rid&&(r.code||"").toLowerCase()==lv))return e.textContent="هذا الـID مستخدم في غرفة أخرى";
  try{const ex=(await get(ref(db,"roomCodes/"+v))).val();if(ex&&ex!=rid&&all.some(a=>a[0]==ex))return e.textContent="هذا الـID مستخدم في غرفة أخرى";
    await set(ref(db,"roomCodes/"+v),rid);const old=rinfo.code;await update(ref(db,"rooms/"+rid),{code:v});if(old&&old!=v)remove(ref(db,"roomCodes/"+old)).catch(()=>{});$("iddlg").close();toast("تم تخصيص ID الغرفة")}catch(x){e.textContent="تعذر: "+(x.code||x.message)}};
$("idno").onclick=()=>$("iddlg").close();
$("rnok").onclick=async()=>{const v=$("rnin").value.trim().slice(0,40),e=$("rner");e.textContent="";if(v.length<2)return e.textContent="الاسم قصير جداً";
  try{await update(ref(db,"rooms/"+rid),{name:v});rinfo.name=v;$("rt").textContent=v;setImg(rinfo.img);$("rndlg").close();toast("تم تغيير اسم الغرفة")}catch(x){e.textContent="تعذر: "+(x.code||x.message)}};
$("rnno").onclick=()=>$("rndlg").close();
let CUR={};
function openCustom(){get(ref(db,"rooms/"+rid)).then(x=>{CUR=x.val()||{};$("cuson").checked=!!CUR.custom;$("cushid").checked=!!CUR.hidden;$("cushw").hidden=!CUR.custom;$("cusdlg").showModal()}).catch(e=>toast("تعذر: "+e.code))}
$("cuson").onchange=e=>{$("cushw").hidden=!e.target.checked;if(!e.target.checked)$("cushid").checked=false};
$("cusok").onclick=async()=>{const on=$("cuson").checked,h=on&&$("cushid").checked;try{await update(ref(db,"rooms/"+rid),{custom:on?true:null,hidden:h?true:null});$("cusdlg").close();toast(on?(h?"الغرفة مخصصة ومخفية":"الغرفة مخصصة وظاهرة"):"تم إلغاء التخصيص")}catch(x){toast("تعذر: "+(x.code||x.message))}};
$("cusno").onclick=()=>$("cusdlg").close();
$("rcode").onclick=()=>{if(rinfo?.code){navigator.clipboard?.writeText(rinfo.code);toast("تم نسخ ID الغرفة")}};
$("rimgf").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(f)try{await update(ref(db,"rooms/"+rid),{img:await upl(f,240,240)});toast("تم تحديث صورة الغرفة")}catch(x){uerr(x)}};
/* الأيقونة العائمة: سحب سلس + التصاق بالحافة */
let fp=JSON.parse(localStorage.xwfl||"null")||[innerWidth-146,innerHeight-230],dr=null,mv=0;
function flPlace(){fp=[Math.min(Math.max(8,fp[0]),innerWidth-136),Math.min(Math.max(8,fp[1]),innerHeight-72)];fl.style.transform=`translate(${fp[0]}px,${fp[1]}px)`}
fl.onpointerdown=e=>{if(e.target.closest("#flx"))return;dr=[e.clientX-fp[0],e.clientY-fp[1]];mv=0;fl.setPointerCapture(e.pointerId);fl.classList.add("drag")};
fl.onpointermove=e=>{if(!dr)return;const x=e.clientX-dr[0],y=e.clientY-dr[1];if(Math.abs(x-fp[0])+Math.abs(y-fp[1])>4)mv=1;fp=[x,y];flPlace()};
fl.onpointerup=()=>{if(!dr)return;dr=null;fl.classList.remove("drag");if(!mv)return show("room");fp[0]=fp[0]+32<innerWidth/2?8:innerWidth-136;flPlace();localStorage.xwfl=JSON.stringify(fp)};
$("flx").onclick=e=>{e.stopPropagation();askLeave()};$("flx").onpointerdown=e=>e.stopPropagation();addEventListener("resize",()=>{if(!fl.hidden)flPlace()});

$("sugg").onclick=()=>{if(isOwner)$("vurl").focus();else{tab(2);$("rtn").focus()}};


/* ---- v7: يوزر، دولة/عمر/جنس، حسابات محظورة وهمية، شروط ---- */
const UN=/^[a-z0-9_]{5,12}$/,RES=["admin","xwatch","xcinema","support","moderator","official"];
const ue=m=>{const e=Error(m);e.u=1;return e};
const chkUser=v=>{if(!UN.test(v))throw ue("اليوزر من 5 إلى 12 حرفاً: إنجليزية صغيرة وأرقام و _ فقط");if(RES.includes(v))throw ue("هذا اليوزر محجوز")};
async function claimUser(v,old){const lv=v.toLowerCase();if(old&&old.toLowerCase()==lv)return;
  const cur=(await get(ref(db,"usernames/"+lv))).val();if(cur&&cur!=me.uid)throw ue("هذا اليوزر مستخدم، اختر غيره");
  if(!cur)try{await set(ref(db,"usernames/"+lv),me.uid)}catch{throw ue("هذا اليوزر محجوز أو غير مسموح")}
  await update(ref(db,"users/"+me.uid),{username:lv});if(old)remove(ref(db,"usernames/"+old.toLowerCase())).catch(()=>{})}
function isB(u){if(!u||!me||me.email==ADMIN)return false;const b=BNL[u];return b!=null&&(b==0||b>now())}
const unban=k=>Promise.all([remove(ref(db,"bans/"+k)),remove(ref(db,"banned/"+k))]);
const unbanAll=()=>Promise.all([remove(ref(db,"bans")),remove(ref(db,"banned"))]);
function gbadge(d){if(!d||!d.gender||!d.age)return null;const s=el("span","gb "+(d.gender=="f"?"f":"m"),(d.gender=="f"?"♀ ":"♂ ")+d.age);return s}
/* الدول */
const CC="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" "),RNm=(()=>{try{return new Intl.DisplayNames(["ar"],{type:"region"})}catch{return null}})();
const flag=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)));
const cname=c=>{try{return RNm?RNm.of(c):c}catch{return c}};
const CL=(()=>{const f="IQ SA EG AE KW QA BH OM JO LB SY PS YE LY TN DZ MA SD SO MR DJ KM".split(" ");const r=CC.filter(c=>!f.includes(c)).sort((x,y)=>cname(x).localeCompare(cname(y),"ar"));return[...f,...r]})();
let ctyCb;function pickCty(cb){ctyCb=cb;$("ctyq").value="";drawCty("");$("ctydlg").showModal()}
function drawCty(q){const b=$("ctyl"),n=nz(q);b.replaceChildren();CL.filter(c=>!n||nz(cname(c)).includes(n)||c.toLowerCase()==n).forEach(c=>{const x=el("button","cty");x.append(el("span","fg",flag(c)),el("span",0,cname(c)));x.onclick=()=>{$("ctydlg").close();ctyCb(c)};b.append(x)});if(!b.children.length)b.append(el("div","empty-s","لا توجد نتائج"))}
$("ctyq").oninput=e=>drawCty(e.target.value.trim());
const PF={s:{c:null,g:null},e:{c:null,g:null}};
const setC=k=>$(k+"ctyv").textContent=PF[k].c?flag(PF[k].c)+" "+cname(PF[k].c):"اختر دولتك";
const syncG=k=>$(k+"gen").querySelectorAll("[data-g]").forEach(b=>b.classList.toggle("on",b.dataset.g==PF[k].g));
["s","e"].forEach(k=>{$(k+"cty").onclick=()=>pickCty(c=>{PF[k].c=c;setC(k)});$(k+"gen").querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{PF[k].g=b.dataset.g;syncG(k)})});
function openEdit(){const d=U[me.uid]||{};$("ename").value=d.name||me.displayName||"";$("ebio").value=d.bio||"";$("euser").value=d.username||"";$("eage").value=d.age||"";PF.e.c=d.country||null;PF.e.g=d.gender||null;setC("e");syncG("e");$("ephoto").value=$("ecover").value="";$("edlg").showModal()}
/* الإعداد الأولي */
applyLang();
let mbl;function loadMB(){if(mbl)return;mbl=1;ucl=1;onValue(ref(db,"userChats/"+me.uid),s=>{UC=s.val()||{};checkNewMsgs();const un=Object.values(UC).filter(c=>c&&c.unread&&c.from!==me.uid).length;document.querySelectorAll(".mbadge").forEach(b=>{b.hidden=!un;b.textContent=un>9?"9+":un});if(vw=="msgs")drawList()},e=>console.warn("userChats read failed:",e.code))}
const boot=()=>{loadMyPerms();loadPopup();if(me.email===ADMIN)set(ref(db,"site/ownerUid"),me.uid).catch(()=>{});renderTg();updNotifBtn();show("lobby");loadRooms();loadU();loadN();loadF();loadPres();loadMB();loadNotes();loadCoins();claimGifts()};
let SD={};
async function gate(){let d;try{d=(await get(ref(db,"users/"+me.uid))).val()||{}}catch{return boot()}
  if(d.username&&d.country&&d.age&&d.gender)return boot();
  SD=d;show("setup");$("suser").value=d.username||"";$("sage").value=d.age||"";PF.s.c=d.country||null;PF.s.g=d.gender||null;setC("s");syncG("s");$("serr").textContent="";$("shint").textContent="5 إلى 12 حرفاً: إنجليزية صغيرة وأرقام و _";$("shint").className="hint"}
let sht;$("suser").oninput=e=>{clearTimeout(sht);const h=$("shint"),v=e.target.value.trim().replace(/^@/,"").toLowerCase();h.className="hint";
  if(!v){h.textContent="5 إلى 12 حرفاً: إنجليزية صغيرة وأرقام و _";return}
  if(SD.username&&v==SD.username.toLowerCase()){h.textContent="هذا يوزرك الحالي";return}
  try{chkUser(v)}catch(x){h.textContent=x.message;h.className="hint bad";return}
  h.textContent="جارٍ التحقق…";sht=setTimeout(async()=>{try{const c=(await get(ref(db,"usernames/"+v))).val();h.textContent=c&&c!=me.uid?"هذا اليوزر مستخدم":"اليوزر متاح ✓";h.className="hint "+(c&&c!=me.uid?"bad":"ok")}catch{h.textContent=""}},450)};
$("sgo").onclick=async()=>{const e=$("serr"),v=$("suser").value.trim().replace(/^@/,"").toLowerCase(),age=+$("sage").value;e.textContent="";
  try{if(!(SD.username&&v==SD.username.toLowerCase()))chkUser(v);if(!PF.s.c)throw ue("اختر دولتك");if(!(age>=13&&age<=99))throw ue("العمر من 13 إلى 99 سنة");if(!PF.s.g)throw ue("اختر الجنس");
    $("sgo").disabled=true;await claimUser(v,SD.username);await update(ref(db,"users/"+me.uid),{country:PF.s.c,age,gender:PF.s.g,username:v});boot()}
  catch(x){e.textContent=x.u?x.message:"تعذر الحفظ: "+(x.code||x.message)}$("sgo").disabled=false};
$("sout2").onclick=logout;
/* تعديل يوزر من الإدارة */
let auT=null;function adUser(k,v){auT=[k,v];$("auin").value=v.username||"";$("auer").textContent="";$("audlg").showModal()}
$("auok").onclick=async()=>{const[k,v]=auT,nv=$("auin").value.trim().replace(/^@/,""),e=$("auer");e.textContent="";const old=(v.username||"").toLowerCase();
  if(nv&&!/^[A-Za-z0-9_\u0600-\u06FF-]{1,20}$/.test(nv))return e.textContent="حتى 20 حرفاً: أحرف وأرقام و _ و - فقط";
  try{if(nv){const lk=nv.toLowerCase(),ex=(await get(ref(db,"usernames/"+lk))).val();if(ex&&ex!=k)return e.textContent="هذا اليوزر لمستخدم آخر";await set(ref(db,"usernames/"+lk),k);await update(ref(db,"users/"+k),{username:nv});if(old&&old!=lk)remove(ref(db,"usernames/"+old)).catch(()=>{})}
    else{await update(ref(db,"users/"+k),{username:null});if(old)remove(ref(db,"usernames/"+old)).catch(()=>{})}
    $("audlg").close();toast("تم تعديل اليوزر");adTab("users")}catch(x){e.textContent="تعذر: "+(x.code||x.message)}};
/* الشروط والخصوصية + واجهة الدخول */
let legalBack="login";
document.querySelectorAll("[data-legal]").forEach(b=>b.onclick=()=>{legalBack=vw||"login";const t=b.dataset.legal;show(t);$(t=="terms"?"tagree":"pagree").hidden=legalBack!="register"});
const lgBack=()=>show(legalBack);$("tback").onclick=$("tback2").onclick=$("pback").onclick=$("pback2").onclick=lgBack;
$("tagree").onclick=$("pagree").onclick=()=>{$("ragree").checked=true;show("register")};
document.querySelectorAll("[data-eye]").forEach(b=>b.onclick=()=>{const i=$(b.dataset.eye);i.type=i.type=="password"?"text":"password"});
$("rpw").addEventListener("input",e=>{const p=e.target.value;let s=0;if(p.length>=6)s++;if(p.length>=9)s++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++;if(/\d/.test(p)&&/[^A-Za-z0-9]/.test(p))s++;const m=$("pwm");m.style.width=(p?s*25:0)+"%";m.style.background=["#ef4444","#ef4444","#f59e0b","#84cc16","#22c55e"][s]});


/* ---- v8: إبقاء صوت الغرفة يعمل في الخلفية (أفضل جهد) ---- */
/* صوت صامت تقريباً يبقي الصفحة "تشغّل وسائط" فلا يُجمّدها المتصفح، + إشعار تحكم من نظام الجوال */
const bgWav=(()=>{const sr=8000,n=sr*2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,i%2?1:-1,true);let s="";new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return"data:audio/wav;base64,"+btoa(s)})();
let bga=null;
function mediaSess(){if(!("mediaSession"in navigator)||!rinfo||typeof MediaMetadata=="undefined")return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:rinfo.name||"غرفة",artist:"XWatch",album:"غرفة مباشرة",artwork:rinfo.img?[{src:rinfo.img,sizes:"240x240",type:"image/jpeg"}]:[]});navigator.mediaSession.playbackState="playing";
    navigator.mediaSession.setActionHandler("play",()=>{try{player.playVideo();bga?.play()}catch{}});navigator.mediaSession.setActionHandler("pause",()=>{try{player.pauseVideo()}catch{}})}catch{}}
function bgOn(){try{if(!bga){bga=new Audio(bgWav);bga.loop=true;bga.volume=.03}bga.play().catch(()=>{});mediaSess()}catch{}}
function bgOff(){try{bga?.pause();if("mediaSession"in navigator){navigator.mediaSession.playbackState="none";navigator.mediaSession.metadata=null}}catch{}}
/* لو فشل التشغيل التلقائي، يبدأ مع أول لمسة داخل الغرفة */
document.addEventListener("pointerdown",()=>{if(inRoom&&bga&&bga.paused)bgOn()},{passive:true});
/* عند إخفاء الصفحة: حاول إبقاء الفيديو شغالاً، وعند العودة أعد المزامنة */
document.addEventListener("visibilitychange",()=>{if(!inRoom||!ready||!state?.v)return;
  if(document.hidden){[300,1500].forEach(t=>setTimeout(()=>{try{if(document.hidden&&state.p&&player.getPlayerState()!==1)player.playVideo()}catch{}},t))}
  else{apply();bga?.play().catch(()=>{})}});


/* ---- v9: مساحة الغرفة تتبع الكيبورد (لا يغطي الحقل ولا يتعطل) ---- */
if(window.visualViewport){const vv=visualViewport,r=document.documentElement,f=()=>{r.style.setProperty("--vvh",vv.height+"px");r.style.setProperty("--vvt",vv.offsetTop+"px");if(document.body.classList.contains("typing")){const l=$("rchat");if(l)l.scrollTop=1e9;const v=$("roomv");if(v)v.scrollTop=1e9}};
  vv.addEventListener("resize",f);vv.addEventListener("scroll",f);f()}
