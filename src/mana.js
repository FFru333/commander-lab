
/* ---------- Mana base: lands and ramp across every deck, in tiers, plus a map of every main land cycle ----------
   Tiers for lands: S+ untapped with no drawback, S fetch and free rainbow, A untapped for life,
   B untapped only under a condition, C enters tapped. Rules of thumb for multicolour Commander, not an official ranking. */
const PAIRS=["WU","UB","BR","RG","GW","WB","UR","BG","RW","GU"];
const cyc10=ns=>ns.map((n,i)=>[n,PAIRS[i]]);
const LAND_CYCLES=[
 ["S+","Original duals","Always untapped, no cost, no condition. Two basic land types, so fetchlands find them.",cyc10(["Tundra","Underground Sea","Badlands","Taiga","Savannah","Scrubland","Volcanic Island","Bayou","Plateau","Tropical Island"])],
 ["S","Fetchlands","Pay 1 life and sacrifice: search for a land with one of two basic types and put it onto the battlefield untapped. Finds duals, shocks, triomes and basics.",cyc10(["Flooded Strand","Polluted Delta","Bloodstained Mire","Wooded Foothills","Windswept Heath","Marsh Flats","Scalding Tarn","Verdant Catacombs","Arid Mesa","Misty Rainforest"])],
 ["S","Command Tower","Always untapped, no cost: any colour in your commander's colour identity. Commander only.",[["Command Tower","WUBRG"]]],
 ["A","Shocklands","You may pay 2 life as it enters; if you don't, it enters tapped. Two basic land types, so fetchlands find them.",cyc10(["Hallowed Fountain","Watery Grave","Blood Crypt","Stomping Ground","Temple Garden","Godless Shrine","Steam Vents","Overgrown Tomb","Sacred Foundry","Breeding Pool"])],
 ["A","Pain lands","Always untapped. Colourless mana is free; each coloured mana deals 1 damage to you.",cyc10(["Adarkar Wastes","Underground River","Sulfurous Springs","Karplusan Forest","Brushland","Caves of Koilos","Shivan Reef","Llanowar Wastes","Battlefield Forge","Yavimaya Coast"])],
 ["A","Horizon lands","Always untapped. Each mana costs 1 life; later you can sacrifice it to draw a card.",[["Horizon Canopy","GW"],["Grove of the Burnwillows","RG"],["Nurturing Peatland","BG"],["Silent Clearing","WB"],["Fiery Islet","UR"],["Sunbaked Canyon","RW"],["Waterlogged Grove","GU"]]],
 ["A","Five-colour pain","Always untapped, any colour, 1 damage each time.",[["City of Brass","WUBRG"],["Mana Confluence","WUBRG"]]],
 ["A","Crowd lands","Untapped if you have two or more opponents: in multiplayer Commander, always.",cyc10(["Sea of Clouds","Morphic Pool","Luxury Suite","Spire Garden","Bountiful Promenade","Vault of Champions","Training Center","Undergrowth Stadium","Spectator Seating","Rejuvenating Springs"])],
 ["A","Pathways","Always untapped, but double-faced: you choose one of the two colours when you play it, for good.",cyc10(["Hengegate Pathway","Clearwater Pathway","Blightstep Pathway","Cragcrown Pathway","Branchloft Pathway","Brightclimb Pathway","Riverglide Pathway","Darkbore Pathway","Needleverge Pathway","Barkchannel Pathway"])],
 ["B","Check lands","Untapped if you already control a land with one of its two basic types: basics, duals, shocks and triomes count.",cyc10(["Glacial Fortress","Drowned Catacomb","Dragonskull Summit","Rootbound Crag","Sunpetal Grove","Isolated Chapel","Sulfur Falls","Woodland Cemetery","Clifftop Retreat","Hinterland Harbor"])],
 ["B","Slow lands","Untapped if you control two or more other lands: tapped on turns 1 and 2, untapped after.",cyc10(["Deserted Beach","Shipwreck Marsh","Haunted Ridge","Rockfall Vale","Overgrown Farmland","Shattered Sanctum","Stormcarved Coast","Deathcap Glade","Sundown Pass","Dreamroot Cascade"])],
 ["B","Reveal lands","Untapped if you reveal a card with one of its two basic land types from your hand.",[["Shineshadow Snarl","WB"],["Frostboil Snarl","UR"],["Necroblossom Snarl","BG"],["Furycalm Snarl","RW"],["Vineglimmer Snarl","GU"]]],
 ["B","Filter lands","Always untapped. {T}: colourless; or pay one of its two colours and tap for two mana in any mix of them. Needs another mana source to filter.",cyc10(["Mystic Gate","Sunken Ruins","Graven Cairns","Fire-Lit Thicket","Wooded Bastion","Fetid Heath","Cascade Bluffs","Twilight Mire","Rugged Prairie","Flooded Grove"])],
 ["B","Borrowed colours","Always untapped, but the colours depend on other lands: Exotic Orchard on your opponents', Reflecting Pool on yours.",[["Exotic Orchard","WUBRG"],["Reflecting Pool","WUBRG"]]],
 ["B","Creature-type lands","Always untapped. Any colour, but only to cast creatures of the type you name.",[["Unclaimed Territory","WUBRG"],["Secluded Courtyard","WUBRG"],["Cavern of Souls","WUBRG"]]],
 ["C","Fast lands","Untapped only if you control two or fewer other lands: good on turns 1 to 3, tapped for the rest of the game.",cyc10(["Seachrome Coast","Darkslick Shores","Blackcleave Cliffs","Copperline Gorge","Razorverge Thicket","Concealed Courtyard","Spirebluff Canal","Blooming Marsh","Inspiring Vantage","Botanical Sanctum"])],
 ["C","Battle lands","Untapped if you control two or more basic lands: hard in a deck with few basics.",[["Prairie Stream","WU"],["Sunken Hollow","UB"],["Smoldering Marsh","BR"],["Cinder Glade","RG"],["Canopy Vista","GW"]]],
 ["C","Temple of the Dragon Queen","Untapped only if you reveal a Dragon from your hand; any one colour, chosen as it enters.",[["Temple of the Dragon Queen","WUBRG"]]],
 ["D","Triomes","Always tapped. Three colours and three basic land types, so fetchlands find them; they can cycle.",[["Indatha Triome","WBG"],["Ketria Triome","GUR"],["Raugrin Triome","URW"],["Savai Triome","RWB"],["Zagoth Triome","BGU"],["Spara's Headquarters","GWU"],["Raffine's Tower","WUB"],["Xander's Lounge","UBR"],["Ziatora's Proving Ground","BRG"],["Jetmir's Garden","RGW"]]],
 ["D","Tri-lands","Always tapped. Three colours, no basic land types.",[["Arcane Sanctum","WUB"],["Crumbling Necropolis","UBR"],["Savage Lands","BRG"],["Jungle Shrine","RGW"],["Seaside Citadel","GWU"],["Nomad Outpost","RWB"],["Opulent Palace","BGU"],["Frontier Bivouac","GUR"],["Mystic Monastery","URW"],["Sandsteppe Citadel","WBG"]]],
 ["D","Path of Ancestry","Always tapped. Any colour in your commander's identity; scry 1 when you cast a creature that shares a type with your commander.",[["Path of Ancestry","WUBRG"]]],
 ["D","The World Tree","Always tapped, taps for green. With six or more lands, all your lands tap for any colour.",[["The World Tree","G"]]],
 ["D","Temples","Always tapped. Scry 1 when it enters.",cyc10(["Temple of Enlightenment","Temple of Deceit","Temple of Malice","Temple of Abandon","Temple of Plenty","Temple of Silence","Temple of Epiphany","Temple of Malady","Temple of Triumph","Temple of Mystery"])],
 ["D","Gain lands","Always tapped. Gain 1 life when it enters.",cyc10(["Tranquil Cove","Dismal Backwater","Bloodfell Caves","Rugged Highlands","Blossoming Sands","Scoured Barrens","Swiftwater Cliffs","Jungle Hollow","Wind-Scarred Crag","Thornwood Falls"])],
 ["D","Bounce lands","Always tapped, and you return a land you control to your hand. Taps for two mana, one of each colour.",cyc10(["Azorius Chancery","Dimir Aqueduct","Rakdos Carnarium","Gruul Turf","Selesnya Sanctuary","Orzhov Basilica","Izzet Boilerworks","Golgari Rot Farm","Boros Garrison","Simic Growth Chamber"])],
 ["D","Guildgates","Always tapped. Two colours, nothing else.",cyc10(["Azorius Guildgate","Dimir Guildgate","Rakdos Guildgate","Gruul Guildgate","Selesnya Guildgate","Orzhov Guildgate","Izzet Guildgate","Golgari Guildgate","Boros Guildgate","Simic Guildgate"])]];
