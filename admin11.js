/* Agent and Dealer manager (Admin only, update 9): every agent and dealer with his student count; add, edit, hide / show, delete.
   Student counts and delete need SQL file 19. Without it the list, add, edit and hide still work and the page says what is missing. */
(function(){const s=document.createElement('style');s.textContent='.chip.inactive{background:#ffe0b3}.chip.agent{background:#dff3e4}.chip.dealer{background:#EADFFD}.chip.direct{background:#eee}.clg-del{color:#b00020}';document.head.appendChild(s)})();

let PM={rows:[],nc:{},sql:true,q:'',t:'all',f:'active',back:"go('adm')",msg:null,kind:'agent'};
const pmMiss=e=>/PGRST202|Could not find the function|schema cache/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
const pmNorm=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase();
const pmS=n=>n==1?'':'s';
const pmNeed='This needs SQL file 19. Ask the Admin to run it once in Supabase (SQL Editor). Everything else keeps working.';
const pmWord=t=>t=='agent'?'agent':t=='dealer'?'dealer':'person';

async function pmLoad(){
 PM.rows=await qAll(()=>sb.from('dealers').select('id,name,type,phone,email,place,status').order('name').order('id'));
 PM.nc={};PM.sql=true;
 try{const r=await q(sb.rpc('dlr_counts'));r.forEach(x=>{PM.nc[x.dealer_id]={a:Number(x.as_agent),d:Number(x.as_dealer),g:Number(x.agreements),l:!!x.has_login}})}
 catch(e){if(pmMiss(e))PM.sql=false;else throw e}
 LLT=0}                                    /* the Add-student dropdowns reload their lists after any change here */

function pmOpen(from){PM.back="go('"+(from||'adm')+"')";PM.q='';PM.t='all';PM.f='active';PM.msg=null;
 return run(async()=>{if(me.role!='admin'){go('col');return}await pmLoad();pmList()})}

const pmMsgHtml=()=>{const m=PM.msg;PM.msg=null;return m?`<div class="c" style="${m.ok?'background:#d6f5df':'background:#ffd9d9'}"><small style="color:${m.ok?'#0a7d3b':'#c00'};font-size:13px">${esc(m.t)}</small></div>`:''};
const pmCnt=p=>{const c=PM.nc[p.id]||{a:0,d:0};return p.type=='agent'?c.a:p.type=='dealer'?c.d:c.a+c.d};

/* ---------------- the whole list ---------------- */
function pmList(){const n=PM.rows.filter(p=>p.type!='direct').length;
 page(`<h3>Agents and dealers (${n})</h3>${pmMsgHtml()}
 <div class="c"><small>Every agent and dealer. Tap a name to edit, hide or delete. Hiding keeps all his students and records but he is no longer offered for a new student.</small></div>
 ${PM.sql?'':`<div class="c warn"><small><b>Database update missing.</b> Student counts and delete need SQL file 19. Adding, editing and hiding still work.</small></div>`}
 <div class="g" style="margin-bottom:10px"><button class="a" onclick="pmAdd('agent')">＋ Add agent</button><button class="a" onclick="pmAdd('dealer')">＋ Add dealer</button></div>
 <input id="pm_q" placeholder="Search name, phone or place" value="${esc(PM.q)}" oninput="PM.q=this.value;pmRows()" autocomplete="off">
 <div class="g"><select id="pm_t" onchange="PM.t=this.value;pmRows()"><option value="all"${PM.t=='all'?' selected':''}>Agents and dealers</option><option value="agent"${PM.t=='agent'?' selected':''}>Agents only</option><option value="dealer"${PM.t=='dealer'?' selected':''}>Dealers only</option></select>
 <select id="pm_f" onchange="PM.f=this.value;pmRows()"><option value="active"${PM.f=='active'?' selected':''}>Active</option><option value="inactive"${PM.f=='inactive'?' selected':''}>Hidden</option><option value="all"${PM.f=='all'?' selected':''}>All</option></select></div>
 <div id="pl"></div>`,null,0,PM.back);pmRows()}

