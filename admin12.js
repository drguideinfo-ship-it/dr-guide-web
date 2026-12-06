/* Marketing materials, Admin side (update 10).
   For each college the Admin keeps: a logo (any picture, saved as a neat square PNG), a state, categories (Medical, Engineering, ...)
   and Google Drive links (or any web links) for each academic year. Agents, dealers and the CEO browse them in the Materials tab (admin13.js).
   Needs SQL file 19. Without it this page says what is missing and nothing else is affected. */
(function(){const s=document.createElement('style');s.textContent='.chip.inactive{background:#ffe0b3}.clg-del{color:#b00020}.clg-b3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px}.clg-b3 button{padding:9px 4px}'+
 '.mk-r{display:flex;gap:10px;align-items:center}.mk-r>div:last-child{min-width:0;flex:1}.mk-th{flex:0 0 44px;width:44px;height:44px;border-radius:8px;background:#fff;border:1px solid #E3DEED;display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:700;color:var(--n);font-size:15px}.mk-th img{width:100%;height:100%;object-fit:contain}'+
 '.mk-lgp{flex:0 0 96px;width:96px;height:96px;border-radius:12px;background:#fff;border:1px solid #E3DEED;display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:700;font-size:28px;color:var(--n)}.mk-lgp img{width:100%;height:100%;object-fit:contain}'+
 '.mk-tg{margin:0 6px 6px 0;padding:7px 11px;font-size:13px}.mk-tg.on{background:var(--y);color:var(--n);font-weight:700}.mk-yr{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}.mk-yr button{padding:6px 10px;font-size:13px}'+
 '.mk-warn{color:#b00020;font-size:11px}';document.head.appendChild(s)})();

const MKCAT=[['folder','All materials (Drive folder)'],['fees','Fee structure'],['brochure','Brochure'],['video','Video'],['poster','Poster'],['other','Other']];
const MKFAV=['Kerala','Karnataka','Tamil Nadu'];
const MKSTATES=MKFAV.concat(['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal']);
const MKSTREAMS=['Medical','Dental','Nursing','Allied Health','Pharmacy','Engineering','Management','Law','Arts & Science','Hotel & Tourism','Aviation','Agriculture','Architecture & Design'];
/* a course name is matched to one category; the Admin always checks the result before it is saved */
const MKGUESS=[['Dental',/\b(bds|mds|dental)\b/],['Nursing',/nursing|\bgnm\b|\banm\b/],['Pharmacy',/pharm/],
 ['Allied Health',/allied|paramedic|physiotherap|\b(bpt|mpt|mlt|bmlt)\b|lab(oratory)? tech|radiolog|imaging|optometr|anaesthes|anesthes|operation theat|dialysis|cardiac care|occupational therapy|audiolog|health science|public health|dietetic|perfusion|emergency (care|medic)/],
 ['Medical',/\b(mbbs|bams|bhms|bums|bnys|md|ms|dm|mch|bvsc)\b|medicine|medical|surgery|ayurved|homoeo|homeo|unani|naturopathy|veterinary/],
 ['Engineering',/b\.? ?tech|m\.? ?tech|\bb\.?e\b|\bm\.?e\b|engineering|polytechnic/],['Law',/\b(llb|llm|law)\b|b\.?a\.? ?ll\.?b/],
 ['Hotel & Tourism',/hotel|hospitality|tourism|culinary|\bbhm\b/],['Management',/\b(bba|mba|pgdm|bms|bbm|pgp)\b|management/],
 ['Aviation',/aviation|pilot|cabin crew|airline|airport|aeronaut/],['Agriculture',/agricultur|\bagri\b|horticultur|forestry|fisheries/],
 ['Architecture & Design',/architect|\bb\.?arch\b|interior design|fashion|\bdesign\b/],
 ['Arts & Science',/\b(b\.?sc|m\.?sc|b\.?com|m\.?com|b\.?a|m\.?a|bca|mca)\b|science|arts|commerce|computer applic/]];