const LAND_TIERS=[["S+","The best there is","Always untapped, no cost, no condition"],["S","Top","Untapped and they find or make every colour you need"],["A","Untapped, small price","Always untapped for a little life, or in multiplayer, or for one colour only"],["B","Untapped most of the game","An easy condition, or colours borrowed from other lands"],["C","Often tapped","Untapped only early, or only with the right cards"],["D","Always tapped","Slow, but they fix"],["U","Other lands","Utility and lands outside the main cycles"],["Z","Basics","Always untapped, one colour, fetchable"]];
const RAMP_TIERS=[["S","1 mana or free","The fastest acceleration"],["A","2 mana","Signets, talismans, 2-mana land search"],["B","3 mana","Slower rocks, Cultivate and friends"],["C","4 mana or more","Big and slow"]];
const LAND_INFO=new Map();LAND_CYCLES.forEach(([t,c,fx,ls])=>ls.forEach(([n,col])=>LAND_INFO.set(norm(n),{tier:t,cycle:c,fx,col})));
const BASIC_RX=/^(Snow-Covered )?(Plains|Island|Swamp|Mountain|Forest|Wastes)$/;
const MANA={tab:"mine",kind:"lands",deck:"all",only:"all",group:"cycle",busy:false,asked:new Set()};
let COPIES=lsGet(NS+"-copies")||{};
const MPIP={W:"#f3ecd2",U:"#7fb2e5",B:"#3b3833",R:"#e8714f",G:"#6fae74",C:"#c9c6bf"};
const MST={have:["Owned","own"],proxy:["Proxy","proxy"],buy:["To buy","buy"],u:["Not marked","none"],none:["Not in your decks","none"]};
const mCard=n=>{const A=window.__AN;return A&&A.cards?A.cards[norm(front(n))]||null:null;};
function rampKind(c){if(!c)return null;const tl=c.tl||"",ot=c.ot||"";if(/\bLand\b/.test(tl.split(" // ")[0]))return null;
  if(/Creature/.test(tl)&&/\{T\}[^.\n]*: Add /.test(ot))return "Mana creature";
  if(/Artifact/.test(tl)&&!/Creature/.test(tl)&&/\{T\}[^.\n]*: Add /.test(ot))return "Mana rock";
  if(/search your library for [^.]*\b(lands?|Plains|Island|Swamp|Mountain|Forest)\b/i.test(ot)&&/(onto the battlefield|put (them|it|one|that card) onto)/i.test(ot)&&!/opponent/i.test(ot.slice(0,40)))return "Land search";
  return null;}
