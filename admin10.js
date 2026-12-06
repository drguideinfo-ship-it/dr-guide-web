/* College list manager (Admin only, update 8): every college and its courses; add many at once, edit, hide / show, delete.
   Student counts, "add many" and delete need SQL file 16. Without it the list, edit and hide still work and the page says what is missing. */
(function(){const s=document.createElement('style');s.textContent='.chip.inactive{background:#ffe0b3}.clg-del{color:#b00020}.clg-b3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px}.clg-b3 button{padding:9px 4px}';document.head.appendChild(s)})();

let CL={cs:[],ks:[],nc:{},nk:{},sql:true,q:'',f:'active',back:"go('col')",ke:'',kd:null,msg:null};
const clgMiss=e=>/PGRST202|Could not find the function|schema cache/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
const clgNorm=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase();
const clgKs=id=>CL.ks.filter(k=>k.college_id==id);
const clgS=n=>n==1?'':'s';
const clgNeed='This needs SQL file 16. Ask the Admin to run it once in Supabase (SQL Editor). Everything else keeps working.';

async function clgLoad(){
 const [cs,ks]=await Promise.all([
  qAll(()=>sb.from('colleges').select('id,name,location,status').order('name').order('id')),
  qAll(()=>sb.from('courses').select('id,college_id,name,duration_years,status').order('name').order('id'))]);
 CL.cs=cs;CL.ks=ks;CL.nc={};CL.nk={};CL.sql=true;
 try{const r=await q(sb.rpc('clg_counts'));r.forEach(x=>{CL.nc[x.college_id]=(CL.nc[x.college_id]||0)+Number(x.n);CL.nk[x.course_id]=Number(x.n)})}
 catch(e){if(clgMiss(e))CL.sql=false;else throw e}
 LLT=0}                                   /* the Add-student dropdowns reload their lists after any change here */

function clgOpen(from){CL.back="go('"+(from||'col')+"')";CL.q='';CL.f='active';CL.ke='';CL.kd=null;CL.msg=null;
 return run(async()=>{if(me.role!='admin'){go('col');return}await clgLoad();clgList()})}

/* ---------------- the whole list ---------------- */
function clgList(){
 page(`<h3>College list (${CL.cs.length})</h3>
 <div class="c"><small>Every college and its courses, also colleges with no student yet. Tap a college to edit it, add courses, hide it or delete it.</small></div>
 ${CL.sql?'':`<div class="c warn"><small><b>Database update missing.</b> Student counts, adding many at once and delete need SQL file 16. Editing and hiding still work.</small></div>`}
 <button class="a" style="margin-bottom:10px" onclick="clgMany()">＋ Add colleges (one or many)</button>
 <div class="g"><input id="cq" placeholder="Search" value="${esc(CL.q)}" oninput="CL.q=this.value;clgRows()" autocomplete="off">
 <select id="cf" onchange="CL.f=this.value;clgRows()"><option value="active"${CL.f=='active'?' selected':''}>Active</option><option value="inactive"${CL.f=='inactive'?' selected':''}>Hidden</option><option value="all"${CL.f=='all'?' selected':''}>All</option></select></div>
 <div id="cl"></div>`,null,0,CL.back);clgRows()}

function clgRows(){const t=clgNorm(CL.q),w=t?t.split(' '):[];let rows=CL.cs.filter(c=>CL.f=='all'||c.status==CL.f);
 if(w.length)rows=rows.filter(c=>{const h=clgNorm(c.name+' '+(c.location||'')+' '+clgKs(c.id).map(k=>k.name).join(' '));return w.every(x=>h.includes(x))});
 const n=rows.length;
 $('#cl').innerHTML=(n?`<small style="display:block;margin:2px 2px 8px">${n} college${clgS(n)}${n>200?' · showing the first 200, type in the search box to narrow down':''}</small>`:'')+
  (rows.slice(0,200).map(c=>{const ks=clgKs(c.id),st=CL.nc[c.id]||0,hit=w.length&&!w.every(x=>clgNorm(c.name+' '+(c.location||'')).includes(x))?ks.filter(k=>w.some(x=>clgNorm(k.name).includes(x))).map(k=>k.name).slice(0,3):[];
   return `<div class="c row" onclick="clgDet('${c.id}')"><b>${esc(c.name)}</b>${c.status=='inactive'?' <span class="chip inactive">hidden</span>':''}
   <small>${esc(c.location||'')}${c.location?' · ':''}${ks.length} course${clgS(ks.length)}${CL.sql?' · '+st+' student'+clgS(st):''}</small>${hit.length?`<small>Course: ${hit.map(esc).join(', ')}</small>`:''}</div>`}).join('')
   ||`<div class="c">${CL.cs.length?'No college found here. Try “All” or another word.':'No college yet. Tap “＋ Add colleges”.'}</div>`)}

