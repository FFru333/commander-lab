/* ---------- Mana base optimiser: the best mana base for each deck from the land tiers, a swap guide,
   proxies for the print sheet and a level-up list. Same rules as the mana base study of 7 Dec 2026:
   fill from the top tier down; a two-colour land goes in every deck that has both its colours; any-colour lands
   from three colours up; Cavern of Souls and the creature-type lands only in tribal decks; utility lands stay. ---------- */
const OPT={deck:null,duals:false};
const OPT_BN={W:"Plains",U:"Island",B:"Swamp",R:"Mountain",G:"Forest"};
const OPT_TY={Plains:"W",Island:"U",Swamp:"B",Mountain:"R",Forest:"G"};
const OPT_A=["Shocklands","Five-colour pain","Pain lands","Crowd lands","Horizon lands","Pathways"];
const OPT_B=["Check lands","Slow lands","Reveal lands","Filter lands","Borrowed colours","Creature-type lands"];
const OPT_TR={"S+":0,S:1,"A*":2,A:2,B:3,C:4,D:5,U:6,Z:7};
const optCyc=name=>LAND_CYCLES.find(c=>c[1]===name);
const optInfo=n=>LAND_INFO.get(norm(front(n)));
function optFinal(id){const d=DECKS.list[id],s=id===DECKS.current?state:loadState(id),Q=d.qty||{},out=[];
  d.deck.forEach(([cat,cards])=>{if(typeof isSideCat==="function"&&isSideCat(cat))return;cards.forEach(n=>{const x=s[n]||{};const alt=x.alt&&x.altName&&x.altName.trim();
    out.push({orig:n,name:alt?x.altName.trim():n,qty:Q[n]||1,cmd:(d.cmd||[]).includes(n),cls:clsOf(x)});});});return out;}
function optIsLand(n){const c=mCard(n),m=cardMeta(n);return BASIC_RX.test(n)||!!optInfo(n)||(c&&/\bLand\b/.test((c.tl||"").split(" // ")[0]))||(m&&m.land)||false;}
function optCols(n){if(BASIC_RX.test(n))return OPT_TY[n.replace("Snow-Covered ","")]?[OPT_TY[n.replace("Snow-Covered ","")]]:[];
  const i=optInfo(n);if(i)return i.col.split("");const c=mCard(n);if(!c)return [];
  let k=(c.pm||[]).filter(x=>"WUBRG".includes(x));if(!k.length)k=Object.keys(OPT_TY).filter(t=>(c.ot||"").includes(t)).map(t=>OPT_TY[t]);return k;}
const optRestricted=n=>{const c=mCard(n);return !!(c&&/Spend this mana only/i.test(c.ot||""));};
function optTapped(n){const i=optInfo(n);if(i)return i.tier==="D"?1:i.tier==="C"?.5:0;if(BASIC_RX.test(n))return 0;const c=mCard(n);if(!c)return 0;
  const ot=c.ot||"";if(/enters tapped\./i.test(ot)&&!/unless/i.test(ot))return 1;if(/enters tapped unless/i.test(ot))return .5;return 0;}
function optAnalyse(id){const d=DECKS.list[id],F=optFinal(id);let ci=new Set();
  (d.cmd||[]).forEach(n=>{const c=mCard(n);(c&&c.ci||[]).forEach(x=>ci.add(x));});
  if(!ci.size)F.forEach(f=>{const c=mCard(f.name);(c&&c.ci||[]).forEach(x=>ci.add(x));});
  ci=[..."WUBRG"].filter(x=>ci.has(x));
  const lands=[],spells=[];F.forEach(f=>(optIsLand(f.name)?lands:spells).push(f));
  const pip={W:0,U:0,B:0,R:0,G:0,C:0};let mvS=0,mvN=0,ramp=0,cheap=0,crea=0;const sub={};let changeling=0;
  spells.forEach(f=>{const c=mCard(f.name);if(!c)return;const mc=c.mc||"";
    "WUBRGC".split("").forEach(k=>{pip[k]+=(mc.match(new RegExp("\\{"+k+"\\}","g"))||[]).length*f.qty;(mc.match(new RegExp("\\{"+k+"\\/[^}]+\\}|\\{[^}]+\\/"+k+"\\}","g"))||[]).forEach(()=>pip[k]+=.5*f.qty);});
    if(!f.cmd){mvS+=(c.cmc||0)*f.qty;mvN+=f.qty;}
    const rk=rampKind(c);if(rk&&!f.cmd){ramp+=f.qty;if((c.cmc||0)<=2)cheap+=f.qty;}
    const tl=(c.tl||"").split(" // ")[0];if(/Creature/.test(tl)&&!f.cmd){crea+=f.qty;if((c.kw||[]).includes("Changeling"))changeling+=f.qty;
      (tl.split("—")[1]||"").trim().split(/\s+/).filter(Boolean).forEach(t=>sub[t]=(sub[t]||0)+f.qty);}});
  const top=Object.entries(sub).sort((a,b)=>b[1]-a[1])[0];const tribe=top&&crea>=12&&(top[1]+changeling)/crea>=.35?top[0]:null;
  const L=lands.reduce((a,f)=>a+f.qty,0),avg=mvN?mvS/mvN:0;
  return {id,name:d.name,ci,lands,spells,pip,L,avg,ramp,cheap,tribe,has:n=>F.some(f=>norm(front(f.name))===norm(front(n)))};}
