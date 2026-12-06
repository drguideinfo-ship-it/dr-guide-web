/* Marketing materials for agents, dealers and the CEO (update 10): the Materials tab.
   Year → state (Kerala, Karnataka, Tamil Nadu first) → city → category → college tiles (logo above the name) → Google Drive links.
   A college can also be found by typing its name, or by choosing a course (only the colleges that offer it are listed).
   The Admin sees the same screens with "See what agents see".
   Needs SQL file 19. Uses the helpers of admin12.js. */
(function(){const s=document.createElement('style');s.textContent='.mf-st{padding:16px 14px;margin-bottom:8px}.mf-st b{font-size:18px}.mf-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mf-grid .mf-st{margin:0}'+
 '.mf-t{background:#fff;border-radius:12px;padding:10px 8px;box-shadow:0 1px 3px #0002;text-align:center;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0}'+
 '.mf-lg{width:72px;height:72px;border-radius:12px;background:#fff;border:1px solid #E9E4F1;display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:700;font-size:22px;color:var(--n)}.mf-lg img{width:100%;height:100%;object-fit:contain}'+
 '.mf-t b{font-size:13px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.mf-t small{font-size:11px;color:var(--m)}'+
 '.mf-ch{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.mf-ch button{padding:6px 11px;font-size:13px}.mf-ch button.on{background:var(--y);color:var(--n);font-weight:700}'+
 '.mf-hd{display:flex;gap:12px;align-items:center}.mf-hd>div:last-child{min-width:0}.mf-hd .mf-lg{width:84px;height:84px;flex:0 0 84px;font-size:26px}'+
 '.mf-yr{width:100%;text-align:left;padding:16px 14px;margin-bottom:8px}.mf-yr b{display:block;font-size:17px}.mf-yr small{display:block;font-size:12px;opacity:.85;margin-top:2px}';document.head.appendChild(s)})();

let MF={cs:[],it:[],yr:'',state:'',city:'*',stream:'',course:'',q:'',q2:'',cid:'',cb:'mfHome()',pv:false,pvBack:'',sl:[],cl:[],ss:[],co:null,lg:null,cx:[],cq:'',cs2:'',cst:'',cq3:''};
const LOGOT={};                                         /* logo id -> the stamp (updated_at) of the picture we hold */
function mfReset(){}                                   /* data is read again every time the Materials tab is opened */
const mfPage=(body,back)=>page(body,MF.pv?null:tabsFor(),'mat',back||'');
const mfYears=()=>{const y=[...new Set(MF.it.map(i=>i.academic_year))].sort().reverse();return y.length?y:[mkDefYear()]};
/* the year that opens first: the one with the most colleges that have materials (the newest if equal) */
const mfDef=()=>{const ys=mfYears(),n=y=>new Set(MF.it.filter(x=>x.academic_year==y).map(x=>x.college_id)).size;return ys.reduce((b,y)=>n(y)>n(b)?y:b,ys[0])};
const mfKey=c=>(c.location||'').replace(/\s+/g,' ').trim().toLowerCase();
const mfClear=()=>{MF.yr='';MF.state='';MF.city='*';MF.stream='';MF.course='';MF.q='';MF.q2='';MF.cid='';MF.cb='mfHome()';MF.cq='';MF.cs2='';MF.cst='';MF.cq3=''};

async function mfLoad(){
 const [cs,it,lg]=await Promise.all([
  qAll(()=>sb.from('colleges').select('id,name,location,state,streams').eq('status','active').order('name').order('id')),
  qAll(()=>sb.from('marketing_items').select('id,college_id,academic_year,category,title,url').eq('status','active').order('created_at').order('id')),
  qAll(()=>sb.from('college_logos').select('college_id,updated_at').order('college_id')).catch(e=>{if(mkMiss(e))throw e;console.warn('Logo list could not be read',e);return null})]);
 MF.cs=cs.map(c=>Object.assign(c,{streams:c.streams||[]}));MF.it=it;MF.co=null;
 /* which colleges have a logo, and is the picture we remember still the current one? (a logo added, changed or removed elsewhere shows up the next time Materials is opened) */
 MF.lg=lg?new Map(lg.map(x=>[x.college_id,String(x.updated_at||'')])):null;
 Object.keys(LOGOC).forEach(id=>{if(!MF.lg||!MF.lg.has(id)||LOGOT[id]!==MF.lg.get(id)){delete LOGOC[id];delete LOGOT[id]}})}