const isReducer=c=>c&&(/costs? \{?\d?\}? ?less to (cast|activate)|cost \{\d\} less|costs \{[1-9]\} less/i.test(c.ot||"")||/^Eye of Ugin$/.test(c.n||""));
function copiesOf(name,rec){const k=norm(name);if(COPIES[k]!=null)return COPIES[k];return rec&&rec.status==="have"?Math.max(1,rec.qty||1):0;}
function setCopies(name,n){COPIES[norm(name)]=Math.max(0,n);lsSet(NS+"-copies",COPIES);}
/* card text and prices for every card the screen shows: one Scryfall call per 75 missing cards */
async function manaEnsure(names){if(MANA.busy)return;const A=window.__AN;const need=[...new Set(names.map(front))].filter(n=>!MANA.asked.has(norm(n))&&(!(A&&A.cards[norm(n)])||!cardMeta(n)));
  if(!need.length)return;MANA.busy=true;need.forEach(n=>MANA.asked.add(norm(n)));
  try{for(let i=0;i<need.length;i+=75){const r=await fetch("https://api.scryfall.com/cards/collection",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identifiers:need.slice(i,i+75).map(n=>({name:n}))})});
      if(!r.ok)break;const j=await r.json();(j.data||[]).forEach(c=>{const rec=metaRec(c);META[norm(c.name)]=rec;META[norm(front(c.name))]=rec;if(A){const s=slimCard(c);A.cards[norm(c.name)]=s;A.cards[norm(front(c.name))]=s;}});}
    lsSet(NS+"-meta",META);try{lsSet(NS+"-cards",A.cards);}catch(e){}}catch(e){}
  MANA.busy=false;if(view==="mana")renderMana();}
