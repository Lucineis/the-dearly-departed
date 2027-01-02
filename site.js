const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],by=id=>MEN.find(m=>m.id===id);

// What time is it at your house? They're strongest from midnight to dawn.
const now=new Date,h=now.getHours(),night=h<6,t=now.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
$(".clock").textContent=night?`It's ${t}. They're all up. Tap a lit room.`:h>=20?`It's ${t}. They'll be up soon. Tap a lit room.`:`It's ${t}, so they're a bit see-through. Tap a lit room and look harder.`;

// Any of .jpg .png .webp .jpeg works. The frame stays empty until one is found.
const found={};
function pic(path,cb){if(path in found){found[path]&&cb(found[path]);return}
 const ext=["webp","jpg","png","jpeg"];let i=0;const g=new Image;g.onload=()=>{found[path]=g.src;cb(g.src)};g.onerror=()=>++i<ext.length?g.src=`img/${path}.${ext[i]}`:found[path]="";g.src=`img/${path}.${ext[0]}`}
const empty=m=>`<div class="empty"><img class="gh" src="img/room/ghost-${m.id}.webp" alt="" onerror="this.remove()"><span>His portrait isn't finished. ${m.first} won't sit still.</span></div>`;
const art=(m,el,cb)=>{el.innerHTML=empty(m);pic("men/"+m.id,s=>{el.innerHTML=`<img src="${s}" alt="${m.name}, ${m.title}">`;cb&&cb()})};
const chip=m=>`<span class="chip ${m.id}" data-chip="${m.id}" aria-hidden="true">${m.first[0]}</span>`;
const chips=r=>$$("[data-chip]",r).forEach(c=>pic("men/"+c.dataset.chip+"-face",s=>c.innerHTML=`<img src="${s}" alt="">`));

const PAINTED=MEN.map(m=>m.id),ROOMS=["cosimo", "johnny", "matthias", "nash"];
const roomPic=(m,cap="")=>ROOMS.includes(m.id)?`<figure class="look"><picture><source media="(min-width:1000px)" srcset="img/rooms/${m.id}-xl.webp"><img src="img/rooms/${m.id}.webp" width="860" height="570" alt="${m.room}" loading="lazy"></picture>${cap}</figure>`:"";
$("#rooms").innerHTML=MEN.map(m=>{const p=PAINTED.includes(m.id),still=matchMedia("(prefers-reduced-motion:reduce)").matches;return `<section class="room ${m.id}${p?" painted p-"+m.id:""}" id="room-${m.id}" data-room="${m.room}">${p?"<i class=\"dusk\"></i>":""}<div class="wrap"><div class="marquee"><picture>${still?"":`<source media="(min-width:1000px)" srcset="img/banners/${m.id}-xl.webp?v=3">`}<img src="img/banners/${m.id}.${still?"jpg":"webp"}?v=3" width="960" height="320" alt="" loading="lazy" decoding="async"></picture></div><div class="port"><div class="frame"><span class="in"></span></div><img class="crest" src="img/room/crest-${m.id}.webp" width="460" height="182" alt="" loading="lazy"><span class="plate">${m.room}</span>${p?"":["l","r"].map(c=>`<span class="candle ${c}"><img src="img/room/sconce.webp" width="150" height="288" alt=""><i class="flame"></i></span>`).join("")}</div><div class="words"><h2 class="sr">${m.name}, ${m.title}</h2><p class="hook">${m.hook}</p>${roomPic(m)}<p class="where">${m.where}</p><button class="go" data-man="${m.id}">Meet ${m.first}</button></div></div><i class="fog"></i></section>`}).join("");
const frames=$$(".frame");MEN.forEach((m,i)=>art(m,frames[i].firstElementChild,look));

// The more you look at him, the more solid he gets
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,low=night?.38:.14;let due=0;
function look(){if(calm||due)return;due=requestAnimationFrame(()=>{due=0;const H=innerHeight;frames.forEach(f=>{const r=f.getBoundingClientRect(),off=Math.abs(r.top+r.height/2-H/2)/(H/2+r.height/2),k=Math.max(0,Math.min(1,(1-off)*1.5));f.style.setProperty("--look",(low+(1-low)*k*k*(3-2*k)).toFixed(3))})})}
addEventListener("scroll",look,{passive:true});addEventListener("resize",look);look();