async function mfBoot(){try{await mfLoad();return true}catch(e){if(mkMiss(e)){mfPage(need(19),MF.pv?MF.pvBack:'');return false}throw e}}
function mfTab(){MF.pv=false;MF.pvBack='';mfClear();return run(async()=>{if(await mfBoot())mfHome()})}
function mfPreview(){MF.pv=true;MF.pvBack='mkList()';mfClear();return run(async()=>{if(await mfBoot())mfHome()})}
NT.agent.mat=NT.dealer.mat=NT.ceo.mat=mfTab;

/* ---------------- logos: fetched only for the colleges on the screen ---------------- */
function mfPaint(){document.querySelectorAll('[data-lg]').forEach(el=>{const d=LOGOC[el.dataset.lg];if(d&&!el.querySelector('img')){const im=new Image();im.alt='';im.onload=()=>{if(!el.querySelector('img'))el.replaceChildren(im)};im.src=d}})}
/* returns the ids whose picture could not be loaded (they are tried again next time, never remembered as "no logo") */
async function mfLogos(ids){const want=[...new Set(ids)].filter(i=>!MF.lg||MF.lg.has(i)),miss=want.filter(i=>LOGOC[i]===undefined),bad=[];mfPaint();
 for(let k=0;k<miss.length;k+=20){const part=miss.slice(k,k+20);
  try{const r=await q(sb.from('college_logos').select('college_id,data,updated_at').in('college_id',part));
   r.forEach(x=>{LOGOC[x.college_id]=x.data;LOGOT[x.college_id]=MF.lg?MF.lg.get(x.college_id):String(x.updated_at||'')});
   part.forEach(i=>{if(LOGOC[i]===undefined){if(MF.lg)bad.push(i);else LOGOC[i]=''}})}
  catch(e){console.warn('Logo pictures could not be loaded',e);part.forEach(i=>bad.push(i))}
  mfPaint()}
 return bad}
const mfCnt=(cid,y)=>MF.it.filter(x=>x.college_id==cid&&x.academic_year==y).length;
const mfTile=(c,sub,y)=>{const n=mfCnt(c.id,y);
 return `<div class="mf-t" onclick="mfCollege('${c.id}')"><div class="mf-lg" data-lg="${c.id}">${esc(mkInit(c.name))}</div><b>${esc(c.name)}</b><small>${esc(sub||'')}</small><small>${n?n+' link'+mkS(n):'Materials soon'}</small></div>`};

/* ---------------- 1. the year (and a search by name) ---------------- */
function mfHome(){MF.cb='mfHome()';const ys=mfYears(),dy=mfDef();
 mfPage(`<h3>Marketing materials</h3>
  <div class="c"><small style="font-size:13px">Fee structures, brochures and videos of our colleges. Choose the year, then the state and the city. Open a college to get its Google Drive links.</small></div>
  ${ys.map((y,i)=>{const n=new Set(MF.it.filter(x=>x.academic_year==y).map(x=>x.college_id)).size;
   return `<button class="${y==dy?'a':'s'} mf-yr" onclick="mfYear('${y}')"><b>${y} marketing materials</b><small>${n} college${mkS(n)} with materials</small></button>`}).join('')}
  <button class="s mf-yr" onclick="mfByCourse()"><b>Find colleges by course</b><small>Choose a course, for example Nursing or MBA, and see only the colleges that offer it</small></button>
  <label style="margin-top:12px">Or search a college by name</label><input id="mf_q" placeholder="Type the college name" value="${esc(MF.q)}" oninput="mfSearch(this.value)" autocomplete="off">
  <div id="mf_sr"></div>`,MF.pv?MF.pvBack:'');
 if(MF.q)mfSearch(MF.q)}
function mfSearch(t){MF.q=t;const w=mkNorm(t).split(' ').filter(Boolean),box=$('#mf_sr');if(!box)return;
 if(w.join('').length<2){box.innerHTML='';return}
 const L=MF.cs.filter(c=>{const h=mkNorm(c.name+' '+(c.location||''));return w.every(x=>h.includes(x))}),y=MF.yr||mfDef();
 box.innerHTML=L.length?`<small style="display:block;margin:6px 2px 8px">${L.length} college${mkS(L.length)}${L.length>40?' · showing the first 40, type more letters':''}</small><div class="mf-grid">${L.slice(0,40).map(c=>mfTile(c,[c.location,c.state].filter(Boolean).join(', '),y)).join('')}</div>`:'<div class="c">No college found. Check the spelling or try a shorter word.</div>';
 mfLogos(L.slice(0,40).map(c=>c.id))}
