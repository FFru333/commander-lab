/* ---------- Improve: one report on how to make this deck better, sorted by what matters.
   Verdict, role gaps with candidates, cards that break your rules or do no job, the mana base plan, level-up buys.
   Candidates go through "Your rules", saved per device: neutral by default, so friends get plain advice. ---------- */
const RULES_DEF={tutors:"any",gc:99,fast:false,tax:false,budget:0,gems:false,owned:true};
const RULES_FLAVOUR={tutors:"tribal",gc:2,fast:true,tax:true,budget:5,gems:true,owned:true};
let RULES=Object.assign({},RULES_DEF,lsGet(NS+"-rules")||{});
const IMP={cand:{},busy:{},open:false};
const FASTMANA=["Mana Vault","Mana Crypt","Ancient Tomb","Chrome Mox","Mox Diamond","Grim Monolith","Jeweled Lotus","Lotus Petal","Mox Opal","Mox Amber","Gemstone Caverns","Simian Spirit Guide","Elvish Spirit Guide"];
const TAX_RX=/attack you unless|costs? \{1\} more|can't cast more than one spell|spells cost \{\d\} more/i;
function rulesSave(){lsSet(NS+"-rules",RULES);IMP.cand={};renderImprove();}
function impTribe(){try{const a=analyzeDeck();return a.tribe&&a.creatures>=12&&a.tribeN>=a.creatures*.35?a.tribe:null;}catch(e){return null;}}
function impQuery(k,tribe,gcNow){const T=ROLE_TAGS.find(t=>t.k===k);const ci=deckCI().join("").toLowerCase()||"c";
  let q=T.q+" "+(FMT.edh?"id<="+ci+" legal:"+(FMT.leg||"commander"):sfBase())+" -t:land";
  if(RULES.gc<99&&gcNow>=RULES.gc)q+=" -is:gamechanger";
  if(RULES.tutors==="none"||(RULES.tutors==="tribal"&&!tribe))q+=" -otag:tutor";else if(RULES.tutors==="tribal")q+=" (-otag:tutor or t:"+tribe.toLowerCase()+")";
  if(RULES.fast)q+=" "+FASTMANA.map(n=>'-!"'+n+'"').join(" ");
  if(RULES.tax)q+=' -o:"attack you unless" -o:"cost {1} more"';
  if(RULES.budget>0)q+=tribe?" (eur<="+RULES.budget+" or t:"+tribe.toLowerCase()+")":" eur<="+RULES.budget;
  return q+" order:edhrec";}
async function impLoad(k,tribe,gcNow){const key=k+"|"+JSON.stringify(RULES)+"|"+tribe;if(IMP.cand[key]||IMP.busy[key])return;IMP.busy[key]=true;
  try{const cs=await sfSearch(impQuery(k,tribe,gcNow),1);
    IMP.cand[key]=cs.map(c=>{rememberImg(c.name,imgOfCard(c));return {name:c.name,rank:c.edhrec_rank||null,eur:c.prices&&c.prices.eur?+c.prices.eur:null,tl:c.type_line||"",img:imgOfCard(c)};});saveImgs();}
  catch(e){IMP.cand[key]=[];}
  IMP.busy[key]=false;if(DTAB==="improve")renderImprove();}
function impPick(list){const inDeck=new Set(finalCards().map(c=>nk(c.name))),own=ownedSet();
  let L=list.filter(c=>!inDeck.has(nk(c.name)));
  if(RULES.gems)L=L.filter(c=>c.rank&&c.rank>1500).concat(L.filter(c=>!c.rank||c.rank<=1500));
  if(RULES.owned)L=L.filter(c=>own.has(nk(c.name))).concat(L.filter(c=>!own.has(nk(c.name))));
  return L.slice(0,4).map(c=>Object.assign({own:own.has(nk(c.name))},c));}
/* cards to look at first when making room */
function impCuts(a,tribe){const out=[];const gcMax=RULES.gc;let gcSeen=0;
  (a.R||[]).filter(r=>!r.cmd&&!isType(r.c,"Land")).forEach(r=>{const ot=r.c.ot||"",why=[];
    if(isGC(r.name)){gcSeen++;if(gcSeen>gcMax&&gcMax<99)why.push("Game Changer over your limit of "+gcMax);}
    if(RULES.tutors!=="any"&&r.roles.includes("tutor")&&!(RULES.tutors==="tribal"&&tribe&&new RegExp("\\b"+tribe+"\\b","i").test(r.c.tl+" "+ot)))why.push("Generic tutor");
    if(RULES.fast&&FASTMANA.includes(front(r.name)))why.push("Fast mana with no theme");
    if(RULES.tax&&TAX_RX.test(ot))why.push("Tax card");
    if(why.length)out.push({n:r.name,why:why.join(" · "),rule:true,mv:r.c.cmc||0});});
  (a.R||[]).filter(r=>!r.cmd&&!isType(r.c,"Land")&&a.rolesReady&&!r.roles.length).forEach(r=>{
    const tribal=tribe&&new RegExp("\\b"+tribe+"\\b").test(r.c.tl);const reducer=/cost(s)? \{\d+\} less/i.test(r.c.ot||"");
    if(tribal||reducer||(r.c.cmc||0)<4||out.some(x=>x.n===r.name))return;
    out.push({n:r.name,why:"Mana value "+(r.c.cmc||0)+", no tagged job (ramp, draw, removal, protection…)",rule:false,mv:r.c.cmc||0});});
  return out.sort((x,y)=>(y.rule-x.rule)||(y.mv-x.mv)).slice(0,10);}