// The candles light themselves when you walk in, and the bells ring for whoever you call
const lights=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("on",e.isIntersecting)),{rootMargin:"-28% 0px -28% 0px"});$$(".room").forEach(s=>lights.observe(s));
$(".bells").insertAdjacentHTML("beforeend",MEN.map(m=>`<a href="#room-${m.id}"><img src="img/room/bell.webp" width="130" height="162" alt="">${m.first}</a>`).join(""));
$(".bells").addEventListener("click",e=>{const a=e.target.closest("a");if(!a||calm)return;e.preventDefault();a.classList.remove("ring");void a.offsetWidth;a.classList.add("ring");setTimeout(()=>{a.classList.remove("ring");$(a.getAttribute("href")).scrollIntoView()},620)});
const lift=$(".lift");
const at=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const s=e.target;lift.hidden=s.matches(".hero,.below");lift.className="lift "+(s.id.replace("room-",""));lift.textContent="Back outside"}},{rootMargin:"-50% 0px -50% 0px"});
$$(".hero,.intro,.room,.part,.below").forEach(s=>at.observe(s));

document.addEventListener("click",e=>{const b=e.target.closest("[data-man]");if(b)location.hash=b.dataset.man});
const ties=m=>`<ul class="ties">${Object.entries(m.ties).map(([k,v])=>`<li><button data-man="${k}">${by(k).name}</button><br>${v}</li>`).join("")}</ul>`;
const also=m=>{const l=MEN.filter(o=>o.ties[m.id]&&!m.ties[o.id]).map(o=>`<button data-man="${o.id}">${o.first}</button>`);return l.length?`<p class="also">Also mixed up with ${l.length<2?l[0]:l.slice(0,-1).join(", ")+" and "+l.at(-1)}.</p>`:""};

const dlg=$("#prof");let home=0;
function show(){const m=by(location.hash.slice(1));if(!m){dlg.open&&dlg.close();return}
 const link=(window.BOT_LINKS||{})[m.id];dlg.className=m.id+" p-"+m.id;
 dlg.innerHTML=`<div class="top"><button class="close">Close</button></div><div class="prof"><div class="pic man"></div><div class="info">
 <h2 id="pname" tabindex="-1" autofocus>${m.name}</h2><p class="sub">${m.title}, ${m.age} forever.<br>Died ${m.died}.</p><p class="hook">${m.hook}</p><p class="about">${m.about}</p>${roomPic(m,`<figcaption><b>${m.room}</b>${m.where}</figcaption>`)}
 ${link?`<a class="go" href="${encodeURI(link)}" target="_blank" rel="noopener">Play ${m.first}</a>`:""}
 <img class="ban" src="img/banners/${m.id}.${calm?"jpg":"webp"}?v=3" width="960" height="320" alt="${m.name}, ${m.title}, fading in and out like a ghost" onerror="this.remove()">
 <p class="quote">“${m.quote.replaceAll("'","’")}”</p>

 <h3>Tangled up with</h3>${ties(m)}${also(m)}
 <button class="copy">Copy the link to this page</button></div></div>`;
 art(m,$(".man",dlg));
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
const NS="http://www.w3.org/2000/svg",ws=$("#websvg"),P=MEN.map((m,i)=>{const a=-Math.PI/2+i*2*Math.PI/MEN.length;return[190+128*Math.cos(a),178+124*Math.sin(a)]}),seen=new Set;
ws.insertAdjacentHTML("afterbegin",'<image href="img/room/table.webp" x="-6" y="-10" width="392" height="392"/>');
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

$(".secrets").innerHTML=SECRETS.map(([id,q,a])=>`<button class="secret ${id}" aria-expanded="false"><b>${q.replaceAll("'","’")}</b><i class="wax"></i><span class="cover">Spoils ${by(id).first}. Tap to break the seal.</span><span class="truth">${a}</span></button>`).join("");
$(".secrets").addEventListener("click",e=>{const d=e.target.closest(".secret");if(d)d.setAttribute("aria-expanded",d.getAttribute("aria-expanded")!=="true")});

// The little black door
const K=["You knock. It's very quiet down here.","Something knocks back. It's polite about it.","Knock, knock. It seems to be waiting for you to say something."];
const door=$(".black"),say=$(".reply"),ans=$(".answers");let k=0;
door.addEventListener("click",()=>{door.classList.remove("k");void door.offsetWidth;door.classList.add("k");say.textContent=K[Math.min(k,2)];ans.hidden=k<2;k++});
ans.addEventListener("click",e=>{const a=e.target.dataset.a;if(!a)return;ans.hidden=true;k=0;
 if(a==="run"){say.textContent="";$("#top").scrollIntoView();return}
 say.textContent=a==="in"?"Every dead man in the house has just yelled “NO!” from upstairs. Somewhere, a tray drops.":"There's a long, long silence. You get the feeling that nobody's ever asked before. He'll be along. Save him for last."});