function mfYear(y){MF.yr=y;MF.state='';MF.city='*';MF.stream='';MF.course='';MF.q2='';mfStates()}

/* ---------------- 2. the state ---------------- */
function mfStates(){const cnt={};MF.cs.forEach(c=>{if(c.state)cnt[c.state]=(cnt[c.state]||0)+1});
 MF.sl=MKFAV.concat(Object.keys(cnt).filter(s=>!MKFAV.includes(s)).sort());
 mfPage(`<h3>${esc(MF.yr)} · Choose a state</h3>
  ${MF.sl.map((s,i)=>`<div class="c row mf-st" onclick="mfState(${i})"><b>${esc(s)}</b><small>${cnt[s]||0} college${mkS(cnt[s]||0)}</small></div>`).join('')}
  <small style="display:block;margin:8px 2px">Cannot find a college? Go back and search it by name.</small>`,'mfHome()')}
function mfState(i){MF.state=MF.sl[i];MF.city='*';MF.stream='';MF.course='';MF.q2='';mfCities()}

/* ---------------- 3. the city ---------------- */
function mfCities(){const L=MF.cs.filter(c=>c.state==MF.state),g=new Map();
 L.forEach(c=>{const l=(c.location||'').replace(/\s+/g,' ').trim(),k=l.toLowerCase(),o=g.get(k)||g.set(k,{k,names:new Map(),n:0}).get(k);o.n++;o.names.set(l,(o.names.get(l)||0)+1)});
 MF.cl=[...g.values()].map(o=>({k:o.k,label:o.k?[...o.names.entries()].sort((a,b)=>b[1]-a[1])[0][0]:'Place not set',n:o.n})).sort((a,b)=>(a.k==''?1:0)-(b.k==''?1:0)||b.n-a.n||a.label.localeCompare(b.label));
 mfPage(`<h3>${esc(MF.state)} · Choose a city</h3>
  ${L.length?`<div class="c row mf-st" onclick="mfCity(-1)"><b>All cities</b><small>${L.length} college${mkS(L.length)}</small></div>
   <div class="mf-grid">${MF.cl.map((c,i)=>`<div class="c row mf-st" onclick="mfCity(${i})"><b>${esc(c.label)}</b><small>${c.n} college${mkS(c.n)}</small></div>`).join('')}</div>`
   :`<div class="c">No college has been added for ${esc(MF.state)} yet.</div>`}`,'mfStates()')}
function mfCity(i){MF.city=i<0?'*':MF.cl[i].k;MF.stream='';MF.course='';MF.q2='';mfColleges()}

/* ---------------- 4. the colleges of a city, filtered by category ---------------- */
function mfScope(){return MF.cs.filter(c=>c.state==MF.state&&(MF.city=='*'||mfKey(c)==MF.city))}
function mfColleges(){MF.cb='mfColleges()';const L=mfScope(),cnt={};L.forEach(c=>c.streams.forEach(s=>{cnt[s]=(cnt[s]||0)+1}));
 MF.ss=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b));if(MF.stream&&!cnt[MF.stream])MF.stream='';
 const lab=MF.city=='*'?'All cities':((MF.cl.find(c=>c.k==MF.city)||{}).label||'Place not set');
 mfPage(`<h3>${esc(lab)}, ${esc(MF.state)}</h3>
  <label>Course</label><select id="mf_co" onchange="mfCourse(this.value)" disabled><option>Loading courses…</option></select>
  ${MF.ss.length?`<label>Category</label><div class="mf-ch"><button class="${MF.stream?'s':'on'}" onclick="mfStream(-1)">All (${L.length})</button>${MF.ss.map((s,i)=>`<button class="${MF.stream==s?'on':'s'}" onclick="mfStream(${i})">${esc(s)} (${cnt[s]})</button>`).join('')}</div>`:''}
  <input id="mf_q2" placeholder="Search in this list" value="${esc(MF.q2)}" oninput="MF.q2=this.value;mfTiles()" autocomplete="off">
  <div id="mf_ls"></div>`,'mfCities()');mfTiles();mfCoFill()}
