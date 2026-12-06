/* Phase A: add-student flow, college fee presets, students list/search/edit */
const EX=[];
let W={s:1,d:{}},SL=[],BK="cd(CID)";
const S1=[{n:'name',l:'Student name'},{n:'phone',l:'Phone'},{n:'email',l:'Email',opt:1},{n:'dob',l:'Date of birth',t:'date',opt:1},{n:'address',l:'Address',opt:1},{n:'father',l:"Father's name",opt:1},{n:'mother',l:"Mother's name",opt:1}];
const S2=()=>[{n:'course',l:'College – Course',o:CO(),srch:1},{n:'year',l:'Admission year',t:'number',d:new Date().getFullYear()},{n:'agent',l:'Agent name (optional)',o:[['','No agent']].concat(LS.d.filter(d=>d.type=='agent'&&d.status!='inactive').map(d=>[d.id,d.name])),opt:1},{n:'aamt',l:'Agent committed amount ₹ (for this student)',t:'number',opt:1},{n:'dealer',l:'Dealer name (Direct = no dealer)',o:LS.d.filter(d=>d.type!='agent'&&d.status!='inactive').sort((a,b)=>(b.type=='direct')-(a.type=='direct')).map(d=>[d.id,d.name])},{n:'damt',l:'Dealer committed amount ₹ (for this student)',t:'number',opt:1},{n:'loan',l:'Education loan',o:[['no','Not required'],['yes','Required']]}];
async function run2(f){try{await f()}catch(e){document.querySelectorAll('#wz button').forEach(b=>b.disabled=false);const m=$('#wm');if(m){m.className='err';m.style.color='';m.textContent=isNet(e)?NETMSG:e.message}else alert(isNet(e)?NETMSG:e.message)}}
const rdF=fs=>{const o={};for(const f of fs){o[f.n]=$('#f_'+f.n).value.trim();if(!f.opt&&!o[f.n])throw new Error('Fill: '+f.l)}return o};
function feeFields(c,tp,pre){const k=LS.k.find(x=>x.id==c),g=(y,t)=>{const r=tp.find(x=>x.year_number==y&&x.fee_category==t);return r?r.amount:''};let h='';
 const row=(a,b,v,id,idr)=>`<div class="g"><div><label>${a}</label><input id="${id}" type="number" value="${v}"></div>${pre?'':`<div><label>${b}</label><input id="${idr}" type="number"></div>`}</div>`;
 for(let y=1;y<=k.duration_years;y++)h+=row('Year '+y+' fee ₹','Year '+y+' scholarship/deduction ₹',g(y,'tuition'),'t'+y,'r'+y);
 EX.forEach(e=>h+=row(e+' fee ₹ (optional)',e+' deduction ₹',g(1,e),'x_'+e,'xr_'+e));return h}
async function wizStart(){await run(async()=>{LLT=0;await loadLists();W={s:1,d:{}};wiz()})}   /* always the newest colleges and courses */
async function wizRefresh(){await run2(async()=>{Object.assign(W.d,rdF(S2()));LLT=0;await loadLists();wiz()})}
function wiz(){const s=W.s,f=s==1?S1:S2();let b;
 if(s<3)b=f.map(x=>fld(Object.assign({},x,{d:W.d[x.n]!==undefined?W.d[x.n]:x.d}))).join('');
 else if(s==3)b=feeFields(W.d.course,W.tp)+`<label>Year-1 due date</label><input id="due" type="date" value="${W.d.due||T()}"><label>Save these fees as preset for this course?</label><select id="preset"><option value="no">No</option><option value="yes">Yes</option></select>`;
 else b=review();
 if(s==2){const nc=LS.c.filter(c=>!LS.k.some(k=>k.college_id==c.id));b+=`<small>${LS.k.length} course${LS.k.length==1?'':'s'} in ${LS.c.length-nc.length} college${LS.c.length-nc.length==1?'':'s'}. </small><button class="s" onclick="wizRefresh()">Refresh list</button>`+(nc.length?`<div class="c"><small>Not in the list because they have no course yet: <b>${nc.map(c=>esc(c.name)).join(', ')}</b>. Add the course in Admin → Colleges and courses, then press Refresh list.</small></div>`:'')}
 page(`<h3>Add student · Step ${s} of 4</h3><div class="c" id="wz">${b}<p id="wm" class="err"></p>${s>1?'<button class="s" onclick="W.s--;wiz()">← Back</button> ':''}<button class="a" onclick="${s==4?'wizSave()':'wizNext()'}">${s==4?'Save student':'Next →'}</button></div>`,null,0,"go('adm')")}
