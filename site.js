const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],by=id=>MEN.find(m=>m.id===id);

// What time is it at your house? They're strongest from midnight to dawn.
const now=new Date,h=now.getHours(),night=h<6,t=now.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
$(".clock").textContent=night?`It's ${t}. They're all up. Tap a lit window.`:h>=20?`It's ${t}. They'll be up soon. Tap a lit window.`:`It's ${t}, so they're a bit see-through. Tap a lit window and look harder.`;

// Any of .jpg .png .webp .jpeg works. The frame stays empty until one is found.
const found={};
function pic(path,cb){if(path in found){found[path]&&cb(found[path]);return}
 const ext=["webp","jpg","png","jpeg"];let i=0;const g=new Image;g.onload=()=>{found[path]=g.src;cb(g.src)};g.onerror=()=>++i<ext.length?g.src=`img/${path}.${ext[i]}`:found[path]="";g.src=`img/${path}.${ext[0]}`}
const SHAPE={
 amos:'<path fill="currentColor" d="M100 22c-24 0-34 18-33 40 0 14 3 22 3 28 0 22 14 40 30 40s30-18 30-40c0-6 3-14 3-28 1-22-9-40-33-40zM64 116c-34 10-58 30-60 80v104h192V196c-2-50-26-70-60-80-6 18-20 28-36 28s-30-10-36-28z"/><path stroke="currentColor" stroke-width="7" fill="none" d="M176 300V60M160 60h32"/>',
 cosimo:'<path fill="currentColor" d="M100 28c-26 0-36 20-36 46 0 50-8 110-22 160h26l4-60h56l4 60h26c-14-50-22-110-22-160 0-26-10-46-36-46zM60 150c-24 10-40 30-44 70l-8 80h184l-8-80c-4-40-20-60-44-70l-40 60z"/>',
 wade:'<path fill="currentColor" d="M100 34c-22 0-32 16-32 38 0 26 14 46 32 46s32-20 32-46c0-22-10-38-32-38zM72 116c-36 8-58 24-60 74l-4 110h184l-4-110c-2-50-24-66-60-74-6 12-16 18-28 18s-22-6-28-18z"/><path fill="none" stroke="currentColor" stroke-width="7" d="M66 124c0 26 68 26 68 0"/>'};
const empty=m=>`<div class="empty"><svg viewBox="0 0 200 300" aria-hidden="true">${SHAPE[m.id]||SHAPE.wade}</svg><span>His portrait isn't finished. ${m.first} won't sit still.</span></div>`;
const art=(m,el,cb)=>{el.innerHTML=empty(m);pic("men/"+m.id,s=>{el.innerHTML=`<img src="${s}" alt="${m.name}, ${m.title}">`;cb&&cb()})};
const chip=m=>`<span class="chip ${m.id}" data-chip="${m.id}" aria-hidden="true">${m.first[0]}</span>`;
const chips=r=>$$("[data-chip]",r).forEach(c=>pic("men/"+c.dataset.chip+"-face",s=>c.innerHTML=`<img src="${s}" alt="">`));

$("#rooms").innerHTML=MEN.map(m=>`<section class="room ${m.id}" id="room-${m.id}" data-room="${m.room}"><div class="wrap"><div class="frame"></div><div class="words"><h2>${m.name}</h2><p class="who">${m.title}. ${m.room}.</p><p class="hook">${m.hook}</p><p class="where">${m.where}</p><button class="go" data-man="${m.id}">Meet ${m.first}</button></div></div></section>`).join("");
const frames=$$(".frame");MEN.forEach((m,i)=>art(m,frames[i],look));

// The more you look at him, the more solid he gets
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,low=night?.38:.14;let due=0;
function look(){if(calm||due)return;due=requestAnimationFrame(()=>{due=0;const H=innerHeight;frames.forEach(f=>{const r=f.getBoundingClientRect(),off=Math.abs(r.top+r.height/2-H/2)/(H/2+r.height/2),k=Math.max(0,Math.min(1,(1-off)*1.5));f.style.setProperty("--look",(low+(1-low)*k*k*(3-2*k)).toFixed(3))})})}
addEventListener("scroll",look,{passive:true});addEventListener("resize",look);look();

const lift=$(".lift");
const at=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const s=e.target;lift.hidden=s.matches(".hero,.below");lift.className="lift "+(s.id.replace("room-",""));lift.textContent="Back outside"}},{rootMargin:"-50% 0px -50% 0px"});
$$(".hero,.intro,.room,.part,.below").forEach(s=>at.observe(s));

document.addEventListener("click",e=>{const b=e.target.closest("[data-man]");if(b)location.hash=b.dataset.man});
const ties=m=>`<ul class="ties">${Object.entries(m.ties).map(([k,v])=>`<li><button data-man="${k}">${by(k).name}</button><br>${v}</li>`).join("")}</ul>`;
const also=m=>{const l=MEN.filter(o=>o.ties[m.id]&&!m.ties[o.id]).map(o=>`<button data-man="${o.id}">${o.first}</button>`);return l.length?`<p class="also">Also mixed up with ${l.length<2?l[0]:l.slice(0,-1).join(", ")+" and "+l.at(-1)}.</p>`:""};