function mfStream(i){MF.stream=i<0?'':MF.ss[i];mfColleges()}
function mfCourse(k){MF.course=k;mfTiles()}
/* the Course box lists only the courses that the colleges of this place (and category) really offer, with the number of colleges */
async function mfCoFill(){const sel=$('#mf_co');if(!sel)return;
 let co;try{co=await mfCoLoad()}catch(e){console.warn('Courses could not be read',e);const b=$('#mf_co');if(b){b.innerHTML='<option>Courses are not available now</option>';b.disabled=true}return}
 const box=$('#mf_co');if(!box)return;
 const cnt=new Map();mfScope().filter(c=>!MF.stream||c.streams.includes(MF.stream)).forEach(c=>(co.byC.get(c.id)||new Map()).forEach((v,k)=>cnt.set(k,(cnt.get(k)||0)+1)));
 const ks=[...cnt.keys()].sort((a,b)=>co.keys.get(a).label.localeCompare(co.keys.get(b).label));
 if(MF.course&&!cnt.has(MF.course)){MF.course='';mfTiles()}
 box.innerHTML=`<option value="">All courses (${ks.length})</option>`+ks.map(k=>`<option value="${esc(k)}"${k==MF.course?' selected':''}>${esc(co.keys.get(k).label)} (${cnt.get(k)})</option>`).join('');
 box.disabled=!ks.length}
function mfTiles(){const w=mkNorm(MF.q2).split(' ').filter(Boolean),box=$('#mf_ls');if(!box)return;
 const co=MF.course&&MF.co;
 let L=mfScope().filter(c=>!MF.stream||c.streams.includes(MF.stream));if(co)L=L.filter(c=>(co.byC.get(c.id)||new Map()).has(MF.course));if(w.length)L=L.filter(c=>{const h=mkNorm(c.name);return w.every(x=>h.includes(x))});
 const sub=c=>co?mfCoSub(c.id,MF.course):(MF.city=='*'?c.location:'');
 box.innerHTML=L.length?`<small style="display:block;margin:2px 2px 8px">${L.length} college${mkS(L.length)}${co?' offer '+esc(co.keys.get(MF.course).label):''}${L.length>120?' · showing the first 120, use the search box':''}</small><div class="mf-grid">${L.slice(0,120).map(c=>mfTile(c,sub(c),MF.yr)).join('')}</div>`
  :`<div class="c">${MF.course?'No college here offers this course. Try “All courses”.':'No college here for this category. Try “All”.'}</div>`;
 mfLogos(L.slice(0,120).map(c=>c.id))}

/* ---------------- courses: read once, then used by the Course box and by "Find colleges by course" ---------------- */
/* B.Sc Nursing, BSc Nursing and B.Sc. Nursing (4 years) are one course */
const mfCoKey=n=>String(n||'').toLowerCase().replace(/\(\s*\d+\s*(?:years?|yrs?)\s*\)/g,' ').replace(/[.,]/g,'').replace(/[^a-z0-9&+]+/g,' ').replace(/\s+/g,' ').trim();
async function mfCoLoad(){if(MF.co)return MF.co;
 const rows=await qAll(()=>sb.from('courses').select('college_id,name,duration_years').eq('status','active').order('college_id').order('name')),on=new Set(MF.cs.map(c=>c.id)),byC=new Map(),keys=new Map();
 rows.forEach(r=>{const k=mfCoKey(r.name);if(!k||!on.has(r.college_id))return;
  let L=byC.get(r.college_id);if(!L)byC.set(r.college_id,L=new Map());if(!L.has(k))L.set(k,{name:r.name,years:r.duration_years});
  let o=keys.get(k);if(!o)keys.set(k,o={names:new Map(),cs:new Set()});o.names.set(r.name,(o.names.get(r.name)||0)+1);o.cs.add(r.college_id)});
 keys.forEach(o=>{o.label=[...o.names.entries()].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length)[0][0]});
 return MF.co={byC,keys}}
const mfCoSub=(cid,k)=>{const c=MF.co&&MF.co.byC.get(cid),v=c&&c.get(k);return v?(v.years?v.years+(v.years==1?' year':' years'):''):''};