function optOwned(){const m=new Map();collRecords().forEach(r=>m.set(norm(front(r.name)),{rec:r,n:copiesOf(r.name,r)}));return m;}
function optPlan(A,OWN){const ci=A.ci,n=ci.length;
  const keep=[],repl=[];A.lands.forEach(f=>{if(BASIC_RX.test(f.name)&&f.name!=="Wastes")return;
    const i=optInfo(f.name),c=mCard(f.name),cols=optCols(f.name);
    if(f.name==="Wastes"||(!i&&(optRestricted(f.name)||(cols.length<2&&!/search your library for a basic land/i.test(c&&c.ot||"")))))keep.push(f);else repl.push(f);});
  const keepN=keep.reduce((a,f)=>a+f.qty,0);
  const minB=n>=4?n:n===3?6:0;const slots=Math.max(0,A.L-keepN-minB);
  const groups=[];if(OPT.duals)groups.push(["S+",["Original duals"]]);groups.push(["S",["Fetchlands","Command Tower"]]);
  if(A.tribe)groups.push(["A*",["__cavern"]]);groups.push(["A",OPT_A],["B",OPT_B]);
  const src={W:0,U:0,B:0,R:0,G:0},chosen=[];
  const elig=(nm,col,cy)=>{if(cy==="Command Tower")return n>=2;if(cy==="Five-colour pain"||cy==="Borrowed colours")return n>=3;if(cy==="Creature-type lands")return !!A.tribe&&nm!=="Cavern of Souls";return col.split("").every(x=>ci.includes(x));};
  for(const [t,cys] of groups)for(const cy of cys){
    let cand=cy==="__cavern"?[["Cavern of Souls","WUBRG"]]:((optCyc(cy)||[])[3]||[]).filter(([nm,col])=>elig(nm,col,cy));
    cand=cand.map(([nm,col])=>({n:nm,col,cy:cy==="__cavern"?"Creature-type lands":cy,t:cy==="__cavern"?"A*":t}));
    while(cand.length&&chosen.length<slots){let pick;
      if(chosen.length+cand.length<=slots)pick=cand[0];
      else{const sc=x=>x.col.split("").filter(k=>ci.includes(k)).reduce((a,k)=>a+(A.pip[k]+5)/(1+src[k]),0)*(((OWN.get(norm(x.n))||{}).n||0)>0?1.5:1);pick=cand.reduce((a,b)=>sc(b)>sc(a)?b:a);}
      cand.splice(cand.indexOf(pick),1);chosen.push(pick);pick.col.split("").filter(k=>ci.includes(k)).forEach(k=>src[k]++);}}
  const rest=A.L-keepN-chosen.length,bas={};ci.forEach(k=>bas[k]=rest>=n?1:0);
  let tot=Object.values(bas).reduce((a,b)=>a+b,0);while(tot<rest&&n){const k=ci.reduce((a,b)=>(A.pip[b]+1)/(1+bas[b])>(A.pip[a]+1)/(1+bas[a])?b:a);bas[k]++;tot++;}
  if(!n&&rest>0)bas.C=rest;
  const inDeck=new Set(A.lands.map(f=>norm(front(f.name))));
  const list=chosen.map(x=>{const o=OWN.get(norm(x.n))||{n:0,rec:null};const here=inDeck.has(norm(x.n));
    const where=o.rec?o.rec.decks.filter(dd=>dd.id!==A.id&&dd.status==="have").map(dd=>dd.name):[];
    return Object.assign(x,{st:here?"in":o.n>0?"own":"none",where});});
  const chosenSet=new Set(chosen.map(x=>norm(x.n)));
  const out=repl.filter(f=>!chosenSet.has(norm(front(f.name))));
  const curB={};A.lands.filter(f=>BASIC_RX.test(f.name)&&f.name!=="Wastes").forEach(f=>{const k=OPT_TY[f.name.replace("Snow-Covered ","")];if(k)curB[k]=(curB[k]||0)+f.qty;});
  return {keep,list,out,bas,curB,slots};}