const mkGuess=n=>{const t=String(n||'').toLowerCase();const g=MKGUESS.find(x=>x[1].test(t));return g?g[0]:null};
const mkOrder=a=>a.slice().sort((x,y)=>MKSTREAMS.indexOf(x)-MKSTREAMS.indexOf(y));   /* always the same order: Medical, Dental, Nursing, ... */
/* places that are normally written in the college list; used only to suggest a state, never saved without the Admin pressing Save */
const MKCITY={Kerala:'kochi cochin ernakulam thiruvananthapuram trivandrum kozhikode calicut thrissur kollam kottayam alappuzha alleppey palakkad kannur malappuram pathanamthitta idukki wayanad kasaragod muvattupuzha angamaly aluva perumbavoor tripunithura kakkanad changanassery thodupuzha kothamangalam chalakudy guruvayur manjeri perinthalmanna taliparamba payyannur nedumangad attingal kayamkulam tirur kondotty',
 Karnataka:'bengaluru bangalore mysuru mysore mangaluru mangalore udupi hubballi hubli dharwad belagavi belgaum ballari bellary davangere shivamogga shimoga tumakuru tumkur kalaburagi gulbarga bidar vijayapura bijapur hassan mandya chikkamagaluru chikmagalur kolar ramanagara madikeri coorg kodagu manipal puttur sullia raichur chitradurga chikkaballapur',
 'Tamil Nadu':'chennai madras coimbatore salem erode madurai tiruchirappalli trichy tiruppur tirupur vellore tirunelveli thanjavur kanchipuram kancheepuram chengalpattu nagercoil kanyakumari namakkal karur dindigul hosur krishnagiri dharmapuri ooty udhagamandalam nilgiris pollachi sivakasi thoothukudi tuticorin cuddalore villupuram pudukkottai theni virudhunagar ramanathapuram sriperumbudur tiruvallur avadi tambaram sathyamangalam perundurai bhavani mettupalayam kovilpatti karaikudi tiruvannamalai arakkonam ranipet ambur vaniyambadi',
 Telangana:'hyderabad secunderabad warangal','Andhra Pradesh':'visakhapatnam vizag vijayawada guntur tirupati nellore',Maharashtra:'mumbai pune nagpur nashik',Goa:'panaji margao',Delhi:'delhi',
 'Uttar Pradesh':'noida lucknow ghaziabad',Haryana:'gurugram gurgaon faridabad',Rajasthan:'jaipur',Gujarat:'ahmedabad surat','West Bengal':'kolkata','Madhya Pradesh':'bhopal indore',Bihar:'patna',Odisha:'bhubaneswar',Chandigarh:'chandigarh',Uttarakhand:'dehradun',Puducherry:'puducherry pondicherry'};
function mkSuggestState(place){const t=' '+String(place||'').toLowerCase().replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim()+' ';if(t.trim()=='')return '';
 const named=MKSTATES.find(s=>t.includes(' '+s.toLowerCase()+' '));if(named)return named;
 for(const s in MKCITY){if(MKCITY[s].split(' ').some(w=>t.includes(' '+w+' ')))return s}return ''}

let MK={cs:[],items:[],logos:new Set(),yr:'',q:'',sf:'',fl:'all',back:"go('adm')",cid:'',ed:'',dr:null,sd:null,msg:null,pr:[],ap:[],pf:'need'};
const LOGOC={};                                  /* logo pictures already fetched: college id -> data url */
const mkMiss=e=>/PGRST205|PGRST202|42P01|42703|schema cache|does not exist/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
const mkNorm=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase();
const mkCatName=c=>(MKCAT.find(x=>x[0]==c)||[0,'Other'])[1];
const mkS=n=>n==1?'':'s';
const mkHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const mkInit=n=>String(n||'?').split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).slice(0,2).map(w=>w.replace(/[^A-Za-z0-9]/g,'')[0].toUpperCase()).join('')||'?';
const mkYearOpts=()=>{const y=new Date().getFullYear(),r=[];for(let i=y-1;i<=y+4;i++)r.push(i+'-'+String((i+1)%100).padStart(2,'0'));return r};
const mkYears=()=>{const s=new Set(MK.items.map(i=>i.academic_year));mkYearOpts().forEach(y=>s.add(y));return [...s].sort().reverse()};
/* the admission cycle that is being worked on: from September the next year's cycle, before that this year's */
const mkDefYear=()=>{const d=new Date(),y=d.getMonth()>=8?d.getFullYear()+1:d.getFullYear();return y+'-'+String((y+1)%100).padStart(2,'0')};
const mkCol=id=>MK.cs.find(c=>c.id==id)||{id,name:'(college removed)',location:'',state:'',streams:[],status:'active'};
const mkMine=cid=>MK.items.filter(i=>i.college_id==cid&&i.academic_year==MK.yr);
const mkStRank=s=>{const i=MKFAV.indexOf(s);return i<0?9:i};
const mkMsgHtml=()=>{const m=MK.msg;MK.msg=null;return m?`<div class="c" style="${m.ok?'background:#d6f5df':'background:#ffd9d9'}"><small style="color:${m.ok?'#0a7d3b':'#c00'};font-size:13px">${esc(m.t)}</small></div>`:''};
const mkNeed='This needs SQL file 19. Ask the Admin to run it once in Supabase (SQL Editor). Everything else keeps working.';
const mkSay=(sel,t,ok)=>{const m=$(sel);if(m){m.className=ok?'':'err';m.style.color=ok?'#0a7d3b':'';m.textContent=t}};