async function wizNext(){await run2(async()=>{const s=W.s;
 if(s<3)Object.assign(W.d,rdF(s==1?S1:S2()));
 if(s==2)W.tp=await q(sb.from('college_fee_templates').select('*').eq('course_id',W.d.course));
 if(s==3){W.d.fee={};document.querySelectorAll('#wz input,#wz select').forEach(e=>W.d.fee[e.id]=e.value);W.d.due=W.d.fee.due||T();W.d.preset=W.d.fee.preset;if(!Object.keys(W.d.fee).some(k=>k[0]=='t'&&+W.d.fee[k]>0))throw new Error('Enter at least one year fee')}
 W.s++;wiz()})}
function review(){const d=W.d,F=d.fee,k=LS.k.find(x=>x.id==d.course),dl=LS.d.find(x=>x.id==d.dealer),n=id=>+(F[id]||0);let h='',tot=0;
 for(let y=1;y<=k.duration_years;y++){const p=n('t'+y)-n('r'+y);tot+=p;h+=`<tr><td>Year ${y}<td>${inr(n('t'+y))}<td>${inr(n('r'+y))}<td>${inr(p)}`}
 EX.forEach(c=>{if(n('x_'+c))h+=`<tr><td>${c}<td>${inr(n('x_'+c))}<td>${inr(n('xr_'+c))}<td>${inr(n('x_'+c)-n('xr_'+c))}`});
 return `<b>${esc(d.name)}</b> · ${esc(d.phone)}<br><small>${esc(CO().find(c=>c[0]==d.course)[1])} · ${esc(d.year)} · ${esc(dl.name)} · Loan: ${d.loan}${d.agent?' · Agent '+esc((LS.d.find(x=>x.id==d.agent)||{}).name)+' '+inr(d.aamt):''}${+d.damt?' · Dealer committed '+inr(d.damt):''}</small><div class="w"><table><tr><th>Fee<th>Amount<th>Deduction<th>Payable</tr>${h}</table></div><p><b>Tuition payable: ${inr(tot)}</b></p>`}
async function wizSave(){await run2(async()=>{const m=$('#wm');m.className='';m.textContent='Saving...';document.querySelectorAll('#wz button').forEach(b=>b.disabled=true);
 const d=W.d,k=LS.k.find(x=>x.id==d.course),dl=LS.d.find(x=>x.id==d.dealer),F=d.fee,n=id=>+(F[id]||0);
 const [s]=await q(sb.from('students').insert({student_code:'ACZ-'+Date.now().toString().slice(-6),full_name:d.name,phone:d.phone,email:d.email||null,dob:d.dob||null,address:d.address||null,father_name:d.father||null,mother_name:d.mother||null}).select('id'));
 const [a]=await q(sb.from('admissions').insert({student_id:s.id,college_id:k.college_id,course_id:k.id,admission_year:+d.year,dealer_id:d.dealer,agent_id:d.agent||null,status:'confirmed',loan_required:d.loan=='yes'}).select('id'));
 const it=[];let tot=0;
 for(let y=1;y<=k.duration_years;y++){if(!n('t'+y))continue;const dd=new Date(d.due);dd.setFullYear(dd.getFullYear()+y-1);const red=Math.min(n('r'+y),n('t'+y));tot+=n('t'+y)-red;it.push({admission_id:a.id,year_number:y,fee_category:'tuition',scheduled_amount:n('t'+y),approved_reduction:red,due_date:dd.toISOString().slice(0,10)})}
 EX.forEach(c=>{if(n('x_'+c))it.push({admission_id:a.id,year_number:1,fee_category:c,scheduled_amount:n('x_'+c),approved_reduction:Math.min(n('xr_'+c),n('x_'+c)),due_date:d.due})});
 await q(sb.from('student_fee_items').insert(it));
 await q(sb.from('college_settlements').insert({admission_id:a.id,payable_amount:tot,basis_note:'Full fee (edit if college settles differently)'}));
 if(d.agent&&+d.aamt>0)await q(sb.from('commission_agreements').insert({dealer_id:d.agent,admission_id:a.id,payer:'academiczz',commitment_amount:+d.aamt,status:'approved'}));
 if(+d.damt>0)await q(sb.from('commission_agreements').insert({dealer_id:d.dealer,admission_id:a.id,payer:'dealer',commitment_amount:+d.damt,status:'approved'}));
 if(d.preset=='yes')await savePreset(k.id,F);
 page(`<div class="c"><b>Saved ✔</b><br>${esc(d.name)} added. Shows on all pages now.</div><button class="a" onclick="wizStart()">＋ Add another</button> <button class="s" onclick="go('stu')">Students</button>`,null,0,"go('adm')")})}
