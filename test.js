// Online-Test BS1 – Auswertung je Matrixkoordinate, bestanden ab 80 %
function mischen(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function zahl(s){return parseFloat(String(s).replace(',','.').replace(/\s/g,''));}
function speichern(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function laden(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
function starteTest(cfg){
  const box=document.getElementById('fragen'); const fr=cfg.fragen;
  fr.forEach((q,i)=>{
    const d=document.createElement('div'); d.className='frage'; d.id='q'+i;
    let h=`<span class="koord">${q.koord}</span><b>${i+1}. ${q.frage}</b>`;
    if(q.typ==='zahl'){h+=`<div style="margin-top:6px"><input type="text" inputmode="decimal" id="e${i}"> ${q.einheit||''}</div>`;}
    else{const opts=mischen(q.optionen.map((t,k)=>({t,k})));
      opts.forEach(o=>{h+=`<label><input type="${q.typ==='multi'?'checkbox':'radio'}" name="e${i}" value="${o.k}"> ${o.t}</label>`;});
      if(q.typ==='multi')h+='<div style="font-size:.8rem;color:#777">Mehrere Antworten können richtig sein.</div>';}
    h+=`<div class="rm" id="r${i}"></div>`; d.innerHTML=h; box.appendChild(d);
  });
  document.getElementById('auswerten').onclick=()=>{
    let punkte=0; const jeK={};
    fr.forEach((q,i)=>{let ok=false;
      if(q.typ==='zahl'){const v=zahl(document.getElementById('e'+i).value);ok=!isNaN(v)&&Math.abs(v-q.richtig)<=(q.toleranz??0.02*Math.abs(q.richtig));}
      else{const ang=[...document.querySelectorAll(`input[name=e${i}]:checked`)].map(x=>+x.value).sort().join(',');
        const soll=[].concat(q.richtig).sort().join(','); ok=ang===soll;}
      if(ok)punkte++; (jeK[q.koord]=jeK[q.koord]||[0,0]); jeK[q.koord][1]++; if(ok)jeK[q.koord][0]++;
      const r=document.getElementById('r'+i); r.className='rm '+(ok?'richtig':'falsch');
      r.innerHTML=(ok?'<b>Richtig.</b> ':'<b>Noch nicht.</b> ')+q.erkl;});
    const proz=Math.round(100*punkte/fr.length); const best=laden(cfg.schluessel)||{proz:0};
    if(proz>best.proz)speichern(cfg.schluessel,{proz,datum:new Date().toLocaleDateString('de-DE')});
    let t=`<h2>${proz} % – ${proz>=80?'bestanden ✓':'noch nicht bestanden (ab 80 %)'}</h2><table><tr><th>Koordinate</th><th>richtig</th><th>Einschätzung</th></tr>`;
    Object.keys(jeK).sort().forEach(k=>{const [a,b]=jeK[k];const s=a===b?'● sicher':(a>0?'◐ teilweise':'○ noch nicht');t+=`<tr><td>${k}</td><td>${a} / ${b}</td><td>${s}</td></tr>`;});
    t+='</table><p>Übertrage die Einschätzung in deine Punktmatrix (091). '+(proz>=80?'Die nächste Station ist jetzt freigeschaltet.':'Wiederhole mit dem Infoblatt und versuche es erneut.')+'</p><a class="btn" href="index.html">Zur Servicemappe</a> <button onclick="location.reload()">Test wiederholen</button>';
    const e=document.getElementById('ergebnis'); e.innerHTML=t; e.style.display='block'; e.scrollIntoView({behavior:'smooth'});
  };
}