function pmRows(){const w=pmNorm(PM.q).split(' ').filter(Boolean);
 let rows=PM.rows.filter(p=>p.type!='direct'&&(PM.t=='all'||p.type==PM.t)&&(PM.f=='all'||p.status==PM.f));
 if(w.length)rows=rows.filter(p=>{const h=pmNorm(p.name+' '+(p.phone||'')+' '+(p.place||'')+' '+(p.email||''));return w.every(x=>h.includes(x))});
 const n=rows.length;
 $('#pl').innerHTML=(n?`<small style="display:block;margin:2px 2px 8px">${n} ${n==1?'person':'people'}${n>200?' · showing the first 200, type in the search box to narrow down':''}</small>`:'')+
  (rows.slice(0,200).map(p=>{const c=PM.nc[p.id],k=pmCnt(p);
   return `<div class="c row" onclick="pmDet('${p.id}')"><b>${esc(p.name)}</b> ${chip(p.type)}${p.status=='inactive'?' <span class="chip inactive">hidden</span>':''}
   <small>${esc(p.place||'')}${p.place&&p.phone?' · ':''}${esc(p.phone||'')}${p.place||p.phone?' · ':''}${PM.sql?k+' student'+pmS(k)+(c&&c.l?' · login linked':''):'no student count yet'}</small></div>`}).join('')
   ||`<div class="c">${PM.rows.some(p=>p.type!='direct')?'Nobody found here. Try “All” or another word.':'No agent or dealer yet. Tap “＋ Add agent” or “＋ Add dealer”.'}</div>`)}

/* ---------------- add ---------------- */
function pmAdd(kind){PM.kind=kind;const w=pmWord(kind),W=w[0].toUpperCase()+w.slice(1);
 page(`<h3>Add ${w}</h3><div class="c"><label>${W} name</label><input id="pa_n" autocomplete="off"><label>Phone number</label><input id="pa_p" type="tel" inputmode="tel" autocomplete="off"><label>Email address</label><input id="pa_e" type="email" autocomplete="off" autocapitalize="none"><label>Place / location</label><input id="pa_l" autocomplete="off">
 <small style="margin-top:6px">Phone, email and place are optional. This does not create a login. To give him a login, use Admin → Link login to role.</small>
 <button class="a" id="pa_b" onclick="pmAddSave()">Save ${w}</button><p id="pa_m"></p></div>`,null,0,'pmList()')}
function pmCheck(v,id){const o=PM.rows.find(x=>x.id==id)||{};   /* a phone or email that was already saved is not checked again unless it is changed */
 if(v.n.length<2)return 'Write the name.';
 if(v.n.length>100)return 'The name is too long.';
 if(PM.rows.some(p=>p.id!=id&&pmNorm(p.name)==pmNorm(v.n)))return 'Another agent or dealer already has this name. Add the place after the name to tell them apart.';
 if(v.p&&v.p!=(o.phone||'')&&v.p.replace(/\D/g,'').length<7)return 'The phone number looks too short.';
 if(v.p&&v.p!=(o.phone||'')&&!/^[0-9+\-\s()]+$/.test(v.p))return 'The phone number may have only digits, spaces, + and -.';
 if(v.e&&v.e!=(o.email||'')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.e))return 'The email address does not look right.';
 return ''}
const pmRead=P=>({n:$('#'+P+'_n').value.replace(/\s+/g,' ').trim(),p:$('#'+P+'_p').value.replace(/\s+/g,' ').trim(),e:$('#'+P+'_e').value.trim(),l:$('#'+P+'_l').value.replace(/\s+/g,' ').trim()});
async function pmAddSave(){const v=pmRead('pa'),m=$('#pa_m'),b=$('#pa_b'),bad=pmCheck(v,null);
 if(bad){m.className='err';m.textContent=bad;return}
 b.disabled=true;m.className='';m.style.color='';m.textContent='Saving…';
 try{await q(sb.from('dealers').insert({name:v.n,type:PM.kind,phone:v.p||null,email:v.e||null,place:v.l||null}));await pmLoad();
  PM.msg={t:'Added '+v.n+'.',ok:true};PM.t='all';PM.f='active';PM.q='';pmList()}
 catch(e){b.disabled=false;m.className='err';m.style.color='';m.textContent=/duplicate|unique/i.test(e.message)?'Another agent or dealer already has this name.':e.message}}

