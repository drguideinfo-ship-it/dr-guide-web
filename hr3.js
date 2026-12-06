/* Update 32 - HR project, Phase 3: Leave (apply, balances, approvals) and Sunday / holiday work (needs SQL 57).
   Employee (Telecaller tab "Leave", HR segment "My leave"); Admin / CEO / HR: segments "Leave" and "Holiday work" inside Attendance. */
const LV_K={paid:'Paid leave',sick:'Sick leave',unpaid:'Unpaid leave',comp_off:'Comp-off'};
const LV_C={pending:'pending_verification',approved:'paid',rejected:'a-absent',cancelled:'a-off'};
const lvDates=(a,b)=>a==b?dshort(a):dshort(a)+' to '+dshort(b);
const lvChip=s=>`<span class="chip ${LV_C[s]||''}">${esc(s)}</span>`;
const lvSplit=r=>r.status=='approved'?`<small>${r.days} working day${r.days==1?'':'s'}: <b>${r.paid_days}</b> paid${r.unpaid_days?' · <b>'+r.unpaid_days+' unpaid</b>':''}</small>`:`<small>${r.days} working day${r.days==1?'':'s'}${r.kind=='sick'&&r.medical_cert?' · certificate ticked':''}</small>`;
let LVX={bal:null,list:[],hw:[],open:false,kind:'paid'};
NT.telecaller.lv=()=>lvMinePage();

/* ---------------- employee ---------------- */
async function lvMineLoad(){const [b,l,h]=await Promise.all([ar('leave_balances'),ar('leave_list'),ar('holiday_work_list')]);LVX.bal=b;LVX.list=l||[];LVX.hw=h||[]}
async function lvMinePage(){try{await lvMineLoad()}catch(e){if(e.need){page(need(57),tabsFor(),TAB);return}throw e}page(lvMineHtml(),tabsFor(),TAB)}
function lvMineHtml(){const b=LVX.bal,td=istToday();
 return `<h3>Leave</h3><div class="g">${card('Paid leave days',b.paid)}${card('Sick leave left ('+b.year+')',b.sick_left+' of 6')}${card('Comp-off days',b.comp_off)}</div>
 <div class="c"><small>Paid leave: 1 day for each month of service, from month 2 (up to 12 days kept). Sick leave: 6 paid days a year; more than 3 days needs a doctor's certificate. A day that is not covered by your balance is unpaid. Sundays and holidays are not counted.</small>
 ${LVX.open?`<label for="lv_k">Type</label><select id="lv_k" onchange="LVX.kind=this.value;lvCert()">${Object.keys(LV_K).map(k=>`<option value="${k}"${LVX.kind==k?' selected':''}>${LV_K[k]}</option>`).join('')}</select>
  <div class="g"><div><label for="lv_a">From</label><input id="lv_a" type="date" value="${td}"></div><div><label for="lv_b">To</label><input id="lv_b" type="date" value="${td}"></div></div>
  <label for="lv_r">Reason</label><input id="lv_r" maxlength="300" placeholder="Why do you need leave?">
  <label id="lv_cl" style="display:${LVX.kind=='sick'?'block':'none'}"><input id="lv_c" type="checkbox" style="width:auto"> I have the doctor's certificate (needed for more than 3 days)</label>
  <p id="lv_e" class="err"></p><button class="a" onclick="lvSend()">Send leave request</button> <button class="s" onclick="LVX.open=false;lvRedraw()">Cancel</button>`
  :`<br><button class="a" onclick="LVX.open=true;lvRedraw()">Apply for leave</button>`}</div>
 ${LVX.list.length?`<h3>My leave</h3>${LVX.list.map(r=>`<div class="c"><b>${esc(lvDates(r.from_date,r.to_date))}</b> ${lvChip(r.status)} <span class="chip">${esc(LV_K[r.kind])}</span>${lvSplit(r)}<small>${esc(r.reason)}</small>${r.decision_note?`<small>Note: ${esc(r.decision_note)}</small>`:''}
   ${r.status=='pending'?`<button class="s" onclick="lvCancel('${esc(r.id)}')">Cancel request</button>`:''}</div>`).join('')}`:''}
 ${LVX.hw.length?`<h3>Holiday work approved for me</h3>${LVX.hw.map(w=>`<div class="c"><b>${esc(dshort(w.work_date))}</b> ${esc(w.off_name||'')} <span class="chip">${w.compensation=='comp_off'?'Comp-off':'Extra pay'}</span></div>`).join('')}`:''}`}
