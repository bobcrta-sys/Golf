/* Shared engine for the equipment tutorial pages. Each page sets window.TUT before loading this file. */
{
const D=window.TUT;
const $=s=>document.querySelector(s);
const st={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

/* Parts map */
const pick=k=>{document.querySelectorAll('.hs').forEach(h=>h.classList.toggle('on',h.dataset.k===k));const p=D.P[k];if(!p)return;
 $('#info').innerHTML=`<h3>${p.n}</h3>${p.pn.map(n=>`<span class="pn">${n}</span>`).join('')||'<span class="note" style="color:#666">No part number in the manual</span>'}<p><b>What it does:</b> ${p.d}</p><p><b>Signs of trouble:</b> ${p.w}</p><p><b>Fix:</b> ${p.f}</p>${p.pn[0]?`<button class="pri" data-add="${esc(p.pn[0])}">Add ${p.pn[0]} to order list</button>`:''}`};
if(D.DOTS){const box=document.querySelector('#dots');if(box)box.innerHTML=D.DOTS.map(d=>`<button class="hs dot ${d[4]?'l':''}" data-k="${d[0]}" style="left:${d[1]}%;top:${d[2]}%" aria-label="${d[3]}"><i></i><span>${d[3]}</span></button>`).join('')}
document.addEventListener('click',e=>{const h=e.target.closest('.hs');if(h)pick(h.dataset.k)});
document.addEventListener('keydown',e=>{const h=e.target.closest('g.hs');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(h.dataset.k)}});

/* Service guides */
const G=D.G;let gk=Object.keys(G)[0],ws=0;
const renderTabs=()=>{$('#tabs').innerHTML=Object.entries(G).map(([k,g])=>`<button data-g="${k}" aria-pressed="${k===gk}">${g.t}</button>`).join('')};
const wdraw=()=>{const g=G[gk],s=g.st[ws];
 $('#meta').innerHTML=`<span><b>Tools:</b> ${g.tools}</span><span><b>Steps:</b> ${g.st.length}</span>`;
 $('#wsvg').innerHTML=s.s;$('#wsn').textContent=`Step ${ws+1} of ${g.st.length}`;
 $('#wbar').innerHTML=g.st.map((_,i)=>`<i class="${i<=ws?'on':''}"></i>`).join('');
 $('#wst').textContent=s.t;$('#wsd').textContent=s.d;$('#wsw').innerHTML=s.w?`<div class="warn"><b>Watch out:</b> ${s.w}</div>`:'';
 $('#wprev').disabled=ws===0;$('#wnext').textContent=ws===g.st.length-1?'Start over':'Next step';$('#wsrc').textContent=g.src};
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gk=b.dataset.g;ws=0;renderTabs();wdraw()});
$('#wprev').addEventListener('click',()=>{if(ws>0){ws--;wdraw()}});
$('#wnext').addEventListener('click',()=>{ws=ws===G[gk].st.length-1?0:ws+1;wdraw()});
renderTabs();wdraw();

/* Troubleshooter */
const T=D.T;let cur=0,done=[];
const renderSyms=()=>{$('#syms').innerHTML=T.map((t,i)=>`<button data-s="${i}" aria-pressed="${i===cur}">${t.s}</button>`).join('')};
const renderSteps=()=>{const t=T[cur];const fx=done.indexOf('y');
 $('#steps').innerHTML=`<h3>${t.s}</h3>`+t.c.map((c,i)=>`<div class="step ${done[i]?'ok':''}"><div class="n">${i+1}</div><div><b>${c[0]}</b><div>${c[1]}</div><div class="a"><button data-r="${i}" data-v="y">That fixed it</button><button data-r="${i}" data-v="n">Checked, still a problem</button></div></div></div>`).join('')+
 (fx>-1?`<div class="res"><b>Fixed at step ${fx+1}.</b> Run it to confirm, then log what you did. If you used a part, add it to the order list.</div>`:(done.filter(Boolean).length===t.c.length?`<div class="res"><b>Every check done and still not fixed.</b> Tag the machine out of service and call Range Servant at <b>800-878-8050</b>. Tell them which checks you've done.</div>`:''))};
$('#syms').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=+b.dataset.s;done=[];renderSyms();renderSteps()});
$('#steps').addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(!b)return;done[+b.dataset.r]=b.dataset.v;renderSteps()});
renderSyms();renderSteps();