async function mkLoad(){
 const [cs,it,lg]=await Promise.all([
  qAll(()=>sb.from('colleges').select('id,name,location,status,state,streams').order('name').order('id')),
  qAll(()=>sb.from('marketing_items').select('id,college_id,academic_year,category,title,url,status,created_at').order('created_at',{ascending:false}).order('id')),
  qAll(()=>sb.from('college_logos').select('college_id').order('college_id'))]);
 MK.cs=cs.map(c=>Object.assign(c,{streams:c.streams||[]}));MK.items=it;MK.logos=new Set(lg.map(x=>x.college_id));
 if(window.mfReset)mfReset()}                      /* the agent view is loaded again next time it is opened */

/* ---------------- entry point (Admin menu) ---------------- */
function mkOpen(from){MK.back="go('"+(from||'adm')+"')";MK.q='';MK.sf='';MK.fl='all';MK.cid='';MK.ed='';MK.sd=null;MK.msg=null;
 return run(async()=>{if(me.role!='admin'){go('col');return}await mkStart()})}
async function mkStart(){
 try{await mkLoad()}catch(e){if(mkMiss(e)){page(need(19),null,0,MK.back);return}throw e}
 const ys=[...new Set(MK.items.map(i=>i.academic_year))].sort().reverse();
 if(!MK.yr||!mkYears().includes(MK.yr))MK.yr=mkYears().includes(mkDefYear())?mkDefYear():(ys[0]||mkDefYear());
 mkList()}

/* ---------------- the list of colleges ---------------- */
function mkList(){MK.ed='';MK.sd=null;
 const sts=[...new Set(MK.cs.map(c=>c.state).filter(Boolean))].sort((a,b)=>mkStRank(a)-mkStRank(b)||a.localeCompare(b));
 const nS=MK.cs.filter(c=>!c.state).length,nC=MK.cs.filter(c=>!c.streams.length).length,nL=MK.cs.filter(c=>!MK.logos.has(c.id)).length,nI=MK.cs.filter(c=>c.status=='active'&&!mkMine(c.id).length).length;
 page(`<h3>Marketing materials</h3>${mkMsgHtml()}
 <div class="c"><small>For each college: add a Google Drive link for each academic year, a logo, a state and categories. Agents, dealers and the CEO then open Materials → year → state → city → college.</small>
  <div class="g" style="margin-top:8px"><button class="s" onclick="mfPreview()">See what agents see</button><button class="s" onclick="mkSetStates()">Set state by place</button></div>
  <button class="s" style="margin-top:8px;width:100%" onclick="mkAutoStreams()">Fill categories from course names</button></div>
 <div class="c"><small>Still to do: ${nS} without a state · ${nC} without categories · ${nL} without a logo · ${nI} without links for ${esc(MK.yr)}</small></div>
 <div class="g"><div><label>Academic year</label><select id="mk_yr" onchange="MK.yr=this.value;mkList()">${mkYears().map(y=>`<option${y==MK.yr?' selected':''}>${y}</option>`).join('')}</select></div>
 <div><label>State</label><select id="mk_sf" onchange="MK.sf=this.value;mkRows()"><option value="">All states</option>${sts.map(s=>`<option value="${esc(s)}"${s==MK.sf?' selected':''}>${esc(s)}</option>`).join('')}<option value="__none"${MK.sf=='__none'?' selected':''}>State not set</option></select></div></div>
 <div class="g"><div><label>Show</label><select id="mk_fl" onchange="MK.fl=this.value;mkRows()">${[['all','All colleges'],['nolink','Without links for '+MK.yr],['nologo','Without a logo'],['nostate','Without a state'],['nostream','Without categories']].map(o=>`<option value="${o[0]}"${o[0]==MK.fl?' selected':''}>${esc(o[1])}</option>`).join('')}</select></div>
 <div><label>College name</label><input id="mk_q" placeholder="Search" value="${esc(MK.q)}" oninput="MK.q=this.value;mkRows()" autocomplete="off"></div></div>
 <div id="mk_l"></div>`,null,0,MK.back);mkRows()}