function optSources(lands){const s={W:0,U:0,B:0,R:0,G:0};lands.forEach(([n,q])=>{const w=optRestricted(n)?.5:1;optCols(n).forEach(k=>{if(k in s)s[k]+=q*w;});});return s;}
function optMetrics(A,P){
  const nowL=A.lands.map(f=>[f.name,f.qty]);
  const newL=P.keep.map(f=>[f.name,f.qty]).concat(P.list.map(x=>[x.n,1])).concat(Object.entries(P.bas).filter(([k])=>k!=="C").map(([k,v])=>[OPT_BN[k],v]));
  const tap=L=>L.reduce((a,[n,q])=>a+optTapped(n)*q,0);
  const target=31.42+3.13*A.avg-.28*A.cheap;
  return {tapNow:tap(nowL),tapNew:tap(newL),srcNow:optSources(nowL),srcNew:optSources(newL),target};}
/* staples worth adding: (name, why, test) — only cards the deck lacks */
function optStaples(A){const g=A.ci.includes("G"),S=[];
  const add=(n,why)=>{if(!A.has(n))S.push({n,why});};
  if(g)add("Birds of Paradise","One-mana dork for every colour");
  if(A.tribe)add("Urza's Incubator",A.tribe+" spells cost 2 less");
  if(A.pip.C>=5&&A.avg>=4)add("Thran Dynamo","Three colourless mana for four");
  if(A.ramp<12){["Sol Ring","Arcane Signet","Fellwar Stone","Mind Stone","Thought Vessel"].forEach(n=>add(n,"Cheap mana rock"));
    if(g)["Nature's Lore","Three Visits","Farseek","Rampant Growth","Cultivate","Kodama's Reach"].forEach(n=>add(n,"Land search"));}
  return S;}
function optAll(){const OWN=optOwned();return Object.keys(DECKS.list).filter(id=>{const F=optFinal(id);return F.length>=60;}).map(id=>{const A=optAnalyse(id),P=optPlan(A,OWN);return {A,P,M:optMetrics(A,P),S:optStaples(A)};});}
const optPrice=n=>{const m=cardMeta(n);return m&&m.eur!=null?m.eur:null;};
const optBand=v=>v==null?"Price unknown":v<5?"Under €5":v<15?"€5–15":v<30?"€15–30":"Over €30";
function optStChip(x){return x.st==="in"?'<i class="mst own">In deck</i>':x.st==="own"?'<i class="mst proxy">Own it'+(x.where.length?' · '+esc(x.where[0]):'')+'</i>':'<i class="mst buy">Proxy</i>';}
function optSrcRow(A,M){return A.ci.map(k=>'<div class="osrc"><span>'+pipsHTML(k)+'</span><b>'+Math.round(M.srcNow[k])+' → '+Math.round(M.srcNew[k])+'</b><small>'+Math.round(A.pip[k])+' pips</small></div>').join("");}
function renderOpt(){const R=optAll();manaEnsure(LAND_CYCLES.flatMap(c=>c[3].map(l=>l[0])).concat(R.flatMap(x=>x.S.map(s=>s.n))).concat(R.flatMap(x=>x.A.lands.concat(x.A.spells).map(f=>f.name))));
  if(!R.length)return '<p class="w-empty">Import a deck first.</p>';
  if(OPT.deck&&!R.find(x=>x.A.id===OPT.deck))OPT.deck=null;
  const chips='<div class="mdecks">'+[["","All decks"]].concat(R.map(x=>[x.A.id,x.A.name])).map(([k,l])=>'<button type="button" data-odeck="'+esc(k)+'" aria-pressed="'+((OPT.deck||"")===k)+'">'+esc(l)+'</button>').join("")+'</div>';
  const opt='<label class="ochk"><input type="checkbox" data-oduals'+(OPT.duals?" checked":"")+'> Include original duals</label>';
  if(!OPT.deck)return chips+opt+optOverview(R);
  return chips+opt+optDeck(R.find(x=>x.A.id===OPT.deck),R);}