/* ---------------- one person ---------------- */
function pmDet(id){const p=PM.rows.find(x=>x.id==id);if(!p){pmList();return}const hid=p.status=='inactive',c=PM.nc[id]||{a:0,d:0,g:0,l:false},k=pmCnt(p),w=pmWord(p.type);
 page(`<h3>${esc(p.name)} ${chip(p.type)}${hid?' <span class="chip inactive">hidden</span>':''}</h3>${pmMsgHtml()}
 <div class="c"><b>Details</b><label style="margin-top:8px">${w[0].toUpperCase()+w.slice(1)} name</label><input id="pe_n" value="${esc(p.name)}"><label>Phone number</label><input id="pe_p" type="tel" inputmode="tel" value="${esc(p.phone||'')}"><label>Email address</label><input id="pe_e" type="email" autocapitalize="none" value="${esc(p.email||'')}"><label>Place / location</label><input id="pe_l" value="${esc(p.place||'')}">
  <button class="a" onclick="pmSave('${id}')">Save changes</button><p id="pe_m"></p>
  <div class="g"><button class="s" onclick="pmHide('${id}',${!hid})">${hid?'Show again':'Hide this '+w}</button><button class="s clg-del" onclick="pmDel('${id}')">Delete this ${w}</button></div></div>
 <div class="c"><b>Linked records</b><small>${PM.sql?`${k} student${pmS(k)} · ${c.l?'a login is linked':'no login linked'}${c.g?' · '+c.g+' commission record'+pmS(c.g):''}`:'Counts need SQL file 19.'}</small>
  <small style="margin-top:6px">Hiding: all his students and records stay, and he is no longer offered when you add a new student. His login, if he has one, still works. To stop a login, remove the user in Supabase → Authentication.</small>
  <small style="margin-top:6px">Deleting works only when no student, commission record or login is linked to him. His bank details are deleted with him.</small></div>`,null,0,'pmList()')}

const pmRe=async(id,t,ok)=>{await pmLoad();PM.msg=t?{t,ok:ok!==false}:null;if(id)pmDet(id);else pmList()};
const pmFail=(id,e)=>{PM.msg={t:pmMiss(e)?pmNeed:(/duplicate|unique/i.test(e.message)?'Another agent or dealer already has this name.':e.message),ok:false};if(id)pmDet(id);else pmList()};
async function pmSave(id){const v=pmRead('pe'),m=$('#pe_m'),bad=pmCheck(v,id);
 if(bad){m.className='err';m.textContent=bad;return}
 m.className='';m.style.color='';m.textContent='Saving…';
 try{await q(sb.from('dealers').update({name:v.n,phone:v.p||null,email:v.e||null,place:v.l||null}).eq('id',id));await pmRe(id,'Saved ✔')}catch(e){pmFail(id,e)}}
async function pmHide(id,hide){try{await q(sb.from('dealers').update({status:hide?'inactive':'active'}).eq('id',id));
 await pmRe(id,hide?'Hidden. He is no longer offered when you add a new student. His students and records are untouched.':'Shown again.')}catch(e){pmFail(id,e)}}
async function pmDel(id){const p=PM.rows.find(x=>x.id==id);
 if(!confirm('Delete '+p.name+'?\n\nThis cannot be undone. His bank details are deleted too. If students, commission records or a login are linked, nothing is deleted and you can hide him instead.'))return;
 try{await q(sb.rpc('dlr_delete',{p_id:id}));await pmLoad();PM.msg={t:p.name+' was deleted.',ok:true};pmList()}catch(e){pmFail(id,e)}}