function mkRows(){const w=mkNorm(MK.q).split(' ').filter(Boolean);
 let L=MK.cs.filter(c=>(!MK.sf||(MK.sf=='__none'?!c.state:c.state==MK.sf))&&
  (MK.fl=='all'||(MK.fl=='nolink'&&c.status=='active'&&!mkMine(c.id).length)||(MK.fl=='nologo'&&!MK.logos.has(c.id))||(MK.fl=='nostate'&&!c.state)||(MK.fl=='nostream'&&!c.streams.length)));
 if(w.length)L=L.filter(c=>{const h=mkNorm(c.name+' '+(c.location||'')+' '+(c.state||''));return w.every(t=>h.includes(t))});
 const n=L.length;
 $('#mk_l').innerHTML=(n?`<small style="display:block;margin:6px 2px 8px">${n} college${mkS(n)}${n>200?' · showing the first 200, use the search box':''}</small>`:'')+
  (L.slice(0,200).map(c=>{const k=mkMine(c.id).length,wr=[!c.state?'no state':'',!c.streams.length?'no categories':'',!MK.logos.has(c.id)?'no logo':''].filter(Boolean);
   return `<div class="c row mk-r" onclick="mkOpenCol('${c.id}')"><div class="mk-th">${esc(mkInit(c.name))}</div><div><b>${esc(c.name)}</b>${c.status=='inactive'?' <span class="chip inactive">hidden college</span>':''}
   <small>${esc(c.location||'Place not set')} · ${esc(c.state||'State not set')} · ${k} link${mkS(k)} for ${esc(MK.yr)}</small>${wr.length?`<span class="mk-warn">${wr.join(' · ')}</span>`:''}</div></div>`}).join('')
   ||`<div class="c">${MK.cs.length?'No college found. Change the filter or the name.':'No college yet. Add colleges in Colleges and courses first.'}</div>`)}
function mkOpenCol(cid){MK.sd=null;MK.ed='';MK.dr=null;mkDet(cid)}

/* ---------------- one college ---------------- */
const mkAllStreams=()=>{const s=MKSTREAMS.slice();MK.cs.forEach(c=>c.streams.forEach(x=>{if(!s.includes(x))s.push(x)}));if(MK.sd)MK.sd.streams.forEach(x=>{if(!s.includes(x))s.push(x)});return s};
function mkStreamBtns(){const b=$('#mk_sb');if(!b||!MK.sd)return;b.innerHTML=mkAllStreams().map(s=>`<button class="s mk-tg${MK.sd.streams.includes(s)?' on':''}" data-s="${esc(s)}" onclick="mkTog(this)">${esc(s)}</button>`).join('')}
function mkTog(el){const s=el.dataset.s,a=MK.sd.streams,i=a.indexOf(s);if(i<0)a.push(s);else a.splice(i,1);mkStreamBtns()}
function mkAddStream(){const t=$('#mk_cx').value.replace(/\s+/g,' ').trim(),a=MK.sd.streams;
 if(t.length<2||t.length>40){mkSay('#mk_dm','The category name must be 2 to 40 letters.',false);return}
 const ex=mkAllStreams().find(x=>x.toLowerCase()==t.toLowerCase());
 if(a.length>=15){mkSay('#mk_dm','A college can have up to 15 categories.',false);return}
 if(!a.includes(ex||t))a.push(ex||t);$('#mk_cx').value='';mkSay('#mk_dm','',true);mkStreamBtns()}
const mkItem=i=>MK.ed==i.id?mkEditForm(i):`<div class="c"><b>${esc(i.title)}</b>${i.status=='inactive'?' <span class="chip inactive">hidden</span>':''}<small>${esc(mkCatName(i.category))} · ${esc(mkHost(i.url))}</small>
 <div class="g"><button class="a" onclick="mkOpenLink('${i.id}')">Open link</button><button class="s" onclick="mkCopy('${i.id}')">Copy link</button></div>
 <div class="clg-b3"><button class="s" onclick="MK.ed='${i.id}';MK.dr=null;mkDet('${i.college_id}')">Edit</button><button class="s" onclick="mkHide('${i.id}',${i.status=='active'})">${i.status=='active'?'Hide':'Show'}</button><button class="s clg-del" onclick="mkDel('${i.id}')">Delete</button></div></div>`;
const mkEditForm=i=>{const d=MK.dr&&MK.dr.id==i.id?MK.dr:{t:i.title,k:i.category,y:i.academic_year,u:i.url};return `<div class="c" style="border:2px solid var(--y)"><b>Edit</b><label style="margin-top:8px">Title</label><input id="me_t" value="${esc(d.t)}">
 <label>Type</label><select id="me_k">${MKCAT.map(c=>`<option value="${c[0]}"${c[0]==d.k?' selected':''}>${c[1]}</option>`).join('')}</select>
 <label>Academic year</label><select id="me_y">${mkYears().map(y=>`<option${y==d.y?' selected':''}>${y}</option>`).join('')}</select>
 <label>Link (starts with https://)</label><input id="me_u" type="url" autocapitalize="none" value="${esc(d.u)}">
 <div class="g" style="margin-top:8px"><button class="a" onclick="mkEditSave('${i.id}')">Save</button><button class="s" onclick="MK.ed='';MK.dr=null;mkDet('${i.college_id}')">Cancel</button></div></div>`};