function optOverview(R){
  const rows=R.map(({A,P,M})=>{const px=P.list.filter(x=>x.st!=="in").length;
    return '<button type="button" class="orow" data-odeck="'+esc(A.id)+'"><b>'+esc(A.name)+'</b><span>'+P.out.length+' out · '+P.list.filter(x=>x.st!=="in").length+' in</span><span>'+px+' proxies</span><span>tapped '+M.tapNow.toFixed(1)+' → '+M.tapNew.toFixed(1)+'</span></button>';}).join("");
  const totPx=R.reduce((a,x)=>a+x.P.list.filter(y=>y.st!=="in").length,0);
  return '<div class="msums"><div class="msum"><span>Decks</span><b>'+R.length+'</b></div><div class="msum proxy"><span>Proxies for the best mana bases</span><b>'+totPx+'</b></div><div class="msum own"><span>Lands always tapped today</span><b>'+Math.round(R.reduce((a,x)=>a+x.M.tapNow,0))+'</b></div></div>'+
    '<section class="mtier"><header><span class="mbadge tS">✓</span><div><b>Deck by deck</b><small>Tap a deck for its report, swap guide and print sheet</small></div></header><div class="olist">'+rows+'</div></section>'+optLevelUp(R);}
function optLevelUp(R){
  const agg=new Map();const put=(n,id,why,kind)=>{const k=norm(n);const e=agg.get(k)||{n,decks:new Set(),why,kind};e.decks.add(id);agg.set(k,e);};
  R.forEach(({A,P,S})=>{P.list.filter(x=>x.st==="none").forEach(x=>put(x.n,A.name,x.cy,"land"));S.forEach(s=>put(s.n,A.name,s.why,"spell"));});
  const own=optOwned();const items=[...agg.values()].filter(e=>!((own.get(norm(e.n))||{}).n>0)).map(e=>Object.assign(e,{p:optPrice(e.n)}));
  if(!items.length)return "";
  const order=["Under €5","€5–15","€15–30","Over €30","Price unknown"];
  items.sort((a,b)=>(b.decks.size/(b.p||50))-(a.decks.size/(a.p||50)));
  const best=items.slice(0,3);
  return '<section class="mtier"><header><span class="mbadge tA">↑</span><div><b>Level up</b><small>Buy one copy, proxy it in the other decks: what serves more decks per euro comes first</small></div></header>'+
    '<p class="obest">Best value: '+best.map(e=>'<b>'+esc(e.n)+'</b> ('+e.decks.size+(e.decks.size===1?' deck':' decks')+(e.p!=null?', '+fmtE(e.p):'')+')').join(", ")+'.</p>'+
    order.map(b=>{const xs=items.filter(e=>optBand(e.p)===b);if(!xs.length)return "";
      return '<h5 class="oband">'+b+'</h5><div class="olist">'+xs.map(e=>'<button type="button" class="mrow" data-mcard="'+esc(e.n)+'"><span class="mrn"><b>'+esc(e.n)+'</b><small>'+esc(e.why)+' · '+esc([...e.decks].join(", "))+'</small></span><i class="mst none">'+(e.p!=null?fmtE(e.p):'—')+'</i></button>').join("")+'</div>';}).join("")+
    '<p class="note">Prices from Scryfall (Cardmarket trend). Fetch lands, shocks and Cavern only pay off if you want originals: proxied, they play the same.</p></section>';}