/* every land or ramp card in the decks shown, with its status (best across decks) and where it is */
function manaRows(){const R=collRecords(),out=[];R.forEach(r=>{const decks=MANA.deck==="all"?r.decks:r.decks.filter(d=>d.id===MANA.deck);if(!decks.length)return;
  const m=cardMeta(r.name)||{},c=mCard(r.name),info=LAND_INFO.get(norm(r.name));const land=info||BASIC_RX.test(r.name)||m.land||(c&&/\bLand\b/.test((c.tl||"").split(" // ")[0]));
  const status=decks.reduce((s,d)=>PRI[d.status]>PRI[s]?d.status:s,"u");
  out.push({name:r.name,rec:r,decks,status,land:!!land,info,price:r.price,c,ramp:land?null:rampKind(c),red:!land&&isReducer(c),cmc:c?c.cmc:(m.cmc||0)});});return out;}
/* colour groups: most colours first, then in WUBRG order */
const CNAME5={W:"White",U:"Blue",B:"Black",R:"Red",G:"Green",C:"Colourless"};
const colKey=col=>{const s=[...new Set(String(col||"C").toUpperCase().split(""))].filter(x=>"WUBRGC".includes(x));const k="WUBRG".split("").filter(x=>s.includes(x)).join("");return k||"C";};
const colRank=k=>k==="C"?99:(6-k.length)*10+"WUBRG".indexOf(k[0])+("WUBRG".indexOf(k[1]||"W")+1)/10;
const colLabel=k=>k==="C"?"Colourless":k.length===5?"All colours":k.split("").map(x=>CNAME5[x]).join(" · ");
function byColour(items,colOf,tile){const G=new Map();items.forEach(it=>{const k=colKey(colOf(it));if(!G.has(k))G.set(k,[]);G.get(k).push(it);});
  return [...G.entries()].sort((a,b)=>colRank(a[0])-colRank(b[0])).map(([k,xs])=>'<div class="mcolg"><h5>'+pipsHTML(k==="C"?"C":k)+'<span>'+colLabel(k)+'</span><em>'+xs.length+'</em></h5><div class="mlist">'+xs.map(tile).join("")+'</div></div>').join("");}