function mkDet(cid){MK.cid=cid;const c=mkCol(cid);
 if(!MK.sd||MK.sd.cid!=cid)MK.sd={cid,state:c.state||'',streams:c.streams.slice()};
 const mine=mkMine(cid);
 page(`<h3>${esc(c.name)}</h3>${mkMsgHtml()}
 <div class="c"><div class="mk-r"><div class="mk-lgp" id="mk_lg">${esc(mkInit(c.name))}</div><div><small style="font-size:13px">${esc(c.location||'Place not set')}${c.status=='inactive'?' · hidden college':''}</small><small>The name and the place are changed in Colleges and courses.</small></div></div>
  <label style="margin-top:10px">Logo (any picture; it is saved as a neat square PNG)</label><input id="mk_lf" type="file" accept="image/*">
  <div class="g"><button class="a" id="mk_lb" onclick="mkLogoSave('${cid}')">Save logo</button><button class="s" id="mk_ld" onclick="mkLogoDel('${cid}')"${MK.logos.has(cid)?'':' disabled'}>Remove logo</button></div><p id="mk_lm"></p></div>
 <div class="c"><b>Show this college under</b><label style="margin-top:8px">State</label>
  <select id="mk_st" onchange="MK.sd.state=this.value"><option value="">State not set</option>${MKSTATES.map(s=>`<option${s==MK.sd.state?' selected':''}>${esc(s)}</option>`).join('')}</select>
  <label>Categories (tap to choose)</label><div id="mk_sb"></div>
  <div class="g"><input id="mk_cx" placeholder="Another category" autocomplete="off"><button class="s" style="margin:4px 0 10px" onclick="mkAddStream()">Add category</button></div>
  <div class="g"><button class="s" onclick="mkSuggest('${cid}')">Suggest from course names</button><button class="a" id="mk_db" onclick="mkDetSave('${cid}')">Save state and categories</button></div><p id="mk_dm"></p></div>
 <div class="c"><label>Academic year</label><select id="mk_y2" onchange="MK.yr=this.value;mkDet('${cid}')">${mkYears().map(y=>`<option${y==MK.yr?' selected':''}>${y}</option>`).join('')}</select></div>
 ${MKCAT.map(k=>{const r=mine.filter(i=>i.category==k[0]);return r.length?`<h3>${k[1]} (${r.length})</h3>${r.map(mkItem).join('')}`:''}).join('')||`<div class="c"><small>No link for ${esc(MK.yr)} yet. Add one below.</small></div>`}
 <div class="c"><b>Add a link for ${esc(MK.yr)}</b><label style="margin-top:8px">Type</label><select id="ma_k">${MKCAT.map(k=>`<option value="${k[0]}">${k[1]}</option>`).join('')}</select>
  <label>Title (optional)</label><input id="ma_t" placeholder="For example: Fee structure ${esc(MK.yr)}" autocomplete="off">
  <label>Link (starts with https://)</label><input id="ma_u" type="url" placeholder="https://drive.google.com/…" autocapitalize="none" autocomplete="off">
  <small style="margin-top:6px">In Google Drive set the sharing of the file or folder to “Anyone with the link: Viewer”. Otherwise agents will see “Request access”.</small>
  <button class="a" id="ma_b" onclick="mkAddLink('${cid}')">Add link</button><p id="ma_m"></p></div>`,null,0,'mkList()');
 mkStreamBtns();mkLogoShow(cid)}

/* ---------------- logo: any picture becomes a square PNG, at most 160 x 160 ---------------- */
function mkLogoPng(file){return new Promise((res,rej)=>{
 if(!/^image\//.test(file.type||'')&&!/\.(png|jpe?g|webp|gif|svg)$/i.test(file.name||''))return rej(new Error('Choose a picture file (PNG, JPG, WEBP or SVG).'));
 if(file.size>5242880)return rej(new Error('This picture is bigger than 5 MB. Use a smaller one.'));
 const u=URL.createObjectURL(file),im=new Image(),bad=()=>{URL.revokeObjectURL(u);rej(new Error('This picture could not be read. Try a PNG or JPG.'))};
 im.onload=()=>{try{const w=im.naturalWidth||160,h=im.naturalHeight||160;let out='';
   for(const S of [160,128,96]){const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),k=Math.min(S/w,S/h),dw=Math.max(1,Math.round(w*k)),dh=Math.max(1,Math.round(h*k));
    x.imageSmoothingQuality='high';x.drawImage(im,Math.round((S-dw)/2),Math.round((S-dh)/2),dw,dh);out=cv.toDataURL('image/png');if(out.length<=120000)break}
   URL.revokeObjectURL(u);if(!/^data:image\/png;base64,/.test(out)||out.length>150000)throw 0;res(out)}catch(e){bad()}};
 im.onerror=bad;im.src=u})}
