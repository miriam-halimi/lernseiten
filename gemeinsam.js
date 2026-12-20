/* Gemeinsame Bausteine der Themenseiten. Jede Seite liefert nur ihre Inhalte an starte(). */
const $=s=>document.querySelector(s);
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[R(0,a.length-1)];
const rund=(x,s=2)=>{const f=10**s;return Math.round((x+(x<0?-1e-9:1e-9))*f)/f};
const n=(x,s=2)=>{const r=rund(x,s);return (r<0?'−':'')+Math.abs(r).toLocaleString('de-DE',{maximumFractionDigits:s})};   // Zahl, deutsch geschrieben
const eur=x=>{const r=rund(x);return (r<0?'−':'')+Math.abs(r).toLocaleString('de-DE',{minimumFractionDigits:Number.isInteger(r)?0:2})+' €'};
const ist=(x,s=2)=>Math.abs(rund(x,s)-x)<1e-7?'=':'≈';   // Gleichheitszeichen, oder ≈ wenn gerundet wurde
const weg=(...s)=>`<ol class="weg">${s.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const bruch=(a,b)=>`<span class="br"><i>${a}</i><i>${b}</i></span>`;
/* Dreisatz: abwechselnd Zeile [links,rechts] und Rechenschritt [links,rechts]. Letzte Zeile: e='l' oder 'r' ist das Ergebnis. */
const satz=(z,e)=>`<div class="satz">${z.map((r,i)=>i%2?`<span class="op">↓ ${r[0]}</span><span></span><span class="op">↓ ${r[1]}</span>`:`<span class="${i===z.length-1&&e==='l'?'erg':''}">${r[0]}</span><span>≙</span><span class="${i===z.length-1&&e==='r'?'erg':''}">${r[1]}</span>`).join('')}</div>`;
/* Gleichung: Zeilen [links, rechts, Rechenschritt], Zeichen in der Mitte wählbar */
const glg=(z,zei='=')=>`<div class="gl">${z.map((r,i)=>{const e=i===z.length-1?'erg':'';return `<span class="${e}">${r[0]}</span><span class="${e}">${r[3]||zei}</span><span class="${e}">${r[1]}</span>${r[2]?`<span class="op">${r[2]}</span>`:'<span></span>'}`}).join('')}</div>`;

/* Zum Durchklicken: s = Liste von HTML-Stücken. ersetzen=true zeigt immer nur das aktuelle (für Zeichnungen). */
function klick(el,titel,vorweg,s,ersetzen){
  let i=0;
  (function zeig(){
    const ende=i===s.length-1;
    el.innerHTML=`<h2>${titel}</h2>${vorweg?`<p class="soft">${vorweg}</p>`:''}<div aria-live="polite">${ersetzen?s[i]:s.slice(0,i+1).join('')}</div><p class="soft" style="text-align:center">Schritt ${i+1} von ${s.length}</p><p class="row">${i?'<button class="zu">← Zurück</button>':''}<button class="go">${ende?'Von vorn':'Nächster Schritt →'}</button></p>`;
    el.querySelector('.go').onclick=()=>{i=ende?0:i+1;zeig();el.querySelector('.go').focus({preventScroll:true})};
    const z=el.querySelector('.zu');if(z)z.onclick=()=>{i--;zeig();el.querySelector('.go').focus({preventScroll:true})};
  })();
}
/* Schieberegler: r = [[Name,min,max,Start,Schritt]], f(werte) liefert das HTML darunter */
function regler(el,titel,vorweg,r,f){
  el.innerHTML=`<h2>${titel}</h2>${vorweg?`<p class="soft">${vorweg}</p>`:''}${r.map(x=>`<label><span>${x[0]}: <b></b></span><input type="range" min="${x[1]}" max="${x[2]}" value="${x[3]}" step="${x[4]||1}" aria-label="${x[0]}"></label>`).join('')}<div class="bild" aria-live="polite"></div>`;
  const I=[...el.querySelectorAll('input')],B=[...el.querySelectorAll('label b')];
  const zeig=()=>{const w=I.map(i=>+i.value);B.forEach((b,i)=>b.textContent=n(w[i])+(r[i][5]||''));el.querySelector('.bild').innerHTML=f(...w)};
  I.forEach(i=>i.oninput=zeig);zeig();
}
/* Auswahlknöpfe: o = {Name: Funktion(Feld)} */
function wahl(el,o){
  const N=Object.keys(o);let j=N[0];
  (function zeig(){
    el.innerHTML=`<div class="stufen" style="flex-wrap:wrap">${N.map(x=>`<button class="${x===j?'go':''}" aria-pressed="${x===j}">${x}</button>`).join('')}</div><div></div>`;
    o[j](el.lastElementChild);
    el.querySelectorAll('.stufen button').forEach((b,i)=>b.onclick=()=>{j=N[i];zeig();el.querySelectorAll('.stufen button')[i].focus()});
  })();
}

let stufe='Leicht';
function uebung(el,themen,alt){   // alt = vorige Aufgabe, wenn man zurückgeht
  const S=Object.keys(themen[0].auf).filter(x=>themen.every(t=>t.auf[x]));
  if(!S.includes(stufe))stufe=S[0];
  if(alt)stufe=alt.stufe;
  const T=alt?alt.T:pick(themen),a=alt?alt.a:T.auf[stufe](),vor=alt?null:el.jetzt;
  el.jetzt={a,stufe,T};
  const nr=themen.indexOf(T)+1;   // gemischt stehen alle Themen in Seitenreihenfolge, die Nummer ist also die Adresse
  el.innerHTML=`<h2>${themen.length>1?'Gemischte Aufgabe':'Aufgabe'} zum Üben</h2><p class="soft">Erst auf Papier rechnen, dann die Lösung aufklappen. Zu zweit: Einer rechnet laut, der andere schaut nach.</p><div class="stufen">${S.map(x=>`<button data-s="${x}" class="${x===stufe?'go':''}" aria-pressed="${x===stufe}">${x}</button>`).join('')}</div><p>${a.f}</p>${a.q?`<div class="calc">${a.q}</div>`:''}<details class="loes"><summary>Lösung zeigen</summary><div class="calc">${a.o}</div>${a.w}</details>${themen.length>1?`<p class="row"><button class="erkl">Erklärung ansehen: ${nr}. ${T.name}</button></p>`:''}<p class="wechsel">${vor?'<button class="vor">← Vorige Aufgabe</button>':''}<button class="neu">Nächste Aufgabe →</button></p>`;
  const L=el.querySelector('.loes');L.ontoggle=()=>{L.querySelector('summary').textContent=L.open?'Lösung verstecken':'Lösung zeigen'};
  if(themen.length>1)el.querySelector('.erkl').onclick=()=>{location.hash='#'+nr};
  if(vor)el.querySelector('button.vor').onclick=()=>{uebung(el,themen,vor);el.querySelector('.loes summary').focus()};
  el.querySelector('button.neu').onclick=()=>{uebung(el,themen);el.querySelector('button.neu').focus()};
  el.querySelectorAll('.stufen button').forEach(b=>b.onclick=()=>{stufe=b.dataset.s;el.jetzt=null;uebung(el,themen);el.querySelector(`[data-s="${stufe}"]`).focus()});
}

function starte(S){
  window.SEITE=S;
  document.body.innerHTML='<nav aria-label="Themen"><div id="nav"></div></nav><main id="main"></main>';
  const geh=i=>{const h=i?'#'+i:'';if(location.hash===h||(!i&&!location.hash))seite();else location.hash=h};
  function seite(){
    const i=+location.hash.slice(1)||0,T=S.themen[i-1],M=$('#main');M.innerHTML='';
    $('#nav').innerHTML=['Start',...S.themen.map((_,j)=>j+1)].map((x,j)=>`<button aria-current="${j===(T?i:0)}" aria-label="${j?S.themen[j-1].name:'Start'}">${x}</button>`).join('');
    $('#nav').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>geh(j));
    const card=(f,cl='')=>{const d=document.createElement('section');d.className='card '+cl;M.append(d);typeof f==='string'?d.innerHTML=f:f(d)};
    if(!T){
      M.innerHTML=`<h1>${S.titel}</h1><p>${S.intro}</p><p class="soft">Tippe auf ein Thema. Am besten der Reihe nach, jedes baut auf dem davor auf.</p>`+S.themen.map((t,j)=>`<button class="over"><b>${j+1}. ${t.name}</b>${t.kurz}</button>`).join('');
      M.querySelectorAll('.over').forEach((b,j)=>b.onclick=()=>geh(j+1));
      card(d=>uebung(d,S.themen));
    }else{
      M.innerHTML=`<h1>${i}. ${T.name}</h1><p class="kurz">${T.kurz}</p>${T.bsp?`<div class="calc">${T.bsp}</div>`:''}`;
      card(`<h2>Damit du es verstehst</h2>${T.bild}`);
      card(`<h2>${T.video.length>1?'Videos':'Video'} von Lehrer Schmidt</h2>${T.video.map(f=>`<a class="vid" href="https://www.youtube.com/watch?v=${f[0]}" target="_blank" rel="noopener">▶ ${f[1]} (${f[2]} min)</a><p class="soft">${f[3]}</p>`).join('')}${T.ohne?`<p class="soft">${T.ohne}</p>`:''}`);
      card(`<h2>Merksatz</h2><div class="sag">„${T.sag}“</div><h2>Kurz nachgefragt</h2>${T.frag.map(f=>`<details><summary>${f[0]}</summary>${f[1]}</details>`).join('')}`);
      T.teile.forEach(f=>card(f));
      card(`<h2>Typische Fehler</h2><dl>${T.hakt.map(f=>`<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join('')}</dl>`,'falle');
      card(d=>uebung(d,[T]));
      if(i<S.themen.length){M.insertAdjacentHTML('beforeend',`<p class="row"><button class="weiter">Weiter: ${S.themen[i].name} →</button></p>`);M.querySelector('.weiter').onclick=()=>geh(i+1)}
    }
    M.insertAdjacentHTML('beforeend','<p class="fuss"><a class="zur" href="../">Alle Lernseiten</a><br>Privat gebaut mit KI-Hilfe, ohne Gewähr. Im Zweifel gilt, was in Heft und Buch steht. Die Seite speichert nichts. Die Videolinks führen zu YouTube.</p>');
    scrollTo(0,0);
  }
  addEventListener('hashchange',seite);seite();
}