const lvCert=()=>{const l=$('#lv_cl');if(l)l.style.display=LVX.kind=='sick'?'block':'none'};
function lvRedraw(){if(TAB=='hatt'){haDraw();return}const m=document.querySelector('main');if(m)m.innerHTML=lvMineHtml()}
async function lvSend(){const e=$('#lv_e');e.textContent='';const a=$('#lv_a').value,b=$('#lv_b').value,r=$('#lv_r').value;
 if(!a||!b){e.textContent='Choose the from and to dates.';return}if(b<a){e.textContent='The to date is before the from date.';return}if(r.trim().length<3){e.textContent='Write the reason.';return}
 try{await ar('leave_apply',{p_from:a,p_to:b,p_kind:$('#lv_k').value,p_reason:r,p_cert:$('#lv_c')?$('#lv_c').checked:false});toast('Leave request sent ✔');LVX.open=false;await lvMineLoad();lvRedraw()}
 catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function lvCancel(id){try{await ar('leave_cancel',{p_id:id});toast('Cancelled ✔');await lvMineLoad();lvRedraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}

/* ---------------- HR: own leave ---------------- */
HAX.myl={label:'My leave',hr:true,load:lvMineLoad,html:lvMineHtml};

/* ---------------- Admin / CEO / HR: leave requests and balances ---------------- */
let LVA={list:[],bal:new Map(),emps:[]};
async function lvaLoad(){LVA.list=await ar('leave_list')||[];LVA.emps=(await ar('att_day',{p_date:istToday()})||[]);
 LVA.bal=new Map();await Promise.all(LVA.emps.map(async e=>{try{LVA.bal.set(e.user_id,await ar('leave_balances',{p_user:e.user_id}))}catch(x){}}))}
const lvaBal=id=>{const b=LVA.bal.get(id);return b?`Paid ${b.paid} · Sick left ${b.sick_left} · Comp-off ${b.comp_off}`:''};
function lvaHtml(){const P=LVA.list.filter(r=>r.status=='pending'),D=LVA.list.filter(r=>r.status!='pending');
 const one=r=>`<div class="c"><b>${esc(r.full_name)}</b> ${lvChip(r.status)} <span class="chip">${esc(LV_K[r.kind])}</span><small>${esc(lvDates(r.from_date,r.to_date))}</small>${lvSplit(r)}<small>${esc(r.reason)}</small>
  ${r.status=='pending'?`<small>Balance now: ${esc(lvaBal(r.user_id))}</small>${r.user_id==me.id?'<small>Your own request: Admin or CEO must decide.</small>':`<input id="lq_${esc(r.id)}" placeholder="Note (optional)" maxlength="300"><p id="lqe_${esc(r.id)}" class="err"></p><button class="a" onclick="lvaDecide('${esc(r.id)}',true)">Approve</button> <button class="s" onclick="lvaDecide('${esc(r.id)}',false)">Reject</button>`}`:`<small>${esc(r.decided_by_name||'')}${r.decision_note?' · '+esc(r.decision_note):''}</small>`}</div>`;
 return `<h3>Leave waiting for you</h3>${P.map(one).join('')||'<div class="c"><small>No leave request is waiting. ✔</small></div>'}
 <h3>Balances today</h3>${LVA.emps.map(e=>`<div class="c row"><b>${esc(e.full_name)}</b> <span class="chip">${haWho(e)}</span><small>${esc(lvaBal(e.user_id))}</small></div>`).join('')||'<div class="c"><small>No employees yet.</small></div>'}
 ${D.length?`<h3>Decided (last 120 days)</h3>${D.map(one).join('')}`:''}`}
async function lvaDecide(id,ok){const e=$('#lqe_'+id);e.textContent='';try{await ar('leave_decide',{p_id:id,p_approve:ok,p_note:$('#lq_'+id).value});toast(ok?'Approved ✔':'Rejected ✔');await haLoad();haDraw()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
HAX.leave={label:'Leave',load:lvaLoad,html:lvaHtml,badge:()=>HA.lvN};

/* ---------------- Admin / CEO / HR: Sunday and holiday work ---------------- */
let HWX={list:[],emps:[]};
async function hwLoad(){HWX.list=await ar('holiday_work_list')||[];HWX.emps=await ar('att_day',{p_date:istToday()})||[]}
function hwHtml(){const td=istToday();
 return `<div class="c"><b>Approve work on a Sunday or holiday</b><small>It counts only if you approve it for that day <b>before</b> it. Choose extra pay (one day rate) or a comp-off day.</small>
 <label for="hw_u">Employee</label><select id="hw_u">${HWX.emps.filter(e=>!haIsHr()||e.user_id!=me.id).map(e=>`<option value="${esc(e.user_id)}">${esc(e.full_name)} (${haWho(e)})</option>`).join('')}</select>
 <label for="hw_d">Date (Sunday or holiday)</label><input id="hw_d" type="date" min="${esc(td)}" value="${esc(td)}"><label for="hw_c">Pay</label><select id="hw_c"><option value="extra_pay">Extra pay (one day rate)</option><option value="comp_off">Comp-off day</option></select>
 <p id="hw_e" class="err"></p><button class="a" onclick="hwSave()">Approve holiday work</button></div>
 <h3>Approved holiday work</h3>${HWX.list.map(w=>`<div class="c"><b>${esc(w.full_name)}</b> ${esc(dshort(w.work_date))} ${esc(w.work_date.slice(0,4))} <span class="chip">${w.compensation=='comp_off'?'Comp-off':'Extra pay'}</span><small>${esc(w.off_name||'')}</small>${w.work_date>=td?`<button class="s" onclick="hwDel('${esc(w.id)}')">Remove</button>`:''}</div>`).join('')||'<div class="c"><small>Nothing approved yet.</small></div>'}`}
async function hwSave(){const e=$('#hw_e');e.textContent='';try{await ar('holiday_work_set',{p_user:$('#hw_u').value,p_date:$('#hw_d').value||null,p_comp:$('#hw_c').value});toast('Approved ✔');await haLoad();haDraw()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function hwDel(id){try{await ar('holiday_work_remove',{p_id:id});toast('Removed ✔');await haLoad();haDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
HAX.hwork={label:'Holiday work',load:hwLoad,html:hwHtml};