function manaRow(r){const s=MST[r.status]||MST.u;return '<button type="button" class="mrow" data-mcard="'+esc(r.name)+'"><span class="mrn"><b>'+esc(r.name)+'</b><small>'+esc(r.info?r.info.cycle:(BASIC_RX.test(r.name)?"Basic":"Land"))+(r.decks.length>1?' · '+r.decks.length+' decks':'')+'</small></span><i class="mst '+s[1]+'">'+s[0]+'</i></button>';}
const pipsHTML=col=>'<span class="mpips">'+String(col||"").split("").map(ch=>'<i style="background:'+(MPIP[ch]||MPIP.C)+'"></i>').join("")+'</span>';
const colOfCard=r=>r.info?r.info.col:BASIC_RX.test(r.name)?({Plains:"W",Island:"U",Swamp:"B",Mountain:"R",Forest:"G",Wastes:"C"})[r.name.replace("Snow-Covered ","")]:r.c&&r.c.pm&&r.c.pm.length?r.c.pm.filter(x=>"WUBRGC".includes(x)).join(""):"C";
function renderMana(){const B=document.getElementById("manaBody");if(!B)return;const ids=Object.keys(DECKS.list);
  if(!ids.length){B.innerHTML='<p class="w-empty">Import a deck first: this screen reads the lands and ramp in your decks.</p>';return;}
  const rows=manaRows();manaEnsure(rows.map(r=>r.name).concat(MANA.tab==="map"?LAND_CYCLES.flatMap(x=>x[3].map(l=>l[0])):[]));
  const tabs='<div class="mtabs"><div class="mseg">'+[["mine","My mana base"],["opt","Optimise"],["map","Land map"]].map(([k,l])=>'<button type="button" data-mtab="'+k+'" aria-pressed="'+(MANA.tab===k)+'">'+l+'</button>').join("")+'</div>'+
    '<button type="button" class="ghostbtn" data-mexport>Export</button></div>';
  if(MANA.tab==="map"){B.innerHTML=tabs+renderLandMap(rows);return;}
  if(MANA.tab==="opt"){B.innerHTML=tabs+renderOpt();return;}
  const decks='<div class="mdecks">'+[["all","All decks"]].concat(ids.map(id=>[id,DECKS.list[id].name])).map(([k,l])=>'<button type="button" data-mdeck="'+esc(k)+'" aria-pressed="'+(MANA.deck===k)+'">'+esc(l)+'</button>').join("")+'</div>';
  const kinds='<div class="mseg">'+[["lands","Lands"],["ramp","Ramp"]].map(([k,l])=>'<button type="button" data-mkind="'+k+'" aria-pressed="'+(MANA.kind===k)+'">'+l+'</button>').join("")+'</div>';
  const list=MANA.kind==="lands"?rows.filter(r=>r.land):rows.filter(r=>r.ramp);
  const cnt=s=>list.filter(r=>r.status===s).length;
  const sums='<div class="msums">'+[["Owned","have"],["Proxy","proxy"],["To buy","buy"]].map(([l,s])=>'<div class="msum '+MST[s][1]+'"><span>'+l+'</span><b>'+cnt(s)+'</b></div>').join("")+'</div>';
  const tierOf=r=>MANA.kind==="lands"?(r.info?r.info.tier:BASIC_RX.test(r.name)?"Z":"U"):(r.cmc<=1?"S":r.cmc<=2?"A":r.cmc<=3?"B":"C");
  const T=(MANA.kind==="lands"?LAND_TIERS:RAMP_TIERS).map(([k,name,sub])=>{const cs=list.filter(r=>tierOf(r)===k).sort((a,b)=>a.name.localeCompare(b.name));if(!cs.length&&k==="U")return "";
    return '<section class="mtier"><header><span class="mbadge t'+k.replace("+","p")+'">'+(k==="Z"?"·":k==="U"?"?":k)+'</span><div><b>'+name+'</b><small>'+sub+'</small></div><em>'+(cs.length?cs.length+(cs.length===1?" card":" cards"):"")+'</em></header>'+
      (cs.length?(MANA.kind==="lands"?byColour(cs,colOfCard,r=>manaRow(r)):'<div class="mgrid">'+cs.map(r=>manaTile(r)).join("")+'</div>'):'<p class="mnone">None in '+(MANA.deck==="all"?"your decks":"this deck")+'.</p>')+'</section>';}).join("");
  let red="";if(MANA.kind==="ramp"){const rs=rows.filter(r=>r.red);
    red='<section class="mtier"><header><span class="mbadge tU">−</span><div><b>Cost reducers</b><small>Theme cards that make spells cheaper, deck by deck</small></div><em>'+(rs.length?rs.length+(rs.length===1?" card":" cards"):"")+'</em></header>'+
      (rs.length?'<div class="mgrid">'+rs.sort((a,b)=>a.name.localeCompare(b.name)).map(r=>manaTile(r,r.decks.map(d=>d.name).join(", "))).join("")+'</div>':'<p class="mnone">None found.</p>')+'</section>';}
  B.innerHTML=tabs+decks+kinds+sums+T+red+(MANA.busy?'<p class="note">Reading card data from Scryfall…</p>':'');}