function optDeck(X,R){const {A,P,M,S}=X;const px=P.list.filter(x=>x.st!=="in");
  const head='<div class="msums four"><div class="msum"><span>Lands</span><b>'+A.L+'</b></div><div class="msum own"><span>Already in the deck</span><b>'+(P.list.filter(x=>x.st==="in").length+P.keep.length)+'</b></div><div class="msum proxy"><span>Proxies</span><b>'+px.length+'</b></div><div class="msum"><span>Always tapped</span><b>'+M.tapNow.toFixed(0)+'→'+M.tapNew.toFixed(0)+'</b></div></div>';
  const verdict='<section class="mtier"><header><span class="mbadge tS">!</span><div><b>Mana base check</b><small>'+esc(A.ci.join(""))+(A.tribe?' · tribal: '+esc(A.tribe):'')+' · average mana value '+A.avg.toFixed(2)+'</small></div></header>'+
    '<ul class="obul"><li>'+P.out.length+' lands out, '+px.length+' in: entering tapped goes from about '+M.tapNow.toFixed(1)+' to '+M.tapNew.toFixed(1)+' lands.</li>'+
    '<li>Lands: '+A.L+'. Frank Karsten\'s formula (as reported second-hand) suggests about '+Math.round(M.target)+' with '+A.cheap+' cheap ramp pieces'+(A.L<M.target-3?': the deck runs short, add a land or more cheap ramp.':'.')+'</li>'+
    '<li>Ramp: '+A.ramp+' pieces, '+A.cheap+' at two mana or less'+(A.ramp<10?': low for this curve.':'.')+'</li></ul>'+
    '<div class="osrcs">'+optSrcRow(A,M)+'</div><p class="note">Coloured sources now → with the best mana base, against the coloured pips your spells ask for.</p></section>';
  const pairs=[...P.out].sort((a,b)=>(OPT_TR[(optInfo(b.name)||{}).tier||"U"])-(OPT_TR[(optInfo(a.name)||{}).tier||"U"]));
  const ins=[...px].sort((a,b)=>OPT_TR[a.t]-OPT_TR[b.t]);
  const bDiff=A.ci.map(k=>[k,(P.bas[k]||0)-(P.curB[k]||0)]).filter(([,v])=>v);
  const swap='<section class="mtier"><header><span class="mbadge tA">⇄</span><div><b>Swap guide</b><small>Out, worst first · in, best first</small></div><em>'+Math.max(pairs.length,ins.length)+' swaps</em></header><div class="oswap">'+
    Array.from({length:Math.max(pairs.length,ins.length)},(_,i)=>{const o=pairs[i],n=ins[i];return '<div class="oswr"><button type="button" class="mrow" '+(o?'data-mcard="'+esc(o.name)+'"':'disabled')+'><span class="mrn"><b>'+(o?esc(o.name):'—')+'</b><small>'+(o?esc((optInfo(o.name)||{}).cycle||"Land"):'a basic makes room')+'</small></span></button><span class="oarr">→</span><button type="button" class="mrow" '+(n?'data-mcard="'+esc(n.n)+'"':'disabled')+'><span class="mrn"><b>'+(n?esc(n.n):'Basic land')+'</b><small>'+(n?esc(n.cy)+' · '+n.t:'')+'</small></span>'+(n?optStChip(n):'')+'</button></div>';}).join("")+'</div>'+
    (bDiff.length?'<p class="note">Basics: '+bDiff.map(([k,v])=>(v>0?"+":"")+v+" "+OPT_BN[k]).join(", ")+'.</p>':'')+'</section>';
  const tiers=["S+","S","A*","A","B"].map(t=>{const xs=P.list.filter(x=>x.t===t);if(!xs.length)return "";
    return '<h5 class="oband">'+(t==="A*"?"A · tribal":t)+'</h5><div class="olist">'+xs.map(x=>'<button type="button" class="mrow" data-mcard="'+esc(x.n)+'"><span class="mrn"><b>'+esc(x.n)+'</b><small>'+esc(x.cy)+'</small></span>'+optStChip(x)+'</button>').join("")+'</div>';}).join("");
  const keep=P.keep.length?'<h5 class="oband">Utility, kept</h5><div class="olist">'+P.keep.map(f=>'<button type="button" class="mrow" data-mcard="'+esc(f.name)+'"><span class="mrn"><b>'+esc(f.name)+'</b><small>Utility</small></span><i class="mst own">In deck</i></button>').join("")+'</div>':'';
  const bas='<p class="note">Basics: '+Object.entries(P.bas).filter(([,v])=>v).map(([k,v])=>v+" "+(OPT_BN[k]||"Wastes")).join(", ")+'.</p>';
  const best='<section class="mtier"><header><span class="mbadge tS">★</span><div><b>Best mana base</b><small>Top tier down, colours this deck plays</small></div><em>'+A.L+' lands</em></header>'+tiers+keep+bas+'</section>';
  const st=S.length?'<section class="mtier"><header><span class="mbadge tB">+</span><div><b>Mana staples it lacks</b><small>Ramp and fixing, cheapest first</small></div></header><div class="olist">'+
    S.map(s=>({s,p:optPrice(s.n)})).sort((a,b)=>(a.p??99)-(b.p??99)).map(({s,p})=>{const o=(optOwned().get(norm(s.n))||{}).n>0;return '<button type="button" class="mrow" data-mcard="'+esc(s.n)+'"><span class="mrn"><b>'+esc(s.n)+'</b><small>'+esc(s.why)+'</small></span><i class="mst '+(o?"proxy":"none")+'">'+(o?"Own it":p!=null?fmtE(p):"—")+'</i></button>';}).join("")+'</div></section>':'';
  const act='<div class="oact"><button type="button" class="btn-acc" data-oprint="'+esc(A.id)+'">Put '+px.length+' proxies on the print sheet</button><button type="button" class="ghostbtn" data-ocopy="'+esc(A.id)+'">Copy report</button></div>';
  return head+act+verdict+swap+best+st+optLevelUp(R.filter(x=>x.A.id===A.id));}