/* ---------------- add many colleges ---------------- */
function clgMany(){page(`<h3>Add colleges</h3><div class="c"><small>Write one college name on each line. You can paste a whole list. A name that is already in the list is skipped. Add the place and the courses afterwards by tapping the college.</small>
 <label style="margin-top:10px">College names (one on each line)</label><textarea id="cm_t" rows="10" placeholder="Govt. Nursing College&#10;ABC Institute of Medical Sciences"></textarea>
 <button class="a" id="cm_b" onclick="clgManySave()">Add colleges</button><p id="cm_m"></p></div>`,null,0,'clgList()')}
async function clgManySave(){const t=$('#cm_t').value,m=$('#cm_m');
 if(!t.trim()){m.className='err';m.textContent='Write at least one college name.';return}
 $('#cm_b').disabled=true;m.className='';m.style.color='';m.textContent='Saving…';
 try{const r=await q(sb.rpc('clg_add_many',{p_text:t}));await clgLoad();
  m.className='';m.style.color='#0a7d3b';m.textContent='Added '+r.added+'.'+(r.skipped?' Already in the list (skipped): '+r.skipped+'.':'')+(r.bad?' Not added (name too short or too long): '+r.bad+'.':'');
  $('#cm_t').value='';$('#cm_b').disabled=false;$('#cm_b').insertAdjacentHTML('afterend','<button class="s" style="margin-left:8px" onclick="clgList()">See the college list</button>')}
 catch(e){$('#cm_b').disabled=false;m.className='err';m.style.color='';m.textContent=clgMiss(e)?clgNeed:e.message}}

/* ---------------- one college + its courses ---------------- */
function clgMsgHtml(){const m=CL.msg;CL.msg=null;return m?`<div class="c" style="${m.ok?'background:#d6f5df':'background:#ffd9d9'}"><small style="color:${m.ok?'#0a7d3b':'#c00'};font-size:13px">${esc(m.t)}</small></div>`:''}
const clgKRow=k=>{const n=CL.nk[k.id]||0;return `<div class="c"><b>${esc(k.name)}</b>${k.status=='inactive'?' <span class="chip inactive">hidden</span>':''}<small>${k.duration_years} year${clgS(k.duration_years)}${CL.sql?' · '+n+' student'+clgS(n):''}</small>
 <div class="clg-b3"><button class="s" onclick="clgKEdit('${k.id}')">Edit</button><button class="s" onclick="clgKHide('${k.id}',${k.status=='active'})">${k.status=='active'?'Hide':'Show'}</button><button class="s clg-del" onclick="clgKDel('${k.id}')">Delete</button></div></div>`};
const clgKForm=k=>{const d=CL.kd&&CL.kd.id==k.id?CL.kd:{n:k.name,y:k.duration_years};return `<div class="c" style="border:2px solid var(--y)"><b>Edit course</b><label style="margin-top:8px">Course name</label><input id="ke_n" value="${esc(d.n)}"><label>Duration (years, 1 to 10)</label><input id="ke_y" type="number" min="1" max="10" value="${esc(d.y)}">
 <small style="margin-bottom:8px">Changing the years does not change fees already created for students.</small><div class="g"><button class="a" onclick="clgKSave('${k.id}')">Save course</button><button class="s" onclick="CL.ke='';CL.kd=null;clgDet('${k.college_id}')">Cancel</button></div></div>`};
function clgDet(id){const c=CL.cs.find(x=>x.id==id);if(!c){clgList();return}const ks=clgKs(id),st=CL.nc[id]||0,hid=c.status=='inactive',hadMsg=!!CL.msg;
 page(`<h3>${esc(c.name)}${hid?' <span class="chip inactive">hidden</span>':''}</h3>${clgMsgHtml()}
 <div class="c"><b>College details</b><label style="margin-top:8px">College name</label><input id="ce_n" value="${esc(c.name)}"><label>Place (optional)</label><input id="ce_l" value="${esc(c.location||'')}">
  <button class="a" onclick="clgSave('${id}')">Save changes</button><p id="ce_m"></p>
  <div class="g"><button class="s" onclick="clgHide('${id}',${!hid})">${hid?'Show this college again':'Hide this college'}</button><button class="s clg-del" onclick="clgDel('${id}')">Delete this college</button></div>
  <small style="margin-top:8px">${CL.sql?st+' student'+clgS(st)+' · ':''}A hidden college stays on its students’ records but no longer appears when you add a new student. A college can be deleted only when no student is linked to it.</small></div>
 <h3>Courses (${ks.length})</h3>${ks.map(k=>CL.ke==k.id?clgKForm(k):clgKRow(k)).join('')||'<div class="c">No courses yet. Add them below.</div>'}
 <div class="c"><b>＋ Add courses</b><small>Write one course on each line. To set the years, write them after a comma, for example: BSc Nursing, 4. A line without years gets the number below.</small>
  <label style="margin-top:8px">Courses (one on each line)</label><textarea id="ka_t" rows="6" placeholder="BSc Nursing, 4&#10;GNM, 3"></textarea>
  <label>Years when not written (1 to 10)</label><input id="ka_y" type="number" min="1" max="10" value="4">
  <button class="a" onclick="clgKAdd('${id}')">Add courses</button><p id="ka_m"></p></div>`,null,0,'clgList()');if(hadMsg)window.scrollTo(0,0)}   /* the notice is at the top: show it */