/* ---------------- find colleges by course (all states) ---------------- */
function mfByCourse(){MF.cb='mfByCourse()';if(!MF.yr)MF.yr=mfDef();
 return run(async()=>{let co;try{co=await mfCoLoad()}catch(e){console.warn('Courses could not be read',e);mfPage('<div class="c">The courses could not be loaded. Please check the internet and try again.</div><button class="a" onclick="mfByCourse()">Try again</button>','mfHome()');return}
  mfPage(`<h3>Find colleges by course</h3>
   <div class="c"><small style="font-size:13px">Type a course and choose it. You will see only the colleges that offer that course, in every state.</small></div>
   <input id="mf_cq" placeholder="Type a course, for example nursing, MBA or B.Tech" value="${esc(MF.cq)}" oninput="MF.cq=this.value;mfCoList()" autocomplete="off">
   <div id="mf_cl"></div>`,'mfHome()');mfCoList()})}
function mfCoList(){const box=$('#mf_cl'),co=MF.co;if(!box||!co)return;
 const w=mkNorm(MF.cq).split(' ').filter(Boolean);
 let L=[...co.keys.entries()].map(([k,o])=>({k,label:o.label,n:o.cs.size})).filter(x=>!w.length||w.every(t=>mkNorm(x.label+' '+x.k).includes(t)));
 L.sort((a,b)=>b.n-a.n||a.label.localeCompare(b.label));MF.cx=L.slice(0,60).map(x=>x.k);
 box.innerHTML=L.length?`<small style="display:block;margin:6px 2px 8px">${L.length} course${mkS(L.length)}${L.length>60?' · showing the first 60, type more letters':''}</small>`+MF.cx.map((k,i)=>`<div class="c row mf-st" onclick="mfCoPick(${i})"><b>${esc(co.keys.get(k).label)}</b><small>${co.keys.get(k).cs.size} college${mkS(co.keys.get(k).cs.size)}</small></div>`).join('')
  :(co.keys.size?'<div class="c">No course found. Check the spelling or try a shorter word.</div>':'<div class="c">No courses have been added yet.</div>')}
function mfCoPick(i){MF.cs2=MF.cx[i];MF.cst='';MF.cq3='';mfCoColleges()}
function mfCoColleges(){const co=MF.co;if(!co||!co.keys.get(MF.cs2)){mfByCourse();return}
 MF.cb='mfCoColleges()';const o=co.keys.get(MF.cs2),L=MF.cs.filter(c=>o.cs.has(c.id)),cnt={};L.forEach(c=>{const s=c.state||'State not set';cnt[s]=(cnt[s]||0)+1});
 const ss=MKFAV.filter(s=>cnt[s]).concat(Object.keys(cnt).filter(s=>!MKFAV.includes(s)).sort());MF.ss=ss;if(MF.cst&&!cnt[MF.cst])MF.cst='';
 mfPage(`<h3>${esc(o.label)}</h3><small style="display:block;margin:0 2px 8px">${L.length} college${mkS(L.length)} offer this course</small>
  ${ss.length>1?`<label>State</label><div class="mf-ch"><button class="${MF.cst?'s':'on'}" onclick="mfCoState(-1)">All states (${L.length})</button>${ss.map((s,i)=>`<button class="${MF.cst==s?'on':'s'}" onclick="mfCoState(${i})">${esc(s)} (${cnt[s]})</button>`).join('')}</div>`:''}
  <input id="mf_q3" placeholder="Search in this list" value="${esc(MF.cq3)}" oninput="MF.cq3=this.value;mfCoTiles()" autocomplete="off">
  <div id="mf_cr"></div>`,'mfByCourse()');mfCoTiles()}
function mfCoState(i){MF.cst=i<0?'':MF.ss[i];mfCoColleges()}
function mfCoTiles(){const box=$('#mf_cr'),co=MF.co;if(!box||!co)return;const o=co.keys.get(MF.cs2);if(!o)return;
 const w=mkNorm(MF.cq3).split(' ').filter(Boolean);
 let L=MF.cs.filter(c=>o.cs.has(c.id)&&(!MF.cst||(c.state||'State not set')==MF.cst));if(w.length)L=L.filter(c=>{const h=mkNorm(c.name+' '+(c.location||''));return w.every(x=>h.includes(x))});
 box.innerHTML=L.length?`<small style="display:block;margin:2px 2px 8px">${L.length} college${mkS(L.length)}${L.length>120?' · showing the first 120, use the search box':''}</small><div class="mf-grid">${L.slice(0,120).map(c=>mfTile(c,[c.location,c.state].filter(Boolean).join(', '),MF.yr)).join('')}</div>`:'<div class="c">No college found.</div>';
 mfLogos(L.slice(0,120).map(c=>c.id))}

