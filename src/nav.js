/* ---------- navigation and deck page (build 48)
   Nav: Home · Decks · Scan · Collection · Play. Print House stays reachable from Home.
   Deck page: Cards · Improve · Analytics · Print. Suggestions and Combos live inside Improve; proxy sheet, tokens and
   exports live inline in Print. The deck switcher sits in the deck header. Filters fold behind one button. ---------- */
(function(){
  const $=id=>document.getElementById(id);
  /* bottom/top nav: Print House out, Play in */
  const pt=document.querySelector('.tabs [data-view="print"]');
  if(pt){const b=document.createElement("button");b.className="tab";b.type="button";b.id="navPlay";
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span>Play</span>';
    pt.replaceWith(b);b.addEventListener("click",()=>{if(typeof openLife==="function")openLife();});}
  const po=$("playOpen");if(po)po.classList.add("gone");
  /* deck switcher in the deck header */
  const sel=$("deckSel"),vt=document.querySelector("#vDeck .vtitle");
  if(sel&&vt){const w=document.createElement("label");w.className="dswitch";w.innerHTML='<span>Deck</span>';w.appendChild(sel);vt.insertBefore(w,vt.firstChild);}
  /* deck tools now live in the Print tab */
  ["openProxy","openTokens","openExport"].forEach(id=>{const e=$(id);if(e)e.classList.add("gone");});
  /* deck tabs */
  const dt=$("dtabs");
  if(dt)dt.innerHTML=[["cards","Cards"],["improve","Improve"],["stats","Analytics"],["print","Print"]].map(([k,l])=>'<button type="button" role="tab" data-t="'+k+'" aria-selected="false">'+l+'</button>').join("");
  const vd=$("vDeck"),stats=$("dtStats");if(!vd||!stats)return;
  /* Improve panel: the report, then suggestions and combos to browse */
  const imp=document.createElement("div");imp.dataset.dtab="improve";imp.id="dtImp";imp.hidden=true;
  imp.innerHTML='<div id="impBody"></div><details class="impmore" id="impSugD"><summary>Browse all suggestions</summary></details><details class="impmore" id="impComboD"><summary>Combos</summary></details>';
  stats.after(imp);
  const sug=$("dtSug"),cb=$("dtCombo");
  if(sug){sug.removeAttribute("data-dtab");sug.hidden=false;$("impSugD").appendChild(sug);}
  if(cb){cb.removeAttribute("data-dtab");cb.hidden=false;$("impComboD").appendChild(cb);}
  $("impSugD").addEventListener("toggle",e=>{if(e.target.open&&typeof openSug==="function")openSug();});
  $("impComboD").addEventListener("toggle",e=>{if(e.target.open&&typeof openCombos==="function")openCombos();});
  /* Print panel: the three tools inline */
  const pr=document.createElement("div");pr.dataset.dtab="print";pr.id="dtPrint";pr.hidden=true;
  pr.innerHTML='<p class="prsub">Proxies at real size with cut marks, the tokens this deck makes, and lists to share or buy from.</p>';
  imp.after(pr);
  [["proxyModal","Proxy sheet"],["tokenModal","Tokens"],["exportModal","Lists and exports"]].forEach(([id,t])=>{const m=$(id);if(!m)return;
    const s=document.createElement("section");s.className="prsec";s.id="pr-"+id;const h=document.createElement("h2");h.textContent=t;s.appendChild(h);
    m.classList.add("inline");s.appendChild(m);pr.appendChild(s);});
  /* filters fold behind one button */
  const f=document.querySelector("#vDeck .filters"),lb=document.querySelector('#vDeck .listbar .lbtools');
  if(f&&lb){const b=document.createElement("button");b.type="button";b.className="ghostbtn ftog";b.textContent="Filters";b.setAttribute("aria-expanded","false");
    b.addEventListener("click",()=>{const o=f.classList.toggle("fopen");b.setAttribute("aria-expanded",o);if(o)f.scrollIntoView({block:"nearest",behavior:"smooth"});});lb.insertBefore(b,lb.firstChild);
    const lbar=lb.closest(".listbar");if(lbar&&lbar.parentNode)lbar.parentNode.insertBefore(f,lbar.nextSibling);}
  /* home: "Print House" section reads as tools */
  const hs=[...document.querySelectorAll("#vHome .hsec h2")].find(h=>/Print House/.test(h.textContent));if(hs)hs.textContent="Tools";
})();
function setDTab(t){if(t==="sug"||t==="combo")t="improve";if(!["cards","improve","stats","print"].includes(t))t="cards";
  DTAB=t;document.getElementById("vDeck").dataset.tab=t;
  document.querySelectorAll("#vDeck [data-dtab]").forEach(el=>el.hidden=el.dataset.dtab!==t);
  document.querySelectorAll("#dtabs [data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
  if(t==="improve"&&typeof openImprove==="function")openImprove();
  if(t==="stats")openAnalytics();
  if(t==="print")openPrintTab();}
function renderLab(){renderLabHead();if(DTAB==="improve"){if(typeof renderImprove==="function")renderImprove();const d=document.getElementById("impSugD");if(d&&d.open&&LAB.edh)renderSug();}if(DTAB==="stats")renderAnalytics();}
function openPrintTab(){if(!CUR)return;["openProxy","openTokens","openExport"].forEach(id=>{const b=document.getElementById(id);if(b)b.click();});}
function runIntent(k){const S={proxy:"pr-proxyModal",tokens:"pr-tokenModal",export:"pr-exportModal"}[k];if(!S)return;
  setTimeout(()=>{setDTab("print");const e=document.getElementById(S);if(e)e.scrollIntoView({block:"start",behavior:"smooth"});},60);}