/* ---------------- actions ---------------- */
const clgRe=async(id,t,ok)=>{await clgLoad();CL.msg=t?{t,ok:ok!==false}:null;if(id)clgDet(id);else clgList()};
const clgFail=(id,e)=>{CL.msg={t:clgMiss(e)?clgNeed:(/duplicate|unique/i.test(e.message)?'That name already exists.':e.message),ok:false};if(id)clgDet(id);else clgList()};
async function clgSave(id){const n=$('#ce_n').value.replace(/\s+/g,' ').trim(),l=$('#ce_l').value.replace(/\s+/g,' ').trim(),m=$('#ce_m');
 if(n.length<2){m.className='err';m.textContent='Write the college name.';return}
 if(CL.cs.some(c=>c.id!=id&&clgNorm(c.name)==clgNorm(n))){m.className='err';m.textContent='Another college already has this name.';return}
 m.className='';m.style.color='';m.textContent='Saving…';
 try{await q(sb.from('colleges').update({name:n,location:l||null}).eq('id',id));await clgRe(id,'Saved ✔')}catch(e){clgFail(id,e)}}
async function clgHide(id,hide){try{await q(sb.from('colleges').update({status:hide?'inactive':'active'}).eq('id',id));await clgRe(id,hide?'Hidden. It no longer appears when you add a new student.':'Shown again.')}catch(e){clgFail(id,e)}}
async function clgDel(id){const c=CL.cs.find(x=>x.id==id),k=clgKs(id).length;
 if(!confirm('Delete '+c.name+'?'+(k?'\n\nIts '+k+' course'+clgS(k)+' will be deleted too.':'')+'\n\nThis cannot be undone. If students are linked, nothing is deleted and you can hide it instead.'))return;
 try{await q(sb.rpc('clg_delete_college',{p_id:id}));await clgLoad();clgList();toast('College deleted')}catch(e){clgFail(id,e)}}
async function clgKAdd(id){const t=$('#ka_t').value,y=+$('#ka_y').value,m=$('#ka_m');
 if(!t.trim()){m.className='err';m.textContent='Write at least one course.';return}
 if(!(y>=1&&y<=10)){m.className='err';m.textContent='Years must be between 1 and 10.';return}
 m.className='';m.style.color='';m.textContent='Saving…';
 try{const r=await q(sb.rpc('clg_add_courses',{p_college:id,p_text:t,p_years:y}));
  await clgRe(id,'Added '+r.added+'.'+(r.skipped?' Already there (skipped): '+r.skipped+'.':'')+(r.bad?' Not added (name or years not valid): '+r.bad+'.':''),r.added>0||!r.bad)}catch(e){clgFail(id,e)}}
function clgKEdit(kid){const k=CL.ks.find(x=>x.id==kid);CL.ke=kid;CL.kd=null;clgDet(k.college_id)}
async function clgKSave(kid){const k=CL.ks.find(x=>x.id==kid),n=$('#ke_n').value.replace(/\s+/g,' ').trim(),y=+$('#ke_y').value;CL.kd={id:kid,n:$('#ke_n').value,y:$('#ke_y').value};
 if(n.length<2){CL.msg={t:'Write the course name.',ok:false};clgDet(k.college_id);return}
 if(!(Number.isInteger(y)&&y>=1&&y<=10)){CL.msg={t:'Years must be a whole number between 1 and 10.',ok:false};clgDet(k.college_id);return}
 if(CL.ks.some(x=>x.id!=kid&&x.college_id==k.college_id&&clgNorm(x.name)==clgNorm(n))){CL.msg={t:'This college already has a course with this name.',ok:false};clgDet(k.college_id);return}
 try{await q(sb.from('courses').update({name:n,duration_years:y}).eq('id',kid));CL.ke='';CL.kd=null;await clgRe(k.college_id,'Course saved ✔')}catch(e){clgFail(k.college_id,e)}}
async function clgKHide(kid,hide){const k=CL.ks.find(x=>x.id==kid);try{await q(sb.from('courses').update({status:hide?'inactive':'active'}).eq('id',kid));await clgRe(k.college_id,hide?'Course hidden.':'Course shown again.')}catch(e){clgFail(k.college_id,e)}}
async function clgKDel(kid){const k=CL.ks.find(x=>x.id==kid);
 if(!confirm('Delete the course '+k.name+'?\n\nThis cannot be undone. If students are linked, nothing is deleted and you can hide it instead.'))return;
 try{await q(sb.rpc('clg_delete_course',{p_id:kid}));await clgRe(k.college_id,'Course deleted.')}catch(e){clgFail(k.college_id,e)}}