function mkPaintLogo(id,el){const d=LOGOC[id];if(el&&d){const im=new Image();im.alt='';im.src=d;el.replaceChildren(im)}}
async function mkLogoShow(cid){if(!MK.logos.has(cid))return;
 if(!LOGOC[cid]){try{const r=await q(sb.from('college_logos').select('data').eq('college_id',cid));if(r[0])LOGOC[cid]=r[0].data}catch(e){return}}
 if(MK.cid==cid)mkPaintLogo(cid,$('#mk_lg'))}
async function mkLogoSave(cid){const f=$('#mk_lf').files[0];
 if(!f){mkSay('#mk_lm','Choose a picture first.',false);return}
 $('#mk_lb').disabled=true;mkSay('#mk_lm','Saving…',true);
 try{const d=await mkLogoPng(f);
  await q(sb.from('college_logos').upsert({college_id:cid,data:d,updated_at:new Date().toISOString()},{onConflict:'college_id'}));
  MK.logos.add(cid);LOGOC[cid]=d;if(window.mfReset)mfReset();MK.msg={t:'Logo saved ✔',ok:true};mkDet(cid)}
 catch(e){$('#mk_lb').disabled=false;mkSay('#mk_lm',mkMiss(e)?mkNeed:(e.message||String(e)),false)}}
async function mkLogoDel(cid){if(!confirm('Remove the logo of '+mkCol(cid).name+'?'))return;
 try{await q(sb.from('college_logos').delete().eq('college_id',cid));MK.logos.delete(cid);delete LOGOC[cid];if(window.mfReset)mfReset();MK.msg={t:'Logo removed.',ok:true};mkDet(cid)}
 catch(e){mkSay('#mk_lm',e.message,false)}}

/* ---------------- state and categories of one college ---------------- */
async function mkDetSave(cid){const d=MK.sd;$('#mk_db').disabled=true;mkSay('#mk_dm','Saving…',true);
 try{await q(sb.from('colleges').update({state:d.state||null,streams:d.streams}).eq('id',cid));await mkRe(cid,'Saved ✔')}
 catch(e){$('#mk_db').disabled=false;mkSay('#mk_dm',mkMiss(e)?mkNeed:e.message,false)}}
async function mkSuggest(cid){mkSay('#mk_dm','Looking at the courses…',true);
 try{const cr=await q(sb.from('courses').select('name').eq('college_id',cid).eq('status','active'));
  const g=mkOrder([...new Set(cr.map(x=>mkGuess(x.name)).filter(Boolean))]);
  if(!cr.length){mkSay('#mk_dm','This college has no courses yet. Tap the categories yourself.',false);return}
  if(!g.length){mkSay('#mk_dm','No category could be guessed from the course names. Tap the categories yourself.',false);return}
  g.forEach(s=>{if(!MK.sd.streams.includes(s))MK.sd.streams.push(s)});mkStreamBtns();
  mkSay('#mk_dm','Suggested: '+g.join(', ')+'. Check it, then tap “Save state and categories”.',true)}
 catch(e){mkSay('#mk_dm',e.message,false)}}

/* ---------------- links: add, open, copy, edit, hide, delete ---------------- */
async function mkRe(cid,t,ok){try{await mkLoad()}catch(e){}MK.sd=null;MK.msg=t?{t,ok:ok!==false}:null;mkDet(cid)}
const mkUrlOk=u=>/^https:\/\/[^\s]+$/i.test(u)&&u.length<=2000;
async function mkAddLink(cid){const k=$('#ma_k').value,u=$('#ma_u').value.trim(),t=($('#ma_t').value.replace(/\s+/g,' ').trim()||(mkCatName(k)+' '+MK.yr)).slice(0,150);
 if(!mkUrlOk(u)){mkSay('#ma_m','The link must start with https:// and have no spaces.',false);return}
 $('#ma_b').disabled=true;mkSay('#ma_m','Saving…',true);
 try{await q(sb.from('marketing_items').insert({college_id:cid,academic_year:MK.yr,category:k,title:t,url:u}));await mkRe(cid,'Link added ✔')}
 catch(e){$('#ma_b').disabled=false;mkSay('#ma_m',mkMiss(e)?mkNeed:e.message,false)}}