/* ---- college fee preset ---- */
async function presetOpen(){await run(async()=>{LLT=0;await loadLists();SELSRC.pc=[['','Select…']].concat(CO());page(`<h3>College fee preset</h3><div class="c" id="wz"><label>College – Course</label><input id="fs_pc" placeholder="Type to search…" oninput="selSearch('pc',this.value)" autocomplete="off"><select id="pc" onchange="presetLoad()"><option value="">Select…</option>${CO().map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><div id="pf"></div><p id="wm" class="err"></p></div>`,null,0,"go('adm')")})}
async function presetLoad(){await run2(async()=>{const c=$('#pc').value;if(!c){$('#pf').innerHTML='';return}const tp=await q(sb.from('college_fee_templates').select('*').eq('course_id',c));$('#pf').innerHTML=feeFields(c,tp,1)+'<button class="a" onclick="presetSave()">Save preset</button>'})}
async function presetSave(){await run2(async()=>{const c=$('#pc').value,F={};document.querySelectorAll('#pf input').forEach(e=>F[e.id]=e.value);await savePreset(c,F);const m=$('#wm');m.className='';m.style.color='#0a7d3b';m.textContent='Preset saved ✔'})}
async function savePreset(c,F){const k=LS.k.find(x=>x.id==c),rows=[];for(let y=1;y<=k.duration_years;y++)if(+F['t'+y]>0)rows.push({course_id:c,year_number:y,fee_category:'tuition',amount:+F['t'+y]});EX.forEach(e=>{if(+F['x_'+e]>0)rows.push({course_id:c,year_number:1,fee_category:e,amount:+F['x_'+e]})});if(rows.length)await q(sb.from('college_fee_templates').upsert(rows,{onConflict:'course_id,year_number,fee_category'}))}
/* ---- students: list, search, details, edit ---- */
const stRows=a=>a.map(x=>`<div class="c row" onclick="stDet('${x.id}')"><b>${esc(x.full_name)}</b><small>${esc(x.student_code)} · ${esc(x.phone||'')}</small></div>`).join('')||'<div class="c">No students found</div>';
async function stuPage(){SL=await q(sb.from('students').select('*').order('created_at',{ascending:false}));return `<input id="sq" placeholder="Search name / phone / code" onkeyup="stList()"><div id="stl">${stRows(SL)}</div>`}
function stList(){const t=$('#sq').value.toLowerCase();$('#stl').innerHTML=stRows(SL.filter(x=>(x.full_name+(x.phone||'')+x.student_code).toLowerCase().includes(t)))}
function stDet(id){const x=SL.find(s=>s.id==id),ad=ROWS.filter(r=>r.student_id==id);BK="stDet('"+id+"')";
 page(`<h3>${esc(x.full_name)}</h3><div class="c"><small>Code</small>${esc(x.student_code)}<small>Phone</small>${esc(x.phone)}<small>Email</small>${esc(x.email)}<small>Date of birth</small>${dt(x.dob)}<small>Address</small>${esc(x.address)}<small>Father</small>${esc(x.father_name)}<small>Mother</small>${esc(x.mother_name)}</div><button class="s" onclick="stEdit('${id}')">Edit details</button><h3>Admissions</h3>${ad.map(r=>`<div class="c row" onclick="acct('${r.admission_id}')"><b>${esc(r.college_name)}</b> · ${esc(r.course_name)} ${chip(r.status)}<small>Source: ${esc(r.dealer_name)}</small></div>`).join('')||'<div class="c">No admission</div>'}`,null,0,"go('stu')")}
const SE=[['full_name','Student name'],['phone','Phone'],['email','Email'],['dob','Date of birth','date'],['address','Address'],['father_name',"Father's name"],['mother_name',"Mother's name"]];
function stEdit(id){const x=SL.find(s=>s.id==id);page(`<h3>Edit student</h3><div class="c">${SE.map(f=>fld({n:f[0],l:f[1],t:f[2],d:x[f[0]]||''})).join('')}<p id="wm" class="err"></p><button class="a" onclick="stSave('${id}')">Save</button></div>`,null,0,`stDet('${id}')`)}
async function stSave(id){await run2(async()=>{const o={};SE.forEach(f=>{const v=$('#f_'+f[0]).value.trim();o[f[0]]=v||null});if(!o.full_name)throw new Error('Name is required');await q(sb.from('students').update(o).eq('id',id));go('stu')})}