/* ---------------- 5. one college: its links ---------------- */
const mfLinkBtn=u=>{const h=mkHost(u);return /(^|\.)(drive|docs)\.google\.com$/.test(h)?'Open in Google Drive':/(^|\.)(youtube\.com|youtu\.be)$/.test(h)?'Watch video':'Open link'};
const mfLinkCard=i=>`<div class="c"><b>${esc(i.title)}</b><small>${esc(mkCatName(i.category))}</small>
 <div class="g" style="margin-top:8px"><button class="a" onclick="mfOpen('${i.id}')">${mfLinkBtn(i.url)}</button><button class="s" onclick="mfCopy('${i.id}')">Copy link</button></div>
 ${navigator.share?`<button class="s" style="width:100%;margin-top:8px" onclick="mfShare('${i.id}')">Share</button>`:''}</div>`;
function mfCollege(id){MF.cid=id;const c=MF.cs.find(x=>x.id==id);if(!c){mfHome();return}
 if(!MF.yr)MF.yr=mfDef();
 const yrs=[...new Set(MF.it.filter(x=>x.college_id==id).map(x=>x.academic_year))].sort().reverse(),mine=MF.it.filter(x=>x.college_id==id&&x.academic_year==MF.yr);
 mfPage(`<div class="c"><div class="mf-hd"><div class="mf-lg" data-lg="${id}">${esc(mkInit(c.name))}</div><div><h3 style="margin:0">${esc(c.name)}</h3><small style="font-size:13px">${esc([c.location,c.state].filter(Boolean).join(', '))}</small>${c.streams.length?`<div style="margin-top:4px">${c.streams.map(s=>`<span class="chip">${esc(s)}</span> `).join('')}</div>`:''}</div></div></div>
  <div id="mf_cc"></div>
  ${yrs.length>1||(yrs.length==1&&yrs[0]!=MF.yr)?`<label>Academic year</label><div class="mf-ch">${[...new Set(yrs.concat(MF.yr))].sort().reverse().map(y=>`<button class="${y==MF.yr?'on':'s'}" onclick="mfCollegeYear('${y}')">${y}</button>`).join('')}</div>`:''}
  ${MKCAT.map(k=>{const r=mine.filter(i=>i.category==k[0]);return r.length?`<h3>${k[1]}</h3>${r.map(mfLinkCard).join('')}`:''}).join('')||`<div class="c">Materials for ${esc(MF.yr)} are not added yet. Please ask the Dr Guide team.</div>`}`,MF.cb);
 mfCoShow(id);
 mfLogos([id]).then(bad=>{const h=$('#mf_lgm');if(bad.includes(id)&&MF.cid==id&&!h){const d=document.querySelector('.mf-hd > div:last-child');if(d)d.insertAdjacentHTML('beforeend','<small id="mf_lgm" style="display:block;color:#b00020;margin-top:4px">The logo could not be loaded. Open Materials again to try once more.</small>')}})}
/* the courses of one college (a short list under its name) */
async function mfCoShow(id){let L;
 try{if(MF.co){const m=MF.co.byC.get(id);L=m?[...m.values()]:[]}else L=await q(sb.from('courses').select('name,duration_years').eq('college_id',id).eq('status','active').order('name')).then(r=>r.map(x=>({name:x.name,years:x.duration_years})))}catch(e){console.warn('Courses could not be read',e);return}
 const b=$('#mf_cc');if(!b||MF.cid!=id||!L.length)return;
 b.innerHTML=`<div class="c"><b>Courses</b><div style="margin-top:6px">${L.map(x=>`<span class="chip">${esc(x.name)}${x.years?' · '+x.years+'y':''}</span> `).join('')}</div></div>`}
function mfCollegeYear(y){MF.yr=y;mfCollege(MF.cid)}
function mfOpen(id){const it=MF.it.find(x=>x.id==id);if(it)window.open(it.url,'_blank','noopener,noreferrer')}
async function mfCopy(id){const it=MF.it.find(x=>x.id==id);if(!it)return;toast(await copyText(it.url)?'Link copied':'Could not copy. Open the link and copy it from there.')}
function mfShare(id){const it=MF.it.find(x=>x.id==id),c=MF.cs.find(x=>x.id==MF.cid);if(!it||!navigator.share)return;navigator.share({title:(c?c.name+' - ':'')+it.title,url:it.url}).catch(()=>{})}