/* Care */
const ck=st.get(D.key+'-care',{});
const renderCare=()=>{$('#cols').innerHTML=D.M.map(m=>`<div class="card"><h3>${m.t}<small>${m.i.filter((_,j)=>ck[m.k+j]).length}/${m.i.length}</small></h3>${m.i.map((x,j)=>`<label class="chk"><input type="checkbox" data-c="${m.k+j}" ${ck[m.k+j]?'checked':''}><span>${x}</span></label>`).join('')}<button class="reset" data-z="${m.k}">Reset</button></div>`).join('')};
$('#cols').addEventListener('change',e=>{const c=e.target.dataset.c;if(!c)return;ck[c]=e.target.checked;st.set(D.key+'-care',ck);renderCare()});
$('#cols').addEventListener('click',e=>{const z=e.target.dataset.z;if(!z)return;Object.keys(ck).forEach(k=>{if(k.startsWith(z))delete ck[k]});st.set(D.key+'-care',ck);renderCare()});
renderCare();

/* Parts & order */
const LIST=D.LIST,keyOf=r=>r[0]==='Ask'?r[1]:r[0];
const ord=st.get(D.key+'-order',{});
const label=k=>{const r=LIST.find(r=>keyOf(r)===k);return r?(r[0]==='Ask'?`${r[1]} (no part no.)`:`${r[0]} – ${r[1]}`):k};
const renderParts=()=>{const q=$('#q').value.trim().toLowerCase();
 $('#pt').innerHTML=LIST.filter(r=>!q||(r[0]+' '+r[1]).toLowerCase().includes(q)).map(r=>{const k=keyOf(r);return `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td><button class="add ${ord[k]?'in':''}" data-add="${esc(k)}">${ord[k]?'Added':'Add'}</button></td></tr>`}).join('')||`<tr><td colspan="4" class="mut">No parts match.</td></tr>`};
const renderOrder=()=>{const ks=Object.keys(ord),has=ks.length>0;
 $('#ol').innerHTML=has?`<table><thead><tr><th>Part</th><th>Qty</th><th></th></tr></thead><tbody>${ks.map(k=>`<tr><td>${esc(label(k))}</td><td><input class="qty" type="number" min="1" value="${ord[k]}" data-q="${esc(k)}" aria-label="Quantity"></td><td><button class="add" data-rm="${esc(k)}">Remove</button></td></tr>`).join('')}</tbody></table>`:'Nothing added yet.';
 $('#otxt').textContent=`Parts request – Rutgers University Golf Course\n777 Hoes Lane, Piscataway, NJ\nMachine: ${D.machine}\n\n`+ks.map(k=>`${ord[k]} x ${label(k)}`).join('\n');
 ['#otxt','#copy','#clr'].forEach(s=>$(s).hidden=!has)};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){const k=a.dataset.add;ord[k]=ord[k]||1;st.set(D.key+'-order',ord);renderParts();renderOrder();$('#cmsg').textContent=`${label(k)} added to order list.`;return}
 const r=e.target.closest('[data-rm]');if(r){delete ord[r.dataset.rm];st.set(D.key+'-order',ord);renderParts();renderOrder()}});
$('#ol').addEventListener('change',e=>{const k=e.target.dataset.q;if(!k)return;ord[k]=Math.max(1,+e.target.value||1);st.set(D.key+'-order',ord);renderOrder()});
$('#q').addEventListener('input',renderParts);
$('#clr').addEventListener('click',()=>{Object.keys(ord).forEach(k=>delete ord[k]);st.set(D.key+'-order',ord);renderParts();renderOrder();$('#cmsg').textContent=''});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#otxt').textContent);$('#cmsg').textContent='Copied. Paste it into an email to Range Servant.'}catch(err){$('#cmsg').textContent='Copy was blocked. Select the text above and copy it by hand.'}});
renderParts();renderOrder();

/* Quiz */
const Q=D.Q,ans=[];
const renderQuiz=()=>{$('#qz').innerHTML=Q.map((q,i)=>`<div class="qq"><b>${i+1}. ${q[0]}</b><div class="opts">${q[1].map((o,j)=>{let c='';if(ans[i]!==undefined){if(j===q[2])c='y';else if(j===ans[i])c='x'}return `<button data-qi="${i}" data-o="${j}" class="${c}" ${ans[i]!==undefined?'disabled':''}>${o}</button>`}).join('')}</div>${ans[i]!==undefined?`<div class="why">${ans[i]===q[2]?'Correct. ':'Not quite. '}${q[3]}</div>`:''}</div>`).join('');
 const n=ans.filter(v=>v!==undefined).length;$('#score').textContent=n===Q.length?`Score: ${Q.filter((q,i)=>ans[i]===q[2]).length} of ${Q.length}`:''};
$('#qz').addEventListener('click',e=>{const b=e.target.closest('button[data-qi]');if(!b)return;ans[+b.dataset.qi]=+b.dataset.o;renderQuiz()});
renderQuiz();

if(D.extra)D.extra($,st);
}
