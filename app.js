// Quiz.com — প্রধান কোড। প্রশ্ন থাকে questions-*.txt ফাইলে, নামের তালিকা files.txt-এ।
let D=[],INFO=[];
const EM={"ভূগোল":"🌏","ইতিহাস":"📜","জীবন বিজ্ঞান":"🧬"};
async function boot(){
 show('<p class="sub">লোড হচ্ছে…</p>');
 let names=[];
 try{const r=await fetch("files.txt",{cache:"no-cache"});names=(await r.text()).split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith("#"))}catch(e){}
 if(!names.length){show('<div class="card">প্রশ্নের ফাইল পাওয়া যায়নি। files.txt আছে কিনা দেখো, আর সাইটটি GitHub লিংক থেকে খুলছ কিনা দেখো।</div>');return}
 for(const f of names){try{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw 0;parse(f,await r.text())}catch(e){INFO.push({f,err:1})}}
 home()}
function parse(f,t){let sub=null,ch=null,pt=null,ok=0,bad=[];
 t.replace(/^\uFEFF/,"").split(/\r?\n/).forEach((raw,i)=>{const l=raw.trim();if(!l)return;
  if(l.startsWith("###")){if(!ch){bad.push(i+1);return}pt={n:l.slice(3).trim(),qs:[]};ch.p.push(pt);return}
  if(l.startsWith("##")){const[a,b]=l.slice(2).split("|").map(s=>s.trim());if(!a||!b){bad.push(i+1);return}
   sub=D.find(d=>d.n==a);if(!sub){sub={n:a,e:EM[a]||"📘",ch:[]};D.push(sub)}
   ch=sub.ch.find(c=>c.n==b);if(!ch){ch={n:b,p:[]};sub.ch.push(ch)}pt=null;return}
  const p=l.split("|").map(s=>s.trim());
  if(!ch||p.length<2||p.length>3||!p[0]||!p[1]){bad.push(i+1);return}
  let o=null;if(p.length==3){o=p[2].replace(/\s*#check$/,"").split("~").map(s=>s.trim()).filter(Boolean);if(o.length<2){bad.push(i+1);return}}
  p[1]=p[1].replace(/\s*#check$/,"");
  if(!pt){pt=ch.p.find(x=>x.n=="সব প্রশ্ন");if(!pt){pt={n:"সব প্রশ্ন",qs:[]};ch.p.push(pt)}}
  pt.qs.push({q:p[0],a:p[1],o});ok++});
 INFO.push({f,ok,bad})}
function info(){show('<h2>প্রশ্নের তথ্য</h2>'+INFO.map(i=>i.err?`<div class="card">❌ ${i.f}: ফাইল খোলা যায়নি</div>`:`<div class="card"><b>${i.f}</b><br>যোগ হয়েছে: ${bn(i.ok)}টি${i.bad.length?`<br>বাদ গেছে (লাইন নম্বর): ${i.bad.map(n=>bn(n)).join(", ")}`:""}</div>`).join("")+'<button class="sm" onclick="home()">← ফিরে যাও</button>')}
const $=id=>document.getElementById(id);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bn=n=>String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const all=c=>c.p.flatMap(p=>p.qs||[]);
let st={},T={};
const load=()=>{try{return JSON.parse(localStorage.getItem("qz1"))||{}}catch(e){return{}}};
const save=(k,c,t)=>{try{const s=load();s[k]=s[k]||{c:0,t:0};s[k].c+=c;s[k].t+=t;localStorage.setItem("qz1",JSON.stringify(s))}catch(e){}};
const show=h=>{$("v").innerHTML='<div class="scr">'+h+'</div>'};
function home(){clearInterval(T.tm);const s=load();
 let h='<p class="sub">বিষয় বেছে নাও</p>'+D.map((d,i)=>`<button onclick="subj(${i})">${d.e} <b>${d.n}</b></button>`).join("");
 const ks=Object.keys(s);if(ks.length)h+='<h2>আমার ফলাফল</h2>'+ks.map(k=>{const p=Math.round(100*s[k].c/s[k].t);return `<div class="card" style="padding:10px"><div class="row"><span>${k}</span><b>${bn(p)}%</b></div><div class="bar"><i style="width:${p}%"></i></div></div>`}).join("");
 show(h)}
function subj(i){st={s:D[i]};
 show(`<p class="sub">${st.s.n} · অধ্যায় বেছে নাও</p>`+st.s.ch.map((c,k)=>`<button onclick="chap(${k})">${bn(k+1)}. ${c.n}<div class="meta">${all(c).length?bn(all(c).length)+"টি প্রশ্ন":"শীঘ্রই আসছে"}</div></button>`).join("")+'<button class="sm" onclick="home()">← ফিরে যাও</button>')}
function chap(k){st.c=st.s.ch[k];
 show(`<p class="sub">${st.c.n}</p><button class="main" onclick="setup(-1)">পুরো অধ্যায়ের মক টেস্ট (${bn(all(st.c).length)}টি প্রশ্ন)</button>`+st.c.p.map((p,i)=>`<button onclick="setup(${i})">${p.n}<div class="meta">${bn(p.qs.length)}টি প্রশ্ন</div></button>`).join("")+`<button class="sm" onclick="subj(${D.indexOf(st.s)})">← ফিরে যাও</button>`)}
function setup(i){st.p=i;st.pool=i<0?all(st.c):st.c.p[i].qs;st.key=st.s.n+" › "+st.c.n;st.type="mcq";st.cnt=10;st.min=0;
 if(!st.pool.length){show('<div class="card">এই অধ্যায়ে এখনো প্রশ্ন নেই। প্রশ্ন পাঠালে যোগ করে দেব।</div><button class="sm" onclick="chap('+st.s.ch.indexOf(st.c)+')">← ফিরে যাও</button>');return}
 drawSetup()}
function drawSetup(){
 const pl=(k,vals,lab)=>vals.map(v=>`<button class="sm pill ${st[k]==v[0]?"on":""}" onclick="st.${k}=${JSON.stringify(v[0]).replace(/"/g,"'")};drawSetup()">${v[1]}</button>`).join("");
 show(`<div class="card"><p class="meta">পরীক্ষার ধরন</p>${pl("type",[["mcq","MCQ টেস্ট"],["flash","ফ্ল্যাশকার্ড"]])}
 <p class="meta">প্রশ্ন সংখ্যা</p>${pl("cnt",[[5,"৫"],[10,"১০"],[20,"২০"],[999,"সব"]])}
 <p class="meta">সময় (ঐচ্ছিক)</p>${pl("min",[[0,"নেই"],[2,"২ মিনিট"],[5,"৫ মিনিট"],[10,"১০ মিনিট"]])}
 <button class="main" onclick="run()">শুরু করো</button></div><button class="sm" onclick="chap(${st.s.ch.indexOf(st.c)})">← ফিরে যাও</button>`)}
function opts(x){return x.o?shuf([x.a,...x.o]):null}
function run(){
 let pool=st.pool;if(st.type=="mcq")pool=pool.filter(x=>opts(x));
 if(!pool.length){show('<div class="card">এই অংশে MCQ বানানোর মতো প্রশ্ন নেই। ফ্ল্যাশকার্ড বেছে নাও।</div><button class="sm" onclick="drawSetup()">← ফিরে যাও</button>');return}
 pool=shuf(pool);st.list=pool.slice(0,st.cnt);st.spare=pool.slice(st.cnt);st.i=0;st.sc=0;st.wr=[];st.ans=false;
 clearInterval(T.tm);if(st.min){T.left=st.min*60;T.tm=setInterval(()=>{T.left--;const e=$("tm");if(e){e.textContent=fmt(T.left);e.className="time"+(T.left<=30?" low":"")}if(T.left<=0)finish(true)},1000)}
 step()}
const fmt=s=>bn(Math.floor(s/60))+":"+bn(String(s%60).padStart(2,"0"));
function head(){return `<div class="row"><span class="meta">প্রশ্ন ${bn(st.i+1)} / ${bn(st.list.length)}</span>${st.min?`<span class="time" id="tm">${fmt(T.left)}</span>`:""}</div><div class="bar"><i style="width:${100*st.i/st.list.length}%"></i></div>`}
function retry(){if(!st.spare.length||st.ans)return;st.list[st.i]=st.spare.shift();step()}
const rb=()=>`<button class="sm" ${st.spare.length&&!st.ans?"":"disabled"} onclick="retry()" style="margin-top:12px">🔀 প্রশ্ন বদলাও</button>`;
function step(){
 if(st.i>=st.list.length)return finish(false);
 const x=st.list[st.i];st.ans=false;let h=`<div class="card">${head()}<div class="q">${x.q}</div>`;
 if(st.type=="mcq"){st.o=opts(x);h+=st.o.map((t,k)=>`<button class="opt" onclick="pick(${k})">${t}</button>`).join("")+rb()+"</div>"}
 else h+=`<button class="main" id="rv" onclick="rev()">উত্তর দেখো</button><div id="an"></div>${rb()}</div>`;
 show(h)}
function pick(k){if(st.ans)return;st.ans=true;const x=st.list[st.i],ok=st.o[k]==x.a;
 document.querySelectorAll(".opt").forEach((b,j)=>{if(st.o[j]==x.a)b.classList.add("ok");else if(j==k)b.classList.add("bad")});
 ok?st.sc++:st.wr.push(x);
 $("v").firstChild.firstChild.insertAdjacentHTML("beforeend",`<button class="main" onclick="st.i++;step()">${st.i+1<st.list.length?"পরের প্রশ্ন":"ফলাফল দেখো"}</button>`)}
function rev(){st.ans=true;$("rv").remove();$("an").innerHTML=`<div class="ans"><b>উত্তর:</b> ${st.list[st.i].a}</div><button onclick="mark(1)">✅ ঠিক বলেছি</button><button onclick="mark(0)">❌ ভুল হয়েছে</button>`}
function mark(o){o?st.sc++:st.wr.push(st.list[st.i]);st.i++;step()}
function finish(timeUp){clearInterval(T.tm);
 const done=st.i+(st.ans&&st.i<st.list.length?1:0),tot=st.list.length,p=Math.round(100*st.sc/tot);
 save(st.key,st.sc,tot);
 let h=`<div class="card"><p class="meta">${timeUp?"⏰ সময় শেষ!":"তোমার স্কোর"}</p><div class="score">${bn(st.sc)} / ${bn(tot)}</div><p>সঠিকতার হার: <b>${bn(p)}%</b></p><div class="bar"><i style="width:${p}%"></i></div>`;
 const wr=st.wr.concat(timeUp?st.list.slice(done):[]);
 if(wr.length)h+="<h2>আবার পড়ো</h2>"+wr.map(x=>`<div class="ans" style="background:var(--badB);border-color:var(--bad);margin-bottom:8px">${x.q}<br><b>${x.a}</b></div>`).join("");
 else h+="<p>সবকটি ঠিক! চমৎকার।</p>";
 show(h+`<button class="main" onclick="run()">আবার নতুন টেস্ট</button><button onclick="home()">হোমে যাও</button></div>`);
 if(p>=80&&!matchMedia("(prefers-reduced-motion:reduce)").matches)for(let i=0;i<24;i++){const c=document.createElement("div");c.className="cf";c.textContent=["🎉","⭐","✨"][i%3];c.style.left=Math.random()*95+"%";c.style.animationDelay=Math.random()*.8+"s";document.body.appendChild(c);setTimeout(()=>c.remove(),3500)}}
boot();
