/* Update 34 - HR project, Phase 4: Payroll (needs SQL 59).
   Admin / CEO / HR: tab "Payroll" = monthly salary run, staff salaries (history, one-year step, last working day), slip settings.
   Telecaller: tab "My salary" (this month so far + own slips). HR also has "My salary" inside Payroll.
   The salary slip PDF is made in the phone / browser (no outside service). "Email / share" opens the phone's share sheet with the PDF attached
   (Gmail, Mail, WhatsApp...) and, on a computer, downloads the PDF and opens a ready e-mail. */
const PY={seg:'run',runs:[],det:null,staff:[],step:[],cfg:null,hist:{},open:null,mine:null,prev:null,msg:''};
NT.hr.pay=NT.admin.pay=NT.ceo.pay=pyPage;
NT.telecaller.sal=pyMinePage;
const pyCall=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED59'),{need:59});throw netErr(r.error)}return r.data};
const pyMon=m=>m?new Date(String(m).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'';
const pyD=d=>d?new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const pyRate=b=>(Number(b||0)/26).toFixed(2);
const pyIsMe=id=>me.role=='hr'&&id==me.id;
const pyFinished=()=>{const t=istToday(),y=+t.slice(0,4),m=+t.slice(5,7);const o=[];for(let i=1;i<=12;i++){let mm=m-i,yy=y;while(mm<1){mm+=12;yy--}o.push(yy+'-'+String(mm).padStart(2,'0')+'-01')}return o};
const pyCfgLoad=async()=>{if(PY.cfg)return PY.cfg;const r=await sb.from('payroll_settings').select('*').eq('id',1).maybeSingle();PY.cfg=r.data||{company_name:'Dr Guide'};return PY.cfg};
const pyFail=(e,fn)=>{if(e.need){page(need(59),tabsFor(),TAB);return true}return false};

/* ---------------- deduction lines (screen and PDF use the same rows) ---------------- */
function pyRows(l){const r=pyRate(l.base),R=[];
 if(+l.c_out)R.push(['Days before joining / after last day ('+l.out_days+' x Rs. '+r+')',-l.c_out]);
 if(+l.c_absent)R.push(['Absent without leave ('+l.absent_days+' day'+(l.absent_days==1?'':'s')+')',-l.c_absent]);
 if(+l.c_leave)R.push(['Unpaid leave ('+l.leave_unpaid_days+' day'+(l.leave_unpaid_days==1?'':'s')+')',-l.c_leave]);
 if(+l.c_half)R.push(['Half-days ('+l.half_days+')',-l.c_half]);
 if(+l.c_late)R.push(['Late cut ('+l.late_count+' Lates = '+l.late_cut_days+' day)',-l.c_late]);
 if(+l.sim_hold)R.push(['SIM deposit held (paid back when the SIM is returned)',-l.sim_hold]);
 return R}
const pyAdds=l=>{const A=[];if(+l.holiday_pay)A.push(['Sunday / holiday work, extra pay ('+l.holiday_days+' day'+(l.holiday_days==1?'':'s')+')',+l.holiday_pay]);if(+l.adj)A.push(['Adjustment'+(l.adj_note?': '+l.adj_note:''),+l.adj]);return A};
const pySigned=n=>(n<0?'- ':'+ ')+inr(Math.abs(n));

/* ---------------- Admin / CEO / HR page ---------------- */
async function pyPage(){
 try{const [r,s,st,c]=await Promise.all([pyCall('payroll_runs_list'),pyCall('payroll_staff'),pyCall('salary_step_due'),pyCfgLoad()]);PY.runs=r||[];PY.staff=s||[];PY.step=st||[];PY.cfg=c;
  if(PY.det)PY.det=await pyCall('payroll_run_get',{p_run:PY.det.run.id})}
 catch(e){if(pyFail(e))return;throw e}
 pyDraw()}
function pyDraw(){
 const segs=[['run','Salary run'],['staff','Staff salaries'],['cfg','Slip settings']].concat(me.role=='hr'?[['my','My salary']]:[]);
 const due=PY.runs.filter(r=>r.status=='final'&&+r.pending_n>0);
 const body=PY.seg=='run'?pyRunHtml():PY.seg=='staff'?pyStaffHtml():PY.seg=='cfg'?pyCfgHtml():pyMineHtml();
 page(`<h3>Payroll</h3>${due.length?`<div class="c"><b>Salary to pay</b>${due.map(r=>`<small>${esc(pyMon(r.month))}: ${r.pending_n} salar${r.pending_n==1?'y':'ies'}, ${inr(r.pending_net)} (pay date ${esc(pyD(r.pay_date))})</small>`).join('')}</div>`:''}
 <div class="atseg">${segs.map(x=>`<button class="${PY.seg==x[0]?'a':'s'}" onclick="pySeg('${x[0]}')">${x[1]}</button>`).join('')}</div>${PY.msg?`<div class="c"><small>${PY.msg}</small></div>`:''}${body}`,tabsFor(),TAB)}
async function pySeg(s){PY.seg=s;PY.msg='';PY.det=null;if(s=='my'){await pyMineLoad()}pyDraw()}

/* ----- salary run ----- */
function pyRunHtml(){if(PY.det)return pyDetHtml();const F=pyFinished();
 return `<div class="c"><b>Calculate a month</b><small>A month can be calculated after it has finished. You can recalculate as often as you like until you press Finalize.</small>
 <label for="py_m">Month</label><select id="py_m">${F.map(m=>`<option value="${m}">${esc(pyMon(m))}${PY.runs.some(r=>r.month==m)?' (already calculated)':''}</option>`).join('')}</select>
 <p id="py_e" class="err"></p><button class="a" onclick="pyGen()">Calculate salary</button></div>
 <h3>Salary runs</h3>${PY.runs.map(r=>`<div class="c"><b>${esc(pyMon(r.month))}</b> <span class="chip ${r.status=='final'?'paid':'pending_verification'}">${r.status=='final'?'Final':'Draft'}</span>
  <small>${r.employees} employee${r.employees==1?'':'s'} · Total ${inr(r.total_net)}${r.status=='final'?' · '+(+r.pending_n?r.pending_n+' to pay on '+esc(pyD(r.pay_date)):'all paid'):' · pay date '+esc(pyD(r.pay_date))}</small>
  <button class="s" onclick="pyOpen('${esc(r.id)}')">Open</button></div>`).join('')||'<div class="c"><small>No salary run yet.</small></div>'}`}
async function pyGen(){const e=$('#py_e');e.textContent='';const m=$('#py_m').value;
 try{const r=await pyCall('payroll_generate',{p_month:m});PY.msg=r.missing_salary&&r.missing_salary.length?'<b>No salary set for:</b> '+r.missing_salary.map(esc).join(', ')+'. Set it in Staff salaries, then calculate again.':'';toast('Calculated ✔');await pyOpen(r.run_id,1)}
 catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function pyOpen(id,keep){try{PY.det=await pyCall('payroll_run_get',{p_run:id});if(!keep)PY.msg='';await pyRefreshRuns();pyDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function pyRefreshRuns(){PY.runs=await pyCall('payroll_runs_list')||[]}
function pyDetHtml(){const R=PY.det.run,L=PY.det.lines,fin=R.status=='final',tot=L.reduce((a,x)=>a+ +x.net,0),pend=L.filter(x=>x.status=='pending');
 return `<button class="s" onclick="PY.det=null;pyDraw()">← All months</button><h3>${esc(pyMon(R.month))} <span class="chip ${fin?'paid':'pending_verification'}">${fin?'Final':'Draft'}</span></h3>
 <div class="g">${card('Employees',L.length)}${card('Total net salary',inr(tot))}${card('Pay date',pyD(R.pay_date))}</div>
 ${fin?'':`<div class="c"><small>Check each line, add an adjustment if needed (advance, bonus, correction), then press <b>Finalize</b>. After that the figures are locked and each employee can open the slip.</small>
  <p id="py_fe" class="err"></p><button class="a" onclick="pyFinal()">Finalize ${esc(pyMon(R.month))}</button> <button class="s" onclick="pyRecalc()">Recalculate</button></div>`}
 ${fin&&pend.length?`<div class="c"><b>Mark salary paid</b><small>${pend.length} not paid yet (${inr(pend.reduce((a,x)=>a+ +x.net,0))}).</small>
  <label for="py_pd">Paid on</label><input id="py_pd" type="date" max="${esc(istToday())}" value="${esc(istToday())}"><p id="py_pe" class="err"></p>
  <button class="a" onclick="pyPay(null)">Mark all not-paid as paid</button></div>`:''}
 ${fin&&me.role!='hr'&&!L.some(x=>x.status=='paid')?`<button class="s" onclick="pyReopen()">Reopen this month</button>`:''}
 ${L.map(l=>pyLineHtml(l,fin)).join('')||'<div class="c"><small>No employee was employed this month.</small></div>'}`}
function pyLineHtml(l,fin){const rows=pyRows(l),add=pyAdds(l),i=esc(l.id);
 return `<div class="c"><b>${esc(l.emp_name)}</b> ${fin?`<span class="chip ${l.status=='paid'?'paid':'pending_verification'}">${l.status=='paid'?'Paid '+esc(pyD(l.paid_on)):'Not paid'}</span>`:''}<small>${esc(l.designation||'')}${l.designation?' · ':''}Salary ${inr(l.base)} · day rate Rs. ${pyRate(l.base)} · present ${l.present_days} day${l.present_days==1?'':'s'}${l.paid_leave_days?' · paid leave '+l.paid_leave_days:''}</small>
  ${rows.concat(add).map(r=>`<small>${esc(r[0])}: <b>${esc(pySigned(r[1]))}</b></small>`).join('')||'<small>No deduction.</small>'}
  <div><b>Net salary ${inr(l.net)}</b></div>
  ${fin?`<button class="s" onclick="pySlipPdf('${i}')">Download slip (PDF)</button> <button class="s" onclick="pySlipShare('${i}')">Email / share slip</button>${l.status=='pending'&&!pyIsMe(l.user_id)?` <button class="s" onclick="pyPay('${i}')">Mark paid</button>`:''}${l.status=='pending'&&pyIsMe(l.user_id)?'<small>Your own salary: Admin or CEO marks it paid.</small>':''}`
  :pyIsMe(l.user_id)?'<small>Your own line: Admin or CEO can adjust it.</small>':`<div class="g"><div><label for="pa_${i}">Adjustment (+ or -)</label><input id="pa_${i}" type="number" step="1" value="${+l.adj||0}"></div><div><label for="pn_${i}">Reason</label><input id="pn_${i}" maxlength="200" value="${esc(l.adj_note||'')}" placeholder="e.g. advance taken"></div></div><p id="pe_${i}" class="err"></p><button class="s" onclick="pyAdj('${i}')">Save adjustment</button>`}</div>`}
async function pyAdj(id){const e=$('#pe_'+id);e.textContent='';try{await pyCall('payroll_adjust',{p_line:id,p_amount:+$('#pa_'+id).value||0,p_note:$('#pn_'+id).value});toast('Saved ✔');await pyOpen(PY.det.run.id,1)}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function pyRecalc(){try{await pyCall('payroll_generate',{p_month:PY.det.run.month});toast('Recalculated ✔');await pyOpen(PY.det.run.id,1)}catch(x){const e=$('#py_fe');if(e)e.textContent=isNet(x)?NETMSG:x.message}}
async function pyFinal(){const e=$('#py_fe');e.textContent='';try{await pyCall('payroll_finalize',{p_run:PY.det.run.id});toast('Finalized ✔');await pyOpen(PY.det.run.id,1)}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function pyReopen(){try{await pyCall('payroll_reopen',{p_run:PY.det.run.id});toast('Reopened ✔');await pyOpen(PY.det.run.id,1)}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function pyPay(id){const e=$('#py_pe'),d=$('#py_pd')?$('#py_pd').value:istToday();if(e)e.textContent='';
 const ids=id?[id]:PY.det.lines.filter(x=>x.status=='pending'&&!pyIsMe(x.user_id)).map(x=>x.id);
 if(!ids.length){if(e)e.textContent='Nothing to mark. Your own salary is marked by Admin or CEO.';return}
 try{const n=await pyCall('payroll_mark_paid',{p_lines:ids,p_date:d||null});toast(n+' marked paid ✔');await pyOpen(PY.det.run.id,1)}catch(x){if(e)e.textContent=isNet(x)?NETMSG:x.message;else toast(isNet(x)?NETMSG:x.message)}}

/* ----- staff salaries ----- */
function pyStaffHtml(){
 return `${PY.step.length?`<div class="c"><b>One year of service completed</b>${PY.step.map(s=>`<small>${esc(s.full_name)} joined ${esc(pyD(s.joining_date))}: salary ${inr(s.current_amount)} → ${inr(s.step_amount)} from ${esc(pyMon(s.effective_from))}.</small>${pyIsMe(s.user_id)?'<small>Admin or CEO applies this for you.</small>':`<button class="a" onclick="pyStep('${esc(s.user_id)}')">Apply ${esc(inr(s.step_amount))} for ${esc(s.full_name)}</button>`}`).join('')}</div>`:''}
 ${PY.staff.map(s=>{const i=esc(s.user_id),me_=pyIsMe(s.user_id),o=PY.open&&PY.open.id==s.user_id?PY.open.what:'';
  return `<div class="c"><b>${esc(s.full_name)}</b> <span class="chip">${esc(HR_ROLE[s.role]||s.role)}</span><small>${esc(s.designation||'No designation')} · joined ${s.joining_date?esc(pyD(s.joining_date)):'not set'}${s.last_working_date?' · last working day '+esc(pyD(s.last_working_date)):''}</small>
  ${s.has_profile?`<div><b>Salary ${s.salary_now==null?'not set':inr(s.salary_now)}</b>${s.salary_next!=null?` <small>from ${esc(pyMon(s.next_from))}: ${inr(s.salary_next)}</small>`:''}</div>`:'<small>Save the staff profile first (Staff tab).</small>'}
  ${s.has_profile?(me_?'<small>Admin or CEO changes your salary and dates.</small>':`<button class="s" onclick="pyOpenF('${i}','sal')">Change salary</button> <button class="s" onclick="pyOpenF('${i}','day')">Last working day</button> `):''}<button class="s" onclick="pyHist('${i}')">History</button>
  ${o=='sal'?pySalForm(s):o=='day'?pyDayForm(s):o=='hist'?pyHistHtml(s.user_id):''}</div>`}).join('')||'<div class="c"><small>No telecaller or HR staff yet.</small></div>'}`}
function pySalForm(s){const t=istToday(),y=+t.slice(0,4),m=+t.slice(5,7),O=[];for(let k=0;k<7;k++){let mm=m+k,yy=y;while(mm>12){mm-=12;yy++}O.push(yy+'-'+String(mm).padStart(2,'0')+'-01')}
 return `<label for="ps_a">New monthly salary (₹)</label><input id="ps_a" type="number" min="0" step="1" value="${s.salary_now==null?'':+s.salary_now}">
 <label for="ps_f">Starts from</label><select id="ps_f">${O.map((x,k)=>`<option value="${x}"${k==1?' selected':''}>${esc(pyMon(x))}${k==0?' (this month)':''}</option>`).join('')}</select>
 <label for="ps_n">Note (optional)</label><input id="ps_n" maxlength="200" placeholder="e.g. one-year step"><p id="ps_e" class="err"></p><button class="a" onclick="pySalSave('${esc(s.user_id)}')">Save salary</button> <button class="s" onclick="PY.open=null;pyDraw()">Cancel</button>`}
function pyDayForm(s){return `<label for="pd_d">Last working day (leave empty if still working)</label><input id="pd_d" type="date" value="${esc(s.last_working_date||'')}"><small>Non-Sunday days after this date are unpaid in the leaving month.</small><p id="pd_e" class="err"></p><button class="a" onclick="pyDaySave('${esc(s.user_id)}')">Save</button> <button class="s" onclick="PY.open=null;pyDraw()">Cancel</button>`}
const pyHistHtml=id=>{const h=PY.hist[id]||[];return h.length?`<small><b>Salary history</b></small>${h.map(x=>`<small>${inr(x.amount)} from ${x.effective_from<'1990-01-01'?'the beginning':esc(pyMon(x.effective_from))}${x.note?' · '+esc(x.note):''}${x.changed_by_name?' · by '+esc(x.changed_by_name):''}</small>`).join('')}`:'<small>No salary history yet.</small>'};
function pyOpenF(id,what){PY.open={id,what};pyDraw()}
async function pyHist(id){try{PY.hist[id]=await pyCall('salary_history_list',{p_user:id})||[];PY.open={id,what:'hist'};pyDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function pySalSave(id){const e=$('#ps_e');e.textContent='';const a=$('#ps_a').value;if(a===''||+a<0){e.textContent='Write the salary.';return}
 try{await pyCall('salary_set',{p_user:id,p_amount:+a,p_from:$('#ps_f').value,p_note:$('#ps_n').value});toast('Salary saved ✔');PY.open=null;await pyPage()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function pyDaySave(id){const e=$('#pd_e');e.textContent='';try{await pyCall('staff_last_day_set',{p_uid:id,p_date:$('#pd_d').value||null});toast('Saved ✔');PY.open=null;await pyPage()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function pyStep(id){const s=PY.step.find(x=>x.user_id==id);if(!s)return;try{await pyCall('salary_set',{p_user:id,p_amount:+s.step_amount,p_from:s.effective_from,p_note:'One-year service step'});toast('Salary step applied ✔');await pyPage()}catch(x){toast(isNet(x)?NETMSG:x.message)}}

/* ----- slip settings ----- */
function pyCfgHtml(){const c=PY.cfg||{},ro=me.role=='admin'||me.role=='ceo'?'':' disabled';
 return `<div class="c"><b>Salary slip settings</b><small>These are printed on every slip.${ro?' Only Admin or CEO can change them.':''}</small>
 <label for="pc_n">Company name</label><input id="pc_n" maxlength="120" value="${esc(c.company_name||'')}"${ro}>
 <label for="pc_a">Address</label><input id="pc_a" maxlength="300" value="${esc(c.company_address||'')}"${ro}>
 <label for="pc_s">Who signs the slip (name)</label><input id="pc_s" maxlength="100" value="${esc(c.signatory_name||'')}"${ro}>
 <label for="pc_t">Signatory title (e.g. Manager)</label><input id="pc_t" maxlength="100" value="${esc(c.signatory_title||'')}"${ro}>
 <div class="g"><div><label for="pc_m">Salary step after (months of service)</label><input id="pc_m" type="number" min="1" max="120" value="${+c.step_months||12}"${ro}></div><div><label for="pc_v">Salary after the step (₹)</label><input id="pc_v" type="number" min="0" value="${+c.step_amount||15000}"${ro}></div></div>
 <p id="pc_e" class="err"></p>${ro?'':'<button class="a" onclick="pyCfgSave()">Save settings</button>'}</div>`}
async function pyCfgSave(){const e=$('#pc_e');e.textContent='';try{await pyCall('payroll_settings_save',{p_company:$('#pc_n').value,p_address:$('#pc_a').value,p_sig_name:$('#pc_s').value,p_sig_title:$('#pc_t').value,p_step_months:+$('#pc_m').value,p_step_amount:+$('#pc_v').value});PY.cfg=null;await pyCfgLoad();await pyPage();toast('Saved ✔')}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}

/* ---------------- employee: My salary ---------------- */
async function pyMineLoad(){const [s,p,c]=await Promise.all([pyCall('payroll_my_slips'),pyCall('payroll_preview'),pyCfgLoad()]);PY.mine=s||[];PY.prev=p;PY.cfg=c;PY.notices=typeof pxNoticesHtml=='function'?await pxNoticesHtml():''}
async function pyMinePage(){try{await pyMineLoad()}catch(e){if(pyFail(e))return;throw e}page(pyMineHtml(),tabsFor(),TAB)}
function pyMineHtml(){const p=PY.prev,S=PY.mine||[];let pv='';
 if(p){const n=+p.late_count,nx=6-n%6;
  pv=`<div class="c"><b>${esc(pyMon(istToday()))} so far</b><small>Salary ${inr(p.base)} · day rate Rs. ${esc(pyRate(p.base))}</small>
  <small>Present ${p.present_days} · Late ${n} · Half-days ${p.half_days} · Absent ${p.absent_days}${p.leave_unpaid_days?' · Unpaid leave '+p.leave_unpaid_days:''}</small>
  ${n?`<small class="${n>=4?'err':''}">${n>=6&&n%6==0?'Every 6 Lates cut ½ day of salary: '+n+' Lates now.':n>=4?'Warning: '+n+' Lates. '+nx+' more Late'+(nx==1?'':'s')+' will cut ½ day of salary.':n+' Late'+(n==1?'':'s')+'. Every 6 Lates cut ½ day of salary.'}</small>`:'<small>No Late this month. 👍</small>'}
  <small>Cut so far: <b>${inr(+p.deductions)}</b> (the final figure is made after the month ends, on the 1st).</small></div>`}
 return `<h3>My salary</h3>${PY.notices||''}${pv}<h3>My salary slips</h3>${S.map(l=>`<div class="c"><b>${esc(pyMon(l.month))}</b> <span class="chip ${l.status=='paid'?'paid':'pending_verification'}">${l.status=='paid'?'Paid '+esc(pyD(l.paid_on)):'Due '+esc(pyD(l.pay_date))}</span>
  <div><b>Net salary ${inr(l.net)}</b></div>${pyRows(l).concat(pyAdds(l)).map(r=>`<small>${esc(r[0])}: ${esc(pySigned(r[1]))}</small>`).join('')}
  <button class="s" onclick="pySlipPdf('${esc(l.id)}')">Download slip (PDF)</button> <button class="s" onclick="pySlipShare('${esc(l.id)}')">Email / share slip</button></div>`).join('')||'<div class="c"><small>Your first slip appears after the salary of a month is finalized (by the 4th).</small></div>'}`}
function pyMineDraw(){const m=document.querySelector('main');if(m)m.innerHTML=pyMineHtml()}

/* ---------------- slip PDF (made right here, no outside service) ---------------- */
const pyPE=s=>String(s==null?'':s).replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
const pyW=(s,z)=>{let w=0;for(const c of String(s))w+=/\d/.test(c)?.556:c==','||c=='.'||c==' '?.278:c=='-'||c=='+'?.333:c=='R'?.722:c=='s'?.5:.56;return w*z};
function pySlipOps(l,month,payDate,cfg){const o=[],T=(x,y,t,z,b,al)=>{t=String(t);if(al=='r')x-=pyW(t,z);o.push(`BT /F${b?2:1} ${z} Tf ${x.toFixed(1)} ${y} Td (${pyPE(t)}) Tj ET`)},Ln=(a,b,c,d,w)=>o.push(`${w||.5} w ${a} ${b} m ${c} ${d} l S`),Bx=(x,y,w,h,g)=>o.push(`${g} g ${x} ${y} ${w} ${h} re f 0 g`);
 const M=n=>'Rs. '+Number(Math.abs(n)||0).toLocaleString('en-IN'),m1=String(month).slice(0,10),last=new Date(+m1.slice(0,4),+m1.slice(5,7),0).getDate();
 Bx(0,770,595,72,.93);T(40,810,cfg.company_name||'Dr Guide',17,1);if(cfg.company_address)T(40,794,cfg.company_address,9,0);T(555,806,'SALARY SLIP',15,1,'r');T(555,790,pyMon(m1),11,0,'r');
 T(40,745,'Employee',9,0);T(40,731,l.emp_name,12,1);T(40,716,l.designation||'',10,0);T(40,702,'Joined: '+(l.joining_date?pyD(l.joining_date):'-'),10,0);
 T(330,745,'Pay period',9,0);T(330,731,'1 to '+last+' '+pyMon(m1),11,1);T(330,716,'Salary day: '+pyD(payDate),10,0);T(330,702,l.status=='paid'?'Paid on: '+pyD(l.paid_on):'Status: due',10,0);
 Ln(40,688,555,688,1);
 Bx(40,660,515,22,.9);T(48,667,'Description',10,1);T(547,667,'Amount',10,1,'r');
 let y=640;const row=(t,a,b)=>{T(48,y,t,10,b);if(a!=null)T(547,y,a,10,b,'r');y-=18};
 row('Monthly salary (day rate Rs. '+pyRate(l.base)+' = salary / 26)',M(l.base));
 const D=pyRows(l);if(D.length){y-=4;T(48,y,'Deductions',9,1);y-=16;D.forEach(r=>row(r[0],'- '+M(r[1])));row('Total deductions','- '+M((+l.deductions)+(+l.sim_hold||0)),1)}else{row('Deductions','Nil')}
 const A=pyAdds(l);if(A.length){y-=4;T(48,y,'Additions',9,1);y-=16;A.forEach(r=>row(r[0],(r[1]<0?'- ':'+ ')+M(r[1])))}
 y-=6;Ln(40,y+10,555,y+10,.8);Bx(40,y-18,515,26,.93);T(48,y-10,'NET SALARY PAYABLE',12,1);T(547,y-10,M(l.net),13,1,'r');y-=40;
 T(48,y,'Present '+l.present_days+' day(s)  |  Paid leave '+l.paid_leave_days+'  |  Late '+l.late_count+'  |  Half-days '+l.half_days+'  |  Absent '+l.absent_days,9,0);y-=14;
 T(48,y,+l.incentive?'Incentive: '+M(l.incentive)+' (paid separately)':'Incentive, if any, is paid separately and is not part of this slip.',9,0);
 Ln(360,150,555,150,.8);T(360,136,cfg.signatory_name||'Authorised signatory',10,1);if(cfg.signatory_title)T(360,122,cfg.signatory_title,9,0);
 T(40,60,'This is a computer-generated salary slip.',8,0);return o}
function pyPdfBytes(ops){const c=ops.join('\n'),O=[null,'<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>','<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream'];
 let s='%PDF-1.4\n';const off=[];for(let i=1;i<=6;i++){off[i]=s.length;s+=i+' 0 obj\n'+O[i]+'\nendobj\n'}
 const x=s.length;s+='xref\n0 7\n0000000000 65535 f \n'+off.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF';
 return Uint8Array.from(s,ch=>ch.charCodeAt(0)&255)}
function pySlipFind(id){let l=null,month,pay;
 if(PY.det){const x=PY.det.lines.find(z=>z.id==id);if(x){l=x;month=PY.det.run.month;pay=PY.det.run.pay_date}}
 if(!l&&PY.mine){const x=PY.mine.find(z=>z.id==id);if(x){l=x;month=x.month;pay=x.pay_date}}
 return l?{l,month,pay}:null}
async function pySlipBlob(id){const f=pySlipFind(id);if(!f)throw new Error('Slip not found. Reload the page.');const cfg=await pyCfgLoad();
 const bytes=pyPdfBytes(pySlipOps(f.l,f.month,f.pay,cfg));return{blob:new Blob([bytes],{type:'application/pdf'}),name:'Salary-slip-'+String(f.l.emp_name).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+String(f.month).slice(0,7)+'.pdf',f}}
function pySave(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function pySlipPdf(id){try{const s=await pySlipBlob(id);pySave(s.blob,s.name);toast('Slip downloaded ✔')}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function pyEmailOf(uid){try{if(HR_CAN_STAFF()){const r=await sb.rpc('staff_list');const p=(r.data||[]).find(z=>z.user_id==uid);return p&&p.contact_email||''}const r=await sb.from('staff_profiles').select('contact_email').eq('user_id',uid).maybeSingle();return r.data&&r.data.contact_email||''}catch(e){return ''}}
async function pySlipShare(id){try{const s=await pySlipBlob(id),file=new File([s.blob],s.name,{type:'application/pdf'}),sub='Salary slip - '+pyMon(s.f.month),txt='Salary slip for '+pyMon(s.f.month)+' - '+s.f.l.emp_name+'. Net salary '+inr(s.f.l.net)+'.';
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:sub,text:txt});return}catch(e){if(e&&e.name=='AbortError')return}}
  pySave(s.blob,s.name);const em=await pyEmailOf(s.f.l.user_id);
  location.href='mailto:'+encodeURIComponent(em||'')+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(txt+'\n\nPlease attach the downloaded file: '+s.name);
  toast('PDF downloaded. Attach it in the e-mail that opened.')}catch(x){toast(isNet(x)?NETMSG:x.message)}}