function manaTile(r,sub){const s=MST[r.status]||MST.u,col=colOfCard(r);
  return '<button type="button" class="mtile" data-mcard="'+esc(r.name)+'">'+pipsHTML(col)+'<b>'+esc(r.name)+'</b><small>'+esc(sub||(r.info?r.info.cycle:r.ramp||(BASIC_RX.test(r.name)?"Basic":"Land")))+'</small>'+
    '<span class="mfoot"><i class="mst '+s[1]+'">'+s[0]+'</i>'+(r.decks.length>1?'<em>'+r.decks.length+' decks</em>':'')+'</span></button>';}
function renderLandMap(rows){const mine=new Map(rows.filter(r=>r.land).map(r=>[norm(r.name),r]));const all=LAND_CYCLES.flatMap(c=>c[3]);
  const stOf=n=>{const r=mine.get(norm(n));return r?r.status:"none";};
  const sums='<div class="msums four">'+[["In your decks, of "+all.length,all.filter(l=>mine.has(norm(l[0]))).length,"all"],["Owned",all.filter(l=>stOf(l[0])==="have").length,"own"],["Proxy",all.filter(l=>stOf(l[0])==="proxy").length,"proxy"],["To buy",all.filter(l=>stOf(l[0])==="buy").length,"buy"]].map(([l,n,c])=>'<div class="msum '+c+'"><span>'+l+'</span><b>'+n+'</b></div>').join("")+'</div>';
  const filt='<div class="mseg">'+[["all","All lands"],["missing","Not owned"]].map(([k,l])=>'<button type="button" data-monly="'+k+'" aria-pressed="'+(MANA.only===k)+'">'+l+'</button>').join("")+'</div>'+
    '<div class="mseg">'+[["cycle","By cycle"],["colour","By colours"]].map(([k,l])=>'<button type="button" data-mgroup="'+k+'" aria-pressed="'+(MANA.group===k)+'">'+l+'</button>').join("")+'</div>';
  const chip=(l,label)=>{const s=stOf(l[0]),dim=MANA.only==="missing"&&s==="have";return '<button type="button" data-mcard="'+esc(l[0])+'" class="mchip '+(MST[s]||MST.none)[1]+(dim?" dim":"")+'" aria-label="'+esc(l[0])+', '+(MST[s]||MST.none)[0]+'">'+pipsHTML(l[1])+'<span>'+esc(label)+'</span></button>';};
  const shortName=n=>n.replace(/^Temple of /,"").replace(/ (Triome|Guildgate|Pathway)$/,"").split(/[ ,]/)[0];
  if(MANA.group==="colour"){const T2=LAND_TIERS.filter(t=>"S+ S A B C D".split(" ").includes(t[0])).map(([k,name,sub])=>{const ls=LAND_CYCLES.filter(c=>c[0]===k).flatMap(c=>c[3].map(l=>[l[0],l[1],c[1]]));
      const G=new Map();ls.forEach(l=>{const g=colKey(l[1]);if(!G.has(g))G.set(g,[]);G.get(g).push(l);});
      return '<section class="mmap"><header><span class="mbadge t'+k.replace("+","p")+'">'+k+'</span><div><b>'+name+'</b><small>'+sub+'</small></div></header>'+
        '<article class="mcyc">'+[...G.entries()].sort((a,b)=>colRank(a[0])-colRank(b[0])).map(([g,xs])=>
          '<div class="mcrow"><span class="mcl">'+pipsHTML(g)+'<span>'+colLabel(g)+'</span></span><div class="mchips r">'+xs.map(l=>chip(l,shortName(l[0]))).join("")+'</div></div>').join("")+'</article></section>';}).join("");
    return sums+filt+T2+'<div class="mlegend"><span><i class="own"></i>Owned</span><span><i class="proxy"></i>Proxy</span><span><i class="buy"></i>In a deck, to buy</span><span><i class="none"></i>Not in your decks</span></div><p class="note">Tap a square for its cycle, price and decks. Tiers are a rule of thumb for multicolour Commander.</p>';}
  const T=LAND_TIERS.filter(t=>"S+ S A B C D".split(" ").includes(t[0])).map(([k,name,sub])=>'<section class="mmap"><header><span class="mbadge t'+k.replace("+","p")+'">'+k+'</span><div><b>'+name+'</b><small>'+sub+'</small></div></header>'+
    LAND_CYCLES.filter(c=>c[0]===k).map(([t,cn,fx,ls])=>{const own=ls.filter(l=>stOf(l[0])==="have").length,used=ls.filter(l=>mine.has(norm(l[0]))).length;
      const prices=ls.map(l=>(cardMeta(l[0])||{}).eur).filter(x=>x!=null);const pr=prices.length?'<span class="money">€'+Math.min(...prices).toFixed(0)+(prices.length>1?"–"+Math.max(...prices).toFixed(0):"")+'</span>':"";
      return '<article class="mcyc"><div class="mcychead"><b>'+cn+'</b><em>'+own+' owned · '+used+' in decks · '+ls.length+'</em></div><p>'+fx+(pr?' <span class="mpr">'+pr+'</span>':'')+'</p><div class="mchips">'+
        ls.slice().sort((a,b)=>colRank(colKey(a[1]))-colRank(colKey(b[1]))).map(l=>chip(l,shortName(l[0]))).join("")+'</div></article>';}).join("")+'</section>').join("");
  const legend='<div class="mlegend"><span><i class="own"></i>Owned</span><span><i class="proxy"></i>Proxy</span><span><i class="buy"></i>In a deck, to buy</span><span><i class="none"></i>Not in your decks</span></div>';
  return sums+filt+T+legend+'<p class="note">Tiers: how often the land enters untapped in multiplayer Commander, then what it costs you. A rule of thumb, not an official ranking. Prices: lowest to highest in the cycle, from Scryfall (Cardmarket trend).</p>';}
