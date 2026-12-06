/* Update 30 - HR / Accounts role and Staff profile (needs SQL 55).
   HR / Accounts sees: Overview (counts), Students (college, documents, fee balance, add a fee payment), Overdue fees, Staff profiles.
   HR never sees agent pay, dealer collections, commission deals, the Overview profit or leads (the database blocks them).
   Admin and CEO get the same "Staff" tab (under Administration). Only the CEO sees or changes the CEO's profile. */
const HRT=[['hov','Overview'],['bday','Birthdays'],['hstu','Students'],['hld','Leads'],['hdue','Overdue fees'],['hatt','Attendance'],['pay','Payroll'],['inc','Incentive'],['pex','Probation & Exit'],['oex','Expenses'],['odoc','Documents'],['rep','Reports'],['hst','Staff']];
const HRX={stu:null,staff:null,f:{q:'',c:''},n:40,pay:null,sel:null,sq:'',sn:0};
NT.hr={hov:hrOv,hstu:()=>hrStuPage('all'),hdue:()=>hrStuPage('due'),hst:hrStaff};
NT.admin.hst=NT.ceo.hst=hrStaff;
const hrMissing=e=>/PGRST202|42883|schema cache|does not exist|Could not find/i.test(String((e&&(e.code||''))+' '+(e&&e.message||'')));
const HR_ROLE={telecaller:'Telecaller',hr:'HR / Accounts',admin:'Admin',ceo:'CEO'};
const HR_EMP={active:'Active',probation:'On probation',notice:'Serving notice',exited:'Exited'};
const HR_PRB={none:'Not on probation',on_probation:'On probation',confirmed:'Confirmed',ended:'Probation ended'};
async function hrLoadStu(){const r=await sb.rpc('hr_students');if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED55'),{need:1});throw netErr(r.error)}
 HRX.stu=(r.data||[]).map(x=>({...x,payable:+x.payable,paid:+x.paid,balance:+x.balance,overdue:+x.overdue}))}
async function hrLoadStaff(){const r=await sb.rpc('staff_list');if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED55'),{need:1});throw netErr(r.error)}
 const dr=await sb.from('staff_profiles').select('user_id,dob'),dm=new Map(((dr.error?[]:dr.data)||[]).map(x=>[x.user_id,x.dob]));
 HRX.staff=(r.data||[]).map(x=>({...x,monthly_salary:x.monthly_salary==null?null:+x.monthly_salary,dob:dm.get(x.user_id)||null}))}
const hrLive=a=>!['cancelled','withdrawn'].includes(a.status);
const hrChip=s=>`<span class="chip ${esc(s)}">${esc(String(s||'').replace(/_/g,' '))}</span>`;

/* ---------------- Overview ---------------- */
async function hrOv(){
 try{await Promise.all([hrLoadStu(),hrLoadStaff()])}catch(e){if(e.need){page(need(55),tabsFor(),TAB);return}throw e}
 let rq=0;try{const r=await sb.rpc('att_requests_list');if(!r.error)rq=(r.data||[]).filter(x=>x.status=='pending'&&x.user_id!=me.id).length}catch(e){}
 let bt=null;try{const r=await sb.rpc('birthdays_upcoming',{p_days:7});if(!r.error)bt=r.data||[]}catch(e){}
 let lq=0;try{const r=await sb.rpc('leave_list');if(!r.error)lq=(r.data||[]).filter(x=>x.status=='pending'&&x.user_id!=me.id).length}catch(e){}
 const S=HRX.stu.filter(hrLive),P=HRX.staff,act=P.filter(p=>p.login_status=='active'&&p.employment_status!='exited');
 const od=S.filter(a=>a.overdue>0),prob=act.filter(p=>p.employment_status=='probation'||p.probation_status=='on_probation'),
  inc=act.filter(p=>!p.joining_date||p.monthly_salary==null),docs=S.filter(a=>a.docs_pending>0);
 const byC={};S.forEach(a=>{(byC[a.college]=byC[a.college]||{n:0,od:0}).n++;if(a.overdue>0)byC[a.college].od++});
 const cl=Object.entries(byC).sort((a,b)=>b[1].n-a[1].n||a[0].localeCompare(b[0]));HRX.cl=cl.map(x=>x[0]);
 const hp=typeof hrPendingHtml=='function'?await hrPendingHtml():'';
 page(`<h3>HR / Accounts</h3>${typeof leCard=='function'?leCard():''}<div class="g">${card('Staff (active)',act.length)}${card('On probation',prob.length)}${card('Staff profiles to complete',inc.length)}${card('Admitted students',S.length)}${card('Students with overdue fees',od.length)}${card('Students with documents pending',docs.length)}${card('Attendance requests waiting',rq)}${card('Leave requests waiting',lq)}${bt?card('Birthdays today / next 7 days',bt.filter(x=>x.days_until==0).length+' / '+bt.length):''}</div>
 <div class="c"><b>Items pending for HR</b><small>${inc.length?`<a href="#" onclick="HRX.sq='';go('hst');return false">${inc.length} staff profile${inc.length==1?'':'s'} without a joining date or salary</a><br>`:''}${od.length?`<a href="#" onclick="go('hdue');return false">${od.length} student${od.length==1?'':'s'} with overdue fees (${inr(od.reduce((a,b)=>a+b.overdue,0))})</a><br>`:''}${lq?`<a href="#" onclick="HA.seg='leave';go('hatt');return false">${lq} leave request${lq==1?'':'s'} waiting</a><br>`:''}${rq?`<a href="#" onclick="HA.seg='req';go('hatt');return false">${rq} manual attendance request${rq==1?'':'s'} waiting</a><br>`:''}${docs.length?`<a href="#" onclick="go('hstu');return false">${docs.length} student${docs.length==1?'':'s'} with documents waiting for verification</a>`:''}${hp?(inc.length||od.length||docs.length||rq||lq?'<br>':'')+hp:''}${!inc.length&&!od.length&&!docs.length&&!rq&&!lq&&!hp?'Nothing is pending.':''}</small></div>
 <h3>Students by college</h3>${cl.length?cl.map(([n,v],i)=>`<div class="c row" onclick="hrCollege(${i})"><b>${esc(n)}</b><small>${v.n} student${v.n==1?'':'s'}${v.od?' · <b>'+v.od+' with overdue fees</b>':''}</small></div>`).join(''):'<div class="c"><small>No students yet.</small></div>'}
 <div class="c"><small>Payroll and incentive will appear here as they are added.</small></div>`,tabsFor(),TAB)}