const dlg=$("#prof");let home=0;
function show(){const m=by(location.hash.slice(1));if(!m){dlg.open&&dlg.close();return}
 const link=(window.BOT_LINKS||{})[m.id];dlg.className=m.id;
 dlg.innerHTML=`<div class="top"><button class="close">Close</button></div><div class="prof"><div class="pic man"></div><div class="info">
 <h2 id="pname" tabindex="-1" autofocus>${m.name}</h2><p class="sub">${m.title}, ${m.age} forever.<br>Died ${m.died}.</p><p class="hook">${m.hook}</p><p class="about">${m.about}</p>
 ${link?`<a class="go" href="${encodeURI(link)}" target="_blank" rel="noopener">Play ${m.first}</a>`:""}
 <p class="quote">“${m.quote.replaceAll("'","’")}”</p>
 <h3>Who you are</h3><div class="girl"><div><b>${m.girl.name}</b><p>${m.you}.</p><p>${m.girl.look}.</p><p>Comes with ${m.girl.pet}.</p></div></div>
 <h3>Tangled up with</h3>${ties(m)}${also(m)}
 <button class="copy">Copy the link to this page</button></div></div>`;
 art(m,$(".man",dlg));
 pic("girls/"+m.id,s=>{const g=$(".girl",dlg);if(dlg.className===m.id&&g&&!$(".girlpic",g))g.insertAdjacentHTML("afterbegin",`<div class="pic girlpic"><img src="${s}" alt="${m.girl.name}"></div>`)});
 if(!dlg.open){home=scrollY;dlg.showModal()}dlg.scrollTop=0;document.title=m.name+" | The Dearly Departed"}
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".close"))dlg.close();
 const c=e.target.closest(".copy");if(c){const u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>c.textContent="Link copied",()=>prompt("Copy this link:",u))}});
dlg.addEventListener("close",()=>{document.title="The Dearly Departed";if(by(location.hash.slice(1)))history.replaceState(null,"",location.pathname+location.search);scrollTo({top:home,behavior:"instant"})});
addEventListener("hashchange",show);show();
if(/^#room-/.test(location.hash))$(location.hash)?.scrollIntoView();

const mb=$(".mood");
function mood(k){$$("button",mb).forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));
 $(".picks").innerHTML=`<p>${MOODS[k][1]}</p><ul>${MEN.filter(m=>m.moods.includes(k)).map(m=>`<li><button data-man="${m.id}">${chip(m)}<span><b>${m.name}</b>${m.hook}</span></button></li>`).join("")}</ul>`;chips($(".picks"))}
for(const k in MOODS){const b=document.createElement("button");b.dataset.k=k;b.textContent=MOODS[k][0];b.onclick=()=>mood(k);mb.append(b)}mood("laugh");

// Everybody sits in a circle, like a seance
const NS="http://www.w3.org/2000/svg",ws=$("#websvg"),P=MEN.map((m,i)=>{const a=-Math.PI/2+i*2*Math.PI/MEN.length;return[190+138*Math.cos(a),186+140*Math.sin(a)]}),seen=new Set;
MEN.forEach((m,i)=>{for(const k in m.ties){const j=MEN.indexOf(by(k)),key=[i,j].sort().join();if(seen.has(key))continue;seen.add(key);
 const l=document.createElementNS(NS,"path");l.setAttribute("d",`M${P[i]}Q190 186 ${P[j]}`);l.setAttribute("class","tie");l.dataset.k=key;ws.append(l)}});
MEN.forEach((m,i)=>{const g=document.createElementNS(NS,"g");g.setAttribute("class","node");g.setAttribute("role","button");g.setAttribute("tabindex","0");g.setAttribute("aria-label",m.name);g.setAttribute("transform",`translate(${P[i]})`);
 g.innerHTML=`<circle r="33"/><text class="ini" y="9">${m.first[0]}</text><text y="55">${m.first}</text>`;
 pic("men/"+m.id+"-face",s=>{$(".ini",g).outerHTML=`<clipPath id="c${i}"><circle r="31"/></clipPath><image href="${s}" x="-31" y="-31" width="62" height="62" clip-path="url(#c${i})"/>`});
 const f=()=>web(i);g.addEventListener("click",f);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f()}});ws.append(g)});
function web(n){$$(".tie",ws).forEach(l=>l.classList.toggle("on",l.dataset.k.split(",").includes(""+n)));
 $$(".node",ws).forEach((g,i)=>{g.classList.toggle("on",i===n);g.classList.toggle("dim",i!==n&&!seen.has([n,i].sort().join()))});
 $(".webtext").innerHTML=`<h3>${MEN[n].name}</h3>${ties(MEN[n])}${also(MEN[n])}`}
web(6);

$(".secrets").innerHTML=SECRETS.map(([id,q,a])=>`<button class="secret ${id}" aria-expanded="false"><b>${q.replaceAll("'","’")}</b><span class="cover">Spoils ${by(id).first}. Tap to open it.</span><span class="truth">${a}</span></button>`).join("");
$(".secrets").addEventListener("click",e=>{const d=e.target.closest(".secret");if(d)d.setAttribute("aria-expanded",d.getAttribute("aria-expanded")!=="true")});

// The little black door
const K=["You knock. It's very quiet down here.","Something knocks back. It's polite about it.","Knock, knock. It seems to be waiting for you to say something."];
const door=$(".black"),say=$(".reply"),ans=$(".answers");let k=0;
door.addEventListener("click",()=>{door.classList.remove("k");void door.offsetWidth;door.classList.add("k");say.textContent=K[Math.min(k,2)];ans.hidden=k<2;k++});
ans.addEventListener("click",e=>{const a=e.target.dataset.a;if(!a)return;ans.hidden=true;k=0;
 if(a==="run"){say.textContent="";$("#top").scrollIntoView();return}
 say.textContent=a==="in"?"Seven dead men have just yelled “NO!” from upstairs. Somewhere, a tray drops.":"There's a long, long silence. You get the feeling that nobody's ever asked before. He'll be along. Save him for last."});