/* card panel: picture, price, copies you own, every deck that plays it, what to proxy */
function openManaCard(name){const M=document.getElementById("manaModal");const R=collRecords(),rec=R.find(r=>norm(r.name)===norm(name)),info=LAND_INFO.get(norm(name)),m=cardMeta(name)||{},c=mCard(name);
  const decks=rec?rec.decks:[],need=decks.filter(d=>d.status!=="u").reduce((t,d)=>t+(d.qty||1),0),own=copiesOf(name,rec);
  const short=Math.max(0,need-own);
  const verdict=!decks.length?"Not in any of your decks.":short===0?(own?"You own enough copies for every deck that plays it.":"Nothing to do."):own?"You own "+own+", your decks use "+need+": proxy "+short+".":"You don't own it: buy one, or proxy it in every deck ("+need+").";
  M.innerHTML='<div class="box mbox"><div class="mhead"><div><small>'+esc(info?info.cycle+" · tier "+info.tier:(c&&c.tl)||m.type||"")+'</small><b>'+esc(name)+'</b></div><button type="button" class="ghostbtn" data-mclose>Close</button></div>'+
    '<img class="mimg" alt="'+esc(name)+'" loading="lazy" src="'+esc(imgFor(front(name),rec&&rec.print))+'">'+
    (info?'<p class="mfx">'+esc(info.fx)+'</p>':'')+
    '<ul class="mrows"><li><span>Price</span><b class="money">'+(m.eur!=null?"€"+m.eur.toFixed(2):"no price")+'</b></li>'+
    '<li><span>Copies you own</span><span class="mqty"><button type="button" data-mcopy="-1" aria-label="One less">−</button><b>'+own+'</b><button type="button" data-mcopy="1" aria-label="One more">+</button></span></li>'+
    decks.map(d=>'<li><span>'+esc(d.name)+'</span><i class="mst '+(MST[d.status]||MST.u)[1]+'">'+(MST[d.status]||MST.u)[0]+'</i></li>').join("")+'</ul>'+
    '<p class="mverdict'+(short?" warn":"")+'">'+esc(verdict)+'</p>'+
    '<a class="ghostbtn mscry" target="_blank" rel="noopener" href="https://scryfall.com/search?q=%21%22'+encodeURIComponent(front(name))+'%22">Open on Scryfall</a></div>';
  M.dataset.card=name;M.classList.add("open");}