function impRulesHTML(){const o=(k,v,l)=>'<button type="button" data-rule="'+k+'" data-v="'+v+'" aria-pressed="'+(String(RULES[k])===String(v))+'">'+l+'</button>';
  const sw=(k,l)=>'<label class="itog"><input type="checkbox" data-rulec="'+k+'"'+(RULES[k]?" checked":"")+'> '+l+'</label>';
  const n=[RULES.tutors!=="any",RULES.gc<99,RULES.fast,RULES.tax,RULES.budget>0,RULES.gems].filter(Boolean).length;
  return '<details class="irules"><summary><b>Your rules</b><span>'+(n?n+" active":"none: plain advice")+'</span></summary><div class="irbody">'+
    '<div class="irrow"><span>Tutors</span><div class="mseg">'+o("tutors","any","Allowed")+o("tutors","tribal","Only tribal")+o("tutors","none","None")+'</div></div>'+
    '<div class="irrow"><span>Game Changers per deck</span><div class="mseg">'+o("gc",0,"0")+o("gc",1,"1")+o("gc",2,"2")+o("gc",3,"3")+o("gc",99,"Any")+'</div></div>'+
    '<div class="irrow"><span>Budget for cards off the theme</span><div class="mseg">'+o("budget",0,"No cap")+o("budget",2,"€2")+o("budget",5,"€5")+o("budget",10,"€10")+o("budget",20,"€20")+'</div></div>'+
    '<div class="irsw">'+sw("fast","No fast mana without a theme (Mana Vault, Ancient Tomb, Chrome Mox…)")+sw("tax","No tax cards (Propaganda, Sphere of Resistance…)")+sw("gems","Less-seen cards first, before the obvious staples")+sw("owned","Cards I own first")+'</div>'+
    '<div class="irrow"><button type="button" class="ghostbtn" data-rpreset="flavour">Flavour first: tribal tutors only, 2 Game Changers, €5 off theme, no fast mana, no tax</button><button type="button" class="ghostbtn" data-rpreset="reset">Reset</button></div>'+
    '<p class="note">Saved on this device only. Tribal cards are never capped by the budget.</p></div></details>';}