function optText(X){const {A,P,M,S}=X;const L=["MANA BASE · "+A.name,"Lands "+A.L+" · always tapped "+M.tapNow.toFixed(1)+" → "+M.tapNew.toFixed(1),"","// Swaps"];
  const ins=P.list.filter(x=>x.st!=="in");const n=Math.max(P.out.length,ins.length);for(let i=0;i<n;i++)L.push((P.out[i]?P.out[i].name:"(basic)")+"  →  "+(ins[i]?ins[i].n+(ins[i].st==="own"?" [own it]":" [proxy]"):"basic"));
  L.push("","// Best mana base");P.list.forEach(x=>L.push("1 "+x.n+"  ["+(x.st==="in"?"in deck":x.st==="own"?"own it":"proxy")+"]"));P.keep.forEach(f=>L.push(f.qty+" "+f.name+"  [utility]"));
  Object.entries(P.bas).forEach(([k,v])=>{if(v)L.push(v+" "+(OPT_BN[k]||"Wastes"));});
  if(S.length){L.push("","// Staples it lacks");S.forEach(s=>L.push("1 "+s.n+"  ("+s.why+")"));}
  return L.join("\n");}
(function(){const B=document.getElementById("manaBody");if(!B)return;
  B.addEventListener("click",async e=>{const b=e.target.closest("button,input");if(!b)return;
    if(b.dataset.odeck!=null){OPT.deck=b.dataset.odeck||null;renderMana();window.scrollTo(0,0);return;}
    if(b.hasAttribute("data-oduals")){OPT.duals=b.checked;renderMana();return;}
});})();

document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||!(b.dataset.oprint||b.dataset.ocopy))return;
    if(b.dataset.oprint){const id=b.dataset.oprint,X=optAll().find(x=>x.A.id===id);if(!X)return;
      const S=id===DECKS.current?state:loadState(id);const P=S.__px||(S.__px={removed:[],extra:[]});P.extra=P.extra||[];
      const have=new Set(P.extra.map(e=>norm(e.name)));let n=0;X.P.list.filter(x=>x.st!=="in").forEach(x=>{if(!have.has(norm(x.n))){P.extra.push({name:x.n});n++;}});
      if(id===DECKS.current)save();else lsSet(stateKey(id),S);
      b.textContent=n?n+" added · opening the sheet…":"Already on the sheet · opening…";setTimeout(()=>openDeck(id,"proxy"),700);return;}
    if(b.dataset.ocopy){const X=optAll().find(x=>x.A.id===b.dataset.ocopy);if(!X)return;const t=optText(X);
      try{await navigator.clipboard.writeText(t);b.textContent="Copied";setTimeout(()=>b.textContent="Copy report",1600);}catch(x){}}});