function manaExport(){const rows=manaRows(),L=[];const st=r=>(MST[r.status]||MST.u)[0],cp=r=>{const n=copiesOf(r.name,r.rec);return n?" · own "+n:"";},dk=r=>r.decks.length>1?" · "+r.decks.length+" decks":"";
  L.push("MANA BASE · "+(MANA.deck==="all"?"all decks":DECKS.list[MANA.deck].name),"");
  LAND_TIERS.forEach(([k,n])=>{const cs=rows.filter(r=>r.land&&(r.info?r.info.tier:BASIC_RX.test(r.name)?"Z":"U")===k);if(cs.length){L.push("// Lands "+(k==="Z"||k==="U"?"":k+" · ")+n);cs.forEach(r=>L.push("1 "+r.name+"  ["+st(r)+cp(r)+dk(r)+"]"));L.push("");}});
  RAMP_TIERS.forEach(([k,n])=>{const cs=rows.filter(r=>r.ramp&&(r.cmc<=1?"S":r.cmc<=2?"A":r.cmc<=3?"B":"C")===k);if(cs.length){L.push("// Ramp "+k+" · "+n);cs.forEach(r=>L.push("1 "+r.name+"  ["+r.ramp+" · "+st(r)+cp(r)+dk(r)+"]"));L.push("");}});
  const rs=rows.filter(r=>r.red);if(rs.length){L.push("// Cost reducers");rs.forEach(r=>L.push("1 "+r.name+"  ["+r.decks.map(d=>d.name).join(", ")+"]"));}
  return L.join("\n").trim();}
(function(){const M=document.getElementById("manaModal"),B=document.getElementById("manaBody");if(!M||!B)return;
  B.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.mtab){MANA.tab=b.dataset.mtab;renderMana();window.scrollTo(0,0);return;}
    if(b.dataset.mkind){MANA.kind=b.dataset.mkind;renderMana();return;}
    if(b.dataset.mdeck){MANA.deck=b.dataset.mdeck;renderMana();return;}
    if(b.dataset.monly){MANA.only=b.dataset.monly;renderMana();return;}
    if(b.dataset.mgroup){MANA.group=b.dataset.mgroup;renderMana();return;}
    if(b.dataset.mcard){openManaCard(b.dataset.mcard);return;}
    if(b.hasAttribute("data-mexport")){const t=manaExport();try{if(navigator.share&&matchMedia("(pointer:coarse)").matches){await navigator.share({title:"Mana base",text:t});return;}}catch(x){}
      try{await navigator.clipboard.writeText(t);b.textContent="Copied";setTimeout(()=>b.textContent="Export",1600);}catch(x){}}});
  M.addEventListener("click",e=>{if(e.target===M||e.target.closest("[data-mclose]")){M.classList.remove("open");return;}
    const c=e.target.closest("[data-mcopy]");if(c){const n=M.dataset.card,rec=collRecords().find(r=>norm(r.name)===norm(n));setCopies(n,copiesOf(n,rec)+(+c.dataset.mcopy));openManaCard(n);renderMana();}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&M.classList.contains("open"))M.classList.remove("open");});
  VIEWS.mana="vMana";})();