function renderImprove(){const B=document.getElementById("impBody");if(!B||!CUR)return;
  if(FMT.voice==="draft"){B.innerHTML='<p class="w-empty">In Draft and Sealed you play what you opened: there is nothing to improve here.</p>';return;}
  let a=null;try{a=analyzeDeck();}catch(e){}const L=analyze();
  if(!a||a.known<a.total*.8){B.innerHTML=impRulesHTML()+'<p class="w-empty">Reading card data from Scryfall…</p>';return;}
  const tribe=impTribe(),gcNow=L.cnt.gc||0;
  /* role gaps */
  const gaps=ROLE_TAGS.filter(t=>roleMin(t.k)&&L.tagged&&L.cnt[t.k]<roleMin(t.k)).map(t=>({t,have:L.cnt[t.k],min:roleMin(t.k),def:roleMin(t.k)-L.cnt[t.k]})).sort((x,y)=>y.def/y.min-x.def/x.min);
  gaps.forEach(g=>impLoad(g.t.k,tribe,gcNow));
  /* mana base plan from the optimiser */
  let X=null,R=[];try{R=optAll();X=R.find(x=>x.A.id===DECKS.current)||null;}catch(e){}
  const cuts=impCuts(a,tribe),rulesHit=cuts.filter(c=>c.rule);
  /* verdict: at most three lines, biggest first */
  const V=[];
  if(rulesHit.length)V.push(rulesHit.length+(rulesHit.length===1?" card breaks":" cards break")+" your rules: "+rulesHit.slice(0,3).map(c=>c.n).join(", ")+".");
  if(gaps.length)V.push("Short on "+gaps.slice(0,3).map(g=>g.t.label.toLowerCase()+" ("+g.have+" of "+g.min+")").join(", ")+".");
  if(X&&X.M.tapNow-X.M.tapNew>=1.5)V.push("Mana base: "+X.P.out.length+" swaps take entering tapped from "+X.M.tapNow.toFixed(1)+" to "+X.M.tapNew.toFixed(1)+" lands.");
  if(!a.rolesReady)V.push("Reading card roles from Scryfall: role gaps appear when it finishes.");
  else try{insightsOf(a,pillars(a),curveData(HAS_EMI())).filter(x=>x[0]==="w").forEach(x=>{if(V.length<3&&!/lands|tapped/i.test(x[1]))V.push(x[1]);});}catch(e){}
  if(!V.length)V.push("Nothing urgent: roles, curve and mana base sit where they should. Look at level-up for polish.");
  const sec=(ico,t,sub,body,cls)=>'<section class="mtier'+(cls?" "+cls:"")+'"><header><span class="mbadge tS">'+ico+'</span><div><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div></header>'+body+'</section>';
  let h=impRulesHTML();
  h+=sec("!","Verdict",(tribe?esc(tribe)+" tribal · ":"")+"Bracket and power in Analytics",'<ol class="iverd">'+V.slice(0,3).map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>');
  /* gaps with candidates */
  if(gaps.length){h+=sec("+","What's missing","Role counts against the usual minimum for "+esc(FMT.n||"this format")+", with candidates that pass your rules",
    gaps.map(g=>{const key=g.t.k+"|"+JSON.stringify(RULES)+"|"+tribe;const C=IMP.cand[key];
      return '<div class="igap"><div class="igh"><b>'+esc(g.t.label)+'</b><span>'+g.have+' of '+g.min+' · add '+g.def+'</span></div>'+
        (!C?'<p class="note">Looking for candidates…</p>':!C.length?'<p class="note">Nothing passes your rules here. Loosen them, or browse all suggestions below.</p>':
        '<div class="icands">'+impPick(C).map(c=>'<article class="icand"><button type="button" class="simg" data-view="'+esc(c.name)+'" aria-label="View '+esc(c.name)+'"><img loading="lazy" alt="" src="'+esc(c.img||labImg(c.name))+'"></button><b>'+esc(c.name)+'</b><small>'+(c.own?'<em class="own">Owned</em> ':'')+(c.eur!=null?fmtE(c.eur):'')+(c.rank?' · rank '+c.rank.toLocaleString("en"):'')+'</small><span class="sact"><button type="button" class="btn-acc" data-iadd="'+esc(c.name)+'" data-k="'+g.t.k+'">Add</button><button type="button" data-imaybe="'+esc(c.name)+'">Maybe</button></span></article>').join("")+'</div>')+'</div>';}).join(""));}
  else if(L.tagged)h+=sec("✓","What's missing","Every role meets the usual minimum",'<p class="note">Ramp, draw, removal, wipes, protection and recursion are all covered.</p>');
  /* cuts */
  if(cuts.length)h+=sec("−","Look at these first to make room","Cards that break your rules, then expensive cards with no tagged job",
    '<div class="olist">'+cuts.map(c=>'<button type="button" class="mrow" data-view="'+esc(c.n)+'"><span class="mrn"><b>'+esc(c.n)+'</b><small>'+esc(c.why)+'</small></span><i class="mst '+(c.rule?"buy":"none")+'">'+(c.rule?"Rule":"MV "+c.mv)+'</i></button>').join("")+'</div>');
  /* mana base: the optimiser's report for this deck */
  if(X)h+='<details class="impmb"><summary>Mana base · '+X.P.out.length+' swaps · '+X.P.list.filter(x=>x.st!=="in").length+' proxies</summary>'+optDeck(X,R)+'</details>';
  B.innerHTML=h;}
async function openImprove(){renderImprove();const ok=typeof loadCards==="function"?await loadCards():true;if(typeof loadGC==="function")await loadGC();
  if(typeof manaEnsure==="function"){try{const R=optAll();manaEnsure(LAND_CYCLES.flatMap(c=>c[3].map(l=>l[0])).concat(R.flatMap(x=>x.S.map(s=>s.n))));}catch(e){}}
  renderImprove();}
(function(){const B=document.getElementById("dtImp");if(!B)return;
  B.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.closest("#dtSug,#dtCombo"))return;
    if(b.dataset.rule){const k=b.dataset.rule,v=b.dataset.v;RULES[k]=k==="tutors"?v:+v;rulesSave();return;}
    if(b.dataset.rpreset){RULES=Object.assign({},b.dataset.rpreset==="flavour"?RULES_FLAVOUR:RULES_DEF);rulesSave();return;}
    if(b.dataset.iadd){addToDeck(b.dataset.iadd,b.dataset.k);return;}
    if(b.dataset.imaybe){toMaybe(b.dataset.imaybe);return;}
    if(b.dataset.mcard&&typeof openManaCard==="function"){openManaCard(b.dataset.mcard);return;}
    if(b.dataset.view){fill(sheet,{name:b.dataset.view});sheet.classList.add("open");return;}});
  B.addEventListener("change",e=>{const c=e.target.closest("[data-rulec]");if(c){RULES[c.dataset.rulec]=c.checked;rulesSave();}});})();