function mkOpenLink(id){const it=MK.items.find(x=>x.id==id);if(it)window.open(it.url,'_blank','noopener,noreferrer')}
async function mkCopy(id){const it=MK.items.find(x=>x.id==id);if(!it)return;toast(await copyText(it.url)?'Link copied':'Could not copy. Open the link and copy it from there.')}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
async function mkEditSave(id){const i=MK.items.find(x=>x.id==id),t=$('#me_t').value.replace(/\s+/g,' ').trim(),k=$('#me_k').value,y=$('#me_y').value,u=$('#me_u').value.trim();
 MK.dr={id,t:$('#me_t').value,k,y,u};                      /* kept so a mistake does not lose what was typed */
 if(t.length<2){MK.msg={t:'Write the title.',ok:false};mkDet(i.college_id);return}
 if(!mkUrlOk(u)){MK.msg={t:'The link must start with https:// and have no spaces.',ok:false};mkDet(i.college_id);return}
 try{await q(sb.from('marketing_items').update({title:t.slice(0,150),category:k,academic_year:y,url:u}).eq('id',id));MK.ed='';MK.dr=null;MK.yr=y;await mkRe(i.college_id,'Saved ✔')}
 catch(e){MK.msg={t:e.message,ok:false};mkDet(i.college_id)}}
async function mkHide(id,hide){const i=MK.items.find(x=>x.id==id);
 try{await q(sb.from('marketing_items').update({status:hide?'inactive':'active'}).eq('id',id));await mkRe(i.college_id,hide?'Hidden. Agents and dealers can no longer see it.':'Shown again. Agents and dealers can see it.')}
 catch(e){MK.msg={t:e.message,ok:false};mkDet(i.college_id)}}
async function mkDel(id){const i=MK.items.find(x=>x.id==id);
 if(!confirm('Delete "'+i.title+'"?\n\nThis cannot be undone. To keep it but stop agents seeing it, use Hide instead.'))return;
 try{await q(sb.from('marketing_items').delete().eq('id',id));await mkRe(i.college_id,'Deleted.')}
 catch(e){MK.msg={t:'Not deleted. '+e.message,ok:false};mkDet(i.college_id)}}

/* ---------------- helper: set the state for every college of a place ---------------- */
function mkPlaces(){const g=new Map();
 MK.cs.forEach(c=>{const l=(c.location||'').replace(/\s+/g,' ').trim();if(!l)return;const k=l.toLowerCase();
  const o=g.get(k)||g.set(k,{key:k,names:new Map(),ids:[],states:new Set(),nostate:0}).get(k);
  o.names.set(l,(o.names.get(l)||0)+1);o.ids.push(c.id);if(c.state)o.states.add(c.state);else o.nostate++});
 return [...g.values()].map(o=>{const label=[...o.names.entries()].sort((a,b)=>b[1]-a[1])[0][0],one=o.states.size==1&&!o.nostate?[...o.states][0]:'';
  return {key:o.key,label,ids:o.ids,cur:one,mixed:o.states.size>1||(o.states.size==1&&o.nostate>0),sug:one?'':mkSuggestState(label),need:o.nostate>0||o.states.size>1}}).sort((a,b)=>b.ids.length-a.ids.length||a.label.localeCompare(b.label))}
function mkSetStates(){return run(async()=>{await mkLoad();mkSetStatesShow()})}
function mkSetStatesShow(){MK.pr=mkPlaces();const none=MK.cs.filter(c=>!(c.location||'').trim()).length,rows=MK.pr.filter(p=>MK.pf=='all'||p.need);
 page(`<h3>Set state by place</h3>${mkMsgHtml()}
 <div class="c"><small>Every college in a place gets the state you choose. A state written as “suggested” is only a guess from the place name. Nothing is saved until you tap Save.</small>
  <label style="margin-top:8px">Show</label><select id="ps_f" onchange="MK.pf=this.value;mkSetStatesShow()"><option value="need"${MK.pf=='need'?' selected':''}>Only places that need a state</option><option value="all"${MK.pf=='all'?' selected':''}>All places</option></select>
  ${none?`<small style="margin-top:6px">${none} college${mkS(none)} ha${none==1?'s':'ve'} no place. Add the place in Colleges and courses first.</small>`:''}
  ${rows.length?`<button class="a" style="margin-top:8px" onclick="mkPlaceSaveAll()">Save all filled below</button>`:''}</div>
 ${rows.map(p=>{const i=MK.pr.indexOf(p),pre=p.cur||p.sug;return `<div class="c"><b>${esc(p.label)}</b> <small style="display:inline">${p.ids.length} college${mkS(p.ids.length)}${p.mixed?' · different states now':''}${!p.cur&&p.sug?' · suggested':''}</small>
  <select id="ps_${i}"><option value="">Choose the state</option>${MKSTATES.map(s=>`<option${s==pre?' selected':''}>${esc(s)}</option>`).join('')}</select>
  <button class="s" onclick="mkPlaceSave(${i})">Save ${esc(p.label)}</button></div>`}).join('')||`<div class="c">${MK.cs.length?'Every place already has a state. ✔':'No college yet.'}</div>`}`,null,0,'mkList()')}