/* ---------------- Students and Overdue fees ---------------- */
function hrCollege(i){HRX.f={q:'',c:(HRX.cl||[])[i]||''};HRX.n=40;go('hstu')}
async function hrStuPage(mode){
 try{await hrLoadStu()}catch(e){if(e.need){page(need(55),tabsFor(),TAB);return}throw e}
 hrStuDraw(mode)}
function hrStuDraw(mode){mode=mode||(TAB=='hdue'?'due':'all');
 const cs=[...new Set(HRX.stu.filter(hrLive).map(a=>a.college))].sort();
 page(`<h3>${mode=='due'?'Overdue fees':'Students'}</h3><div class="c"><small>${mode=='due'?'Students whose fee date has passed and who still owe money.':'Admission college, documents and fee balance. You can add a student fee payment here.'}</small>
 <label for="hq">Search</label><input id="hq" placeholder="Name, code, phone or college" value="${esc(HRX.f.q)}" oninput="HRX.f.q=this.value;HRX.n=40;hrStuRows('${mode}')">
 <label for="hc">College</label><select id="hc" onchange="HRX.f.c=this.value;HRX.n=40;hrStuRows('${mode}')"><option value="">All colleges</option>${cs.map(c=>`<option value="${esc(c)}"${HRX.f.c==c?' selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <small id="hn"></small><div id="hl"></div>`,tabsFor(),TAB);hrStuRows(mode)}
function hrStuRows(mode){const f=HRX.f,t=f.q.trim().toLowerCase();
 let L=HRX.stu.filter(hrLive).filter(a=>(!f.c||a.college==f.c)&&(!t||[a.student_name,a.student_code,a.phone,a.college,a.course].join(' ').toLowerCase().includes(t)));
 if(mode=='due')L=L.filter(a=>a.overdue>0).sort((a,b)=>b.overdue-a.overdue);
 const tot=L.reduce((a,b)=>a+(mode=='due'?b.overdue:b.balance),0);
 $('#hn').textContent=L.length+' student'+(L.length==1?'':'s')+(L.length?' · '+(mode=='due'?'overdue ':'pending ')+inr(tot):'');
 $('#hl').innerHTML=(L.length?L.slice(0,HRX.n).map(a=>hrStuCard(a,mode)).join('')+(L.length>HRX.n?`<button class="s" onclick="HRX.n+=40;hrStuRows('${mode}')">Show more (${L.length-HRX.n} more)</button>`:''):'<div class="c"><small>'+(mode=='due'?'No overdue fees. ✔':'No student found.')+'</small></div>')}
function hrStuCard(a,mode){const open=HRX.pay==a.admission_id;
 return `<div class="c"><b>${esc(a.student_name)}</b> <small>${esc(a.student_code)}</small> ${hrChip(a.status)}
 <small>${esc(a.college)} · ${esc(a.course)} · Year ${a.current_year}${a.phone?' · '+esc(a.phone):''}</small>
 <small>Documents: ${a.docs_verified} verified${a.docs_pending?' · <b>'+a.docs_pending+' waiting</b>':''}</small>
 <small>Fee ${inr(a.payable)} · Paid ${inr(a.paid)} · <b>Pending ${inr(a.balance)}</b>${a.overdue>0?' · <span class="err">Overdue '+inr(a.overdue)+'</span>':''}</small>
 ${a.balance>0?(open?hrPayForm(a,mode):`<button class="s" onclick="HRX.pay='${esc(a.admission_id)}';hrStuRows('${mode}')">＋ Add payment</button>`):''}</div>`}
const hrPayForm=(a,mode)=>`<div class="c" style="margin:8px 0 0"><b>Add payment</b><div class="g"><input id="hp_a" type="number" inputmode="decimal" min="1" placeholder="Amount ₹"><input id="hp_d" type="date" value="${T()}"></div>
 <select id="hp_m"><option>UPI</option><option>Bank</option><option>Cash</option></select><input id="hp_r" placeholder="Reference (optional)" maxlength="80"><input id="hp_n" placeholder="Note (optional)" maxlength="300">
 <p id="hp_e" class="err"></p><button class="a" onclick="hrPaySave('${esc(a.admission_id)}','${mode}')">Save payment</button> <button class="s" onclick="HRX.pay=null;hrStuRows('${mode}')">Cancel</button></div>`;
async function hrPaySave(id,mode){const e=$('#hp_e');e.textContent='';const amt=+$('#hp_a').value,d=$('#hp_d').value;
 if(!(amt>0)){e.textContent='Write the amount.';return}if(!d){e.textContent='Choose the date.';return}
 const b=document.querySelector('#hl .a');if(b)b.disabled=true;
 try{const r=await sb.rpc('hr_student_pay',{p_admission:id,p_amount:amt,p_date:d,p_method:$('#hp_m').value,p_reference:$('#hp_r').value,p_notes:$('#hp_n').value});
  if(r.error)throw netErr(r.error);HRX.pay=null;toast('Payment saved ✔');await hrLoadStu();hrStuRows(mode)}
 catch(x){if(b)b.disabled=false;e.textContent=isNet(x)?NETMSG:(x.message||'Could not save.')}}

/* ---------------- Staff profiles ---------------- */
async function hrStaff(){
 try{await hrLoadStaff()}catch(e){if(e.need){page(need(55),tabsFor(),TAB);return}throw e}
 if(HRX.sel&&!HRX.staff.some(p=>p.user_id==HRX.sel))HRX.sel=null;
 hrStaffDraw()}
function hrStaffDraw(){if(HRX.sel)return hrStaffOne();
 const P=HRX.staff,act=P.filter(p=>p.login_status=='active'&&p.employment_status!='exited');
 page(`<h3>Staff</h3><div class="g">${card('Active',act.length)}${card('On probation',act.filter(p=>p.employment_status=='probation'||p.probation_status=='on_probation').length)}</div>
 <div class="c"><small>Staff logins are made in <b>Users</b> (Admin or CEO). Open a person to write the profile: designation, joining date, salary, company SIM and WhatsApp Business number. Salary is visible only to Admin, CEO, HR and the person.</small>
 <label for="sq">Search</label><input id="sq" placeholder="Name, designation or role" value="${esc(HRX.sq)}" oninput="HRX.sq=this.value;HRX.sn=0;hrStaffRows()"></div><div id="sl"></div>`,tabsFor(),TAB);hrStaffRows()}
function hrStaffRows(){const t=HRX.sq.trim().toLowerCase();
 const L=HRX.staff.filter(p=>!t||[p.full_name,p.designation,HR_ROLE[p.role],p.phone].join(' ').toLowerCase().includes(t));
 $('#sl').innerHTML=L.length?L.map(p=>`<div class="c row" onclick="HRX.sel='${esc(p.user_id)}';hrStaffDraw();window.scrollTo(0,0)"><b>${esc(p.full_name)}</b> <span class="chip ${esc(p.role)}">${esc(HR_ROLE[p.role]||p.role)}</span> ${p.login_status=='active'?'':'<span class="chip usr-off">login disabled</span>'}${p.has_profile?'':' <span class="chip pending_verification">profile not written</span>'}
  <small>${esc([p.designation,p.has_profile?HR_EMP[p.employment_status]:null,p.joining_date?'Joined '+dt(p.joining_date):null].filter(Boolean).join(' · ')||'–')}</small></div>`).join(''):'<div class="c"><small>No staff found.</small></div>'}
function hrStaffOne(){const p=HRX.staff.find(x=>x.user_id==HRX.sel);if(!p){HRX.sel=null;return hrStaffDraw()}
 const o=(m,v)=>Object.keys(m).map(k=>`<option value="${k}"${v==k?' selected':''}>${m[k]}</option>`).join('');
 page(`<h3>${esc(p.full_name)}</h3><div class="c"><span class="chip ${esc(p.role)}">${esc(HR_ROLE[p.role]||p.role)}</span> ${p.login_status=='active'?'<span class="chip usr-on">login active</span>':'<span class="chip usr-off">login disabled</span>'}<small>Login phone: ${esc(p.phone||'–')}</small></div>
 <div class="c"><b>Staff profile</b>
 <label for="sp_des">Designation</label><input id="sp_des" maxlength="80" value="${esc(p.designation)}" placeholder="e.g. Admission Counsellor">
 <label for="sp_dob">Date of birth</label><input id="sp_dob" type="date" value="${esc(p.dob||'')}">
 <label for="sp_jd">Joining date</label><input id="sp_jd" type="date" value="${esc(p.joining_date||'')}">
 <label for="sp_es">Employment status</label><select id="sp_es">${o(HR_EMP,p.employment_status||'active')}</select>
 <label for="sp_ps">Probation status</label><select id="sp_ps">${o(HR_PRB,p.probation_status||'none')}</select>
 <div class="g"><div><label for="sp_pa">Probation start</label><input id="sp_pa" type="date" value="${esc(p.probation_start||'')}"></div><div><label for="sp_pb">Probation end</label><input id="sp_pb" type="date" value="${esc(p.probation_end||'')}"></div></div>
 <label for="sp_sal">Monthly salary ₹</label><input id="sp_sal" type="number" inputmode="decimal" min="0" value="${p.monthly_salary==null?'':p.monthly_salary}" placeholder="Leave empty if not decided">
 <label for="sp_sim">Company SIM number</label><input id="sp_sim" maxlength="20" inputmode="tel" value="${esc(p.company_sim)}">
 <label for="sp_wa">WhatsApp Business number</label><input id="sp_wa" maxlength="20" inputmode="tel" value="${esc(p.whatsapp_business)}">
 <label for="sp_ph">Contact phone</label><input id="sp_ph" maxlength="20" inputmode="tel" value="${esc(p.contact_phone)}">
 <label for="sp_em">Contact email</label><input id="sp_em" type="email" maxlength="120" value="${esc(p.contact_email)}">
 <label for="sp_ad">Address</label><textarea id="sp_ad" maxlength="300" rows="2">${esc(p.address)}</textarea>
 <label for="sp_nt">Notes</label><textarea id="sp_nt" maxlength="1000" rows="3">${esc(p.notes)}</textarea>
 <p id="sp_e" class="err"></p><button class="a" onclick="hrStaffSave('${esc(p.user_id)}')">Save profile</button> <button class="s" onclick="HRX.sel=null;hrStaffDraw()">Close</button></div>`,tabsFor(),TAB,'HRX.sel=null;hrStaffDraw()')}
async function hrStaffSave(id){const p0=HRX.staff.find(x=>x.user_id==id)||{},e=$('#sp_e');e.textContent='';const v=k=>$('#sp_'+k).value,sal=v('sal').trim();
 if(sal!==''&&!(+sal>=0&&+sal<=9999999)){e.textContent='Write a salary between 0 and 99,99,999.';return}
 const b=document.querySelector('.c .a');if(b)b.disabled=true;
 try{const r=await sb.rpc('staff_profile_save',{p_uid:id,p_designation:v('des'),p_joining:v('jd')||null,p_emp_status:v('es'),p_prob_status:v('ps'),p_prob_start:v('pa')||null,p_prob_end:v('pb')||null,
   p_salary:sal===''?null:+sal,p_sim:v('sim'),p_wa:v('wa'),p_phone:v('ph'),p_email:v('em'),p_address:v('ad'),p_notes:v('nt')});
  if(r.error)throw netErr(r.error);
  if((v('dob')||null)!==(p0.dob||null)){const d=await sb.rpc('staff_dob_save',{p_uid:id,p_dob:v('dob')||null});if(d.error&&!hrMissing(d.error))throw netErr(d.error)}
  toast('Saved ✔');await hrLoadStaff();HRX.sel=null;hrStaffDraw()}
 catch(x){if(b)b.disabled=false;e.textContent=isNet(x)?NETMSG:(x.message||'Could not save.')}}