async function mkPlaceApply(p,s){for(let k=0;k<p.ids.length;k+=60)await q(sb.from('colleges').update({state:s}).in('id',p.ids.slice(k,k+60)))}
async function mkPlaceSave(i){const p=MK.pr[i],s=$('#ps_'+i).value;if(!s){toast('Choose the state first.');return}
 try{await mkPlaceApply(p,s);await mkLoad();MK.msg={t:p.label+': '+p.ids.length+' college'+mkS(p.ids.length)+' set to '+s+'.',ok:true};mkSetStatesShow()}
 catch(e){MK.msg={t:mkMiss(e)?mkNeed:e.message,ok:false};mkSetStatesShow()}}
async function mkPlaceSaveAll(){let n=0,m=0;
 try{for(const p of MK.pr){const el=$('#ps_'+MK.pr.indexOf(p));if(!el||!el.value)continue;if(p.cur&&p.cur==el.value&&!p.mixed)continue;await mkPlaceApply(p,el.value);n++;m+=p.ids.length}
  await mkLoad();MK.msg={t:n?n+' place'+mkS(n)+' saved, '+m+' college'+mkS(m)+' updated.':'Nothing to save. Choose a state first.',ok:!!n};mkSetStatesShow()}
 catch(e){try{await mkLoad()}catch(x){}MK.msg={t:(n?n+' place'+mkS(n)+' saved before an error. ':'')+(mkMiss(e)?mkNeed:e.message),ok:false};mkSetStatesShow()}}

/* ---------------- helper: fill empty categories from the course names ---------------- */
async function mkAutoStreams(){return run(async()=>{
 await mkLoad();
 const cr=await qAll(()=>sb.from('courses').select('id,college_id,name,status').eq('status','active').order('id'));
 const by=new Map();cr.forEach(x=>{const g=mkGuess(x.name);if(!by.has(x.college_id))by.set(x.college_id,new Set());if(g)by.get(x.college_id).add(g)});
 MK.ap=MK.cs.filter(c=>!c.streams.length&&by.has(c.id)&&by.get(c.id).size).map(c=>({id:c.id,name:c.name,s:mkOrder([...by.get(c.id)])}));
 const empty=MK.cs.filter(c=>!c.streams.length).length;
 page(`<h3>Fill categories from course names</h3>${mkMsgHtml()}
 <div class="c"><small>Only colleges that have no category yet are filled. The category is guessed from the course names (for example MBBS → Medical, B.Tech → Engineering). Check the list, then apply. You can change any college afterwards.</small>
  <small style="margin-top:6px">${empty} college${mkS(empty)} without categories · ${MK.ap.length} can be filled${empty>MK.ap.length?' · '+(empty-MK.ap.length)+' have no course that could be recognised':''}</small>
  ${MK.ap.length?`<button class="a" style="margin-top:8px" id="as_b" onclick="mkAutoApply()">Apply to ${MK.ap.length} college${mkS(MK.ap.length)}</button>`:''}<p id="as_m"></p></div>
 ${MK.ap.slice(0,200).map(x=>`<div class="c"><b>${esc(x.name)}</b><small>${x.s.map(esc).join(' · ')}</small></div>`).join('')}`,null,0,'mkList()')})}
async function mkAutoApply(){$('#as_b').disabled=true;mkSay('#as_m','Saving…',true);let n=0;
 try{for(let k=0;k<MK.ap.length;k+=8){await Promise.all(MK.ap.slice(k,k+8).map(x=>q(sb.from('colleges').update({streams:x.s}).eq('id',x.id))));n=Math.min(MK.ap.length,k+8)}
  await mkLoad();MK.msg={t:n+' college'+mkS(n)+' updated ✔',ok:true};mkList()}
 catch(e){try{await mkLoad()}catch(x){}MK.msg={t:(n?n+' saved before an error. ':'')+(mkMiss(e)?mkNeed:e.message),ok:false};mkList()}}
