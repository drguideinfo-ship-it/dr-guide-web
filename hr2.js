/* Update 31 - HR project, Phase 2: Office settings, Attendance (phone check-in, requests, Admin / HR marking) and Holiday calendar (needs SQL 56).
   Employees who check in: Telecaller and HR / Accounts. Admin, CEO and HR mark, approve and see everything.
   The distance to the office is worked out by the database, not by the phone. */
const HAS={present:'On time',late:'Late',half_day:'Half-day',absent:'Absent',leave:'On leave'};
const AT_SRC={admin:'Admin marked',hr:'HR marked',request:'Request approved'};
(function(){const s=document.createElement('style');s.textContent='.chip.a-present{background:#d8f5e1;color:#14683a}.chip.a-late{background:#6ADAE7;color:#7a5600}.chip.a-half_day{background:#ffe1c8;color:#8a3b00}.chip.a-absent{background:#ffd9d9;color:#a11}.chip.a-leave{background:#E9DEFD;color:#3D1288}.chip.a-off{background:#ECE8F4;color:#445}.atseg{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.atseg button{flex:0 0 auto}';document.head.appendChild(s)})();
const atChip=s=>s?`<span class="chip a-${esc(s)}">${esc(HAS[s]||s)}</span>`:'';
const hmIST=t=>t?new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).toUpperCase():'–';
const hmT=t=>t?String(t).slice(0,5):'';
const hm12=t=>{if(!t)return '';const [h,m]=String(t).split(':');const n=+h;return ((n%12)||12)+':'+m+' '+(n<12?'AM':'PM')};
const addMin=(t,m)=>{const [h,mi]=String(t).split(':').map(Number),x=h*60+mi+m;return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
const dshort=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'}):'';
const dlong=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const monName=m=>new Date(m+'T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const monShift=(m,n)=>{const d=new Date(m+'T00:00:00');d.setMonth(d.getMonth()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01'};
async function ar(n,a){const r=await sb.rpc(n,a||{});if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED56'),{need:56});throw netErr(r.error)}return r.data}
const attGeo=()=>new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('This phone or browser cannot give its location.'));
 navigator.geolocation.getCurrentPosition(p=>res(p.coords),e=>rej(new Error(e.code==1?'Location is blocked. Allow location for this app in the browser settings, then try again.':e.code==3?'The phone took too long to find its location. Go near a window and try again.':'Your phone location is not available. Switch on GPS and try again.')),{enableHighAccuracy:true,timeout:20000,maximumAge:0})});
const isOffice=()=>me&&(me.role=='telecaller'||me.role=='hr');

/* ================= the employee's own attendance (Telecaller tab "Attendance", HR segment "My attendance") ================= */
let ATX={mon:null,st:null,rows:[],req:[],open:false};
NT.telecaller.att=()=>attMinePage();
async function attMineLoad(){ATX.st=await ar('att_my_today');if(!ATX.mon)ATX.mon=ATX.st.today.slice(0,7)+'-01';
 const [rows,req]=await Promise.all([ar('att_month',{p_month:ATX.mon}),ar('att_requests_list')]);ATX.rows=rows||[];ATX.req=req||[]}
async function attMinePage(){try{await attMineLoad()}catch(e){if(e.need){page(need(56),tabsFor(),TAB);return}throw e}
 page(attMineHtml(),tabsFor(),TAB)}
function attMineHtml(){const s=ATX.st,r=s.row,off=s.off,ot=addMin(hmT(s.office_start),s.grace_min);
 let act='';
 if(s.on_leave&&!r)act=`<small>You are on approved leave today (${esc(s.on_leave.replace('_','-'))}).</small>`;
 else if(off&&!s.work_ok)act=`<small>Today is a holiday (${esc(off)}). Work on a holiday must be approved by Admin.</small>`;
 else if(!s.office_set)act='<small class="err">The office location is not set yet. Ask Admin or HR to set it.</small>';
 else if(!r||!r.check_in)act=`${off?'<small>Holiday work is approved for you today ('+esc(off)+').</small><br>':''}<button class="a" id="at_b" onclick="attGo('in')">Check in</button>`;
 else if(!r.check_out)act=`<small>Checked in at <b>${hmIST(r.check_in)}</b> ${atChip(r.status)}</small><br><button class="a" id="at_b" onclick="attGo('out')">Check out</button>`;
 else act=`<small>Checked in <b>${hmIST(r.check_in)}</b> · Checked out <b>${hmIST(r.check_out)}</b></small> ${atChip(r.status)}`;
 const cnt=st=>ATX.rows.filter(x=>x.status==st).length,days=ATX.rows.filter(x=>x.att_date<=s.today||x.status=='leave').reverse();
 return `<h3>Attendance</h3><div class="c"><b>Today · ${esc(dshort(s.today))}</b>
 <small>Office ${esc(hm12(hmT(s.office_start)))} to ${esc(hm12(hmT(s.office_end)))} · On time until ${esc(hm12(ot))} · Late until ${esc(hm12(hmT(s.late_until)))} · Check-in works within ${s.radius_m} m of the office. Switch on GPS.</small>
 ${act}<p id="at_m" class="err"></p></div>
 <div class="c"><div style="display:flex;justify-content:space-between;align-items:center"><button class="s" onclick="attMon(-1)">‹</button><b>${esc(monName(ATX.mon))}</b><button class="s" onclick="attMon(1)">›</button></div>
 <div class="g">${card('On time',cnt('present'))}${card('Late',cnt('late'))}${card('Half-day',cnt('half_day'))}${card('Absent',cnt('absent'))}</div>
 ${days.map(x=>`<div class="c" style="margin:6px 0"><b>${esc(dshort(x.att_date))}</b> ${x.status?atChip(x.status):x.off_name?`<span class="chip a-off">${esc(x.off_name)}</span>`:''}
  ${x.check_in||x.check_out?`<small>${hmIST(x.check_in)} to ${hmIST(x.check_out)}${AT_SRC[x.source]?' · '+AT_SRC[x.source]:''}</small>`:''}${x.reason&&x.source!='self'?`<small>${esc(x.reason)}</small>`:''}</div>`).join('')||'<small>No days yet.</small>'}</div>
 <div class="c"><b>Forgot to check in, or the phone did not work?</b>
 ${ATX.open?`<label for="ar_d">Date</label><input id="ar_d" type="date" max="${esc(s.today)}" value="${esc(s.today)}"><div class="g"><div><label for="ar_i">Check-in time</label><input id="ar_i" type="time"></div><div><label for="ar_o">Check-out time</label><input id="ar_o" type="time"></div></div>
  <label for="ar_r">Reason</label><input id="ar_r" maxlength="300" placeholder="Why was it missed?"><p id="ar_e" class="err"></p><button class="a" onclick="attReqSend()">Send request</button> <button class="s" onclick="ATX.open=false;attMineRedraw()">Cancel</button>`
  :`<br><button class="s" onclick="ATX.open=true;attMineRedraw()">Request manual attendance</button>`}</div>
 ${ATX.req.length?`<h3>My requests</h3>${ATX.req.map(q=>`<div class="c"><b>${esc(dshort(q.att_date))}</b> <span class="chip ${q.status=='approved'?'paid':q.status=='rejected'?'a-absent':'pending_verification'}">${esc(q.status)}</span><small>${esc([hm12(hmT(q.check_in)),hm12(hmT(q.check_out))].filter(Boolean).join(' to '))} · ${esc(q.reason)}</small>${q.decision_note?`<small>Note: ${esc(q.decision_note)}</small>`:''}</div>`).join('')}`:''}
 ${(s.holidays||[]).length?`<h3>Coming holidays</h3>${s.holidays.map(h=>`<div class="c"><b>${esc(dshort(h.date))}</b> ${esc(h.name)}${h.kind=='special'?' <span class="chip a-late">special</span>':''}</div>`).join('')}`:''}`}
function attMineRedraw(){const m=document.querySelector('main');if(!m)return;
 if(TAB=='hatt'){haDraw();return}
 m.innerHTML=attMineHtml()}
async function attMon(n){ATX.mon=monShift(ATX.mon,n);try{ATX.rows=await ar('att_month',{p_month:ATX.mon})||[]}catch(e){toast(isNet(e)?NETMSG:e.message);return}attMineRedraw()}
async function attGo(k){const e=$('#at_m'),b=$('#at_b');e.textContent='';e.style.color='';if(b)b.disabled=true;
 try{e.textContent='Finding your location…';e.style.color='#555';const c=await attGeo();
  await ar(k=='in'?'att_checkin':'att_checkout',{p_lat:c.latitude,p_lng:c.longitude});toast(k=='in'?'Checked in ✔':'Checked out ✔');await attMineLoad();attMineRedraw()}
 catch(x){if(b)b.disabled=false;e.style.color='';e.textContent=isNet(x)?NETMSG:(x.need?'Database update missing (SQL 56).':x.message)}}
async function attReqSend(){const e=$('#ar_e');e.textContent='';const d=$('#ar_d').value,i=$('#ar_i').value,o=$('#ar_o').value,r=$('#ar_r').value;
 if(!d){e.textContent='Choose the date.';return}if(!i&&!o){e.textContent='Write the check-in time, the check-out time, or both.';return}if(r.trim().length<3){e.textContent='Write the reason.';return}
 try{await ar('att_request',{p_date:d,p_in:i||null,p_out:o||null,p_reason:r});toast('Request sent ✔');ATX.open=false;await attMineLoad();attMineRedraw()}
 catch(x){e.textContent=isNet(x)?NETMSG:x.message}}

/* ================= Admin / CEO / HR: Attendance page ================= */
const HA={seg:'today',date:null,mon:null,rows:[],emp:null,empRows:[],req:[],hol:[],off:null,mk:null,loaded:false,lvN:0};
const HAX={};   /* extra segments added by later files: key -> {label, hr (only HR), load(), html(), badge()} */
NT.hr.hatt=NT.admin.hatt=NT.ceo.hatt=haPage;
const haIsHr=()=>me&&me.role=='hr';
async function haPage(){try{await haLoad()}catch(e){if(e.need){page(need(56),tabsFor(),TAB);return}throw e}haDraw()}
async function haLoad(){
 if(!HA.seg||((HA.seg=='my'||(HAX[HA.seg]&&HAX[HA.seg].hr))&&!haIsHr()))HA.seg='today';
 const st=HA.seg;HA.req=await ar('att_requests_list')||[];
 try{const lr=await sb.rpc('leave_list');HA.lvN=lr.error?0:(lr.data||[]).filter(x=>x.status=='pending'&&x.user_id!=me.id).length}catch(e){HA.lvN=0}
 if(st=='my'){await attMineLoad();return}
 if(HAX[st]){await HAX[st].load();return}
 if(!HA.date)HA.date=istToday();if(!HA.mon)HA.mon=HA.date.slice(0,7)+'-01';
 if(st=='today')HA.rows=await ar('att_day',{p_date:HA.date})||[];
 else if(st=='month'){if(HA.emp)HA.empRows=await ar('att_month',{p_month:HA.mon,p_user:HA.emp})||[];else HA.rows=await ar('att_month',{p_month:HA.mon})||[]}
 else if(st=='hol'){const r=await sb.from('holidays').select('*').order('hol_date');if(r.error)throw netErr(r.error);HA.hol=r.data||[]}
 else if(st=='off'){const r=await sb.from('office_settings').select('*').eq('id',1).maybeSingle();if(r.error)throw netErr(r.error);HA.off=r.data}}
const istToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
async function haSeg(s,keep){HA.seg=s;HA.mk=null;if(!keep)HA.emp=null;try{await haLoad()}catch(e){if(e.need){page(need(56),tabsFor(),TAB);return}toast(isNet(e)?NETMSG:e.message);return}haDraw()}
function haDraw(){
 const pend=HA.req.filter(r=>r.status=='pending').length,S=[['today','Today'],['month','Month'],['req','Requests'+(pend?' ('+pend+')':'')],['hol','Holidays'],['off','Office']];
 Object.keys(HAX).forEach(k=>{const x=HAX[k];if(x.hr&&!haIsHr())return;const e=[k,x.label+(x.badge&&x.badge()?' ('+x.badge()+')':'')];if(x.hr)S.splice(1,0,e);else S.splice(S.findIndex(y=>y[0]=='hol'),0,e)});if(haIsHr())S.unshift(['my','My attendance']);
 const body=HAX[HA.seg]?HAX[HA.seg].html():HA.seg=='my'?attMineHtml():HA.seg=='today'?haToday():HA.seg=='month'?haMonth():HA.seg=='req'?haReq():HA.seg=='hol'?haHol():haOff();
 page(`<h3>Attendance</h3><div class="atseg">${S.map(x=>`<button class="${HA.seg==x[0]?'a':'s'}" onclick="haSeg('${x[0]}')">${esc(x[1])}</button>`).join('')}</div>${body}`,tabsFor(),TAB)}
const haWho=r=>r.role=='hr'?'HR':'Telecaller';
const haCanMark=uid=>!(haIsHr()&&uid==me.id);
function haStatusOf(r,d){if(r.status)return atChip(r.status);if(r.off_name)return `<span class="chip a-off">${esc(r.off_name)}</span>`;
 const td=istToday();if(r.joined&&d<r.joined)return '<span class="chip a-off">Not joined</span>';return d<td?atChip('absent'):'<span class="chip a-off">Not checked in</span>'}
function haMarkForm(uid,d,r){const ci=r&&r.check_in?new Date(r.check_in).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}):'',co=r&&r.check_out?new Date(r.check_out).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}):'';
 return `<div class="c" style="margin:8px 0 0"><b>Mark attendance · ${esc(dshort(d))}</b><small>The reason is kept in the audit log.</small>
 <div class="g"><div><label for="mk_i">Check-in</label><input id="mk_i" type="time" value="${ci}"></div><div><label for="mk_o">Check-out</label><input id="mk_o" type="time" value="${co}"></div></div>
 <label for="mk_s">Status</label><select id="mk_s"><option value="">Work it out from the times</option><option value="present">On time</option><option value="late">Late</option><option value="half_day">Half-day</option><option value="absent">Absent</option></select>
 <label for="mk_r">Reason</label><input id="mk_r" maxlength="300" placeholder="Why are you marking this?"><p id="mk_e" class="err"></p>
 <button class="a" onclick="haMarkSave('${esc(uid)}','${esc(d)}')">Save</button> <button class="s" onclick="HA.mk=null;haDraw()">Cancel</button></div>`}
async function haMarkSave(uid,d){const e=$('#mk_e');e.textContent='';const i=$('#mk_i').value,o=$('#mk_o').value,s=$('#mk_s').value,r=$('#mk_r').value;
 if(!s&&!i&&!o){e.textContent='Write the times, or choose a status.';return}if(r.trim().length<3){e.textContent='Write the reason.';return}
 try{await ar('att_mark',{p_user:uid,p_date:d,p_in:s=='absent'?null:(i||null),p_out:s=='absent'?null:(o||null),p_status:s||null,p_reason:r});toast('Saved ✔');HA.mk=null;await haLoad();haDraw()}
 catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
function haToday(){const td=istToday(),L=HA.rows,c=k=>L.filter(r=>r.status==k).length,off=L[0]&&L[0].off_name;
 return `<div class="c"><label for="ha_d">Date</label><input id="ha_d" type="date" max="${esc(td)}" value="${esc(HA.date)}" onchange="HA.date=this.value||istToday();HA.mk=null;haSeg('today')">${off?`<small>This day is a holiday: <b>${esc(off)}</b></small>`:''}</div>
 <div class="g">${card('On time',c('present'))}${card('Late',c('late'))}${card('Half-day',c('half_day'))}${card('No record',L.filter(r=>!r.status).length)}</div>
 ${L.length?L.map(r=>`<div class="c"><b>${esc(r.full_name)}</b> <span class="chip">${haWho(r)}</span> ${haStatusOf(r,HA.date)}
  ${r.check_in||r.check_out?`<small>${hmIST(r.check_in)} to ${hmIST(r.check_out)}${r.in_dist!=null?' · '+r.in_dist+' m from office':''}${AT_SRC[r.source]?' · '+AT_SRC[r.source]:''}</small>`:''}${r.reason&&r.source!='self'?`<small>${esc(r.reason)}</small>`:''}
  ${HA.mk&&HA.mk.u==r.user_id&&HA.mk.d==HA.date?haMarkForm(r.user_id,HA.date,r):haCanMark(r.user_id)?`<button class="s" onclick="HA.mk={u:'${esc(r.user_id)}',d:'${esc(HA.date)}'};haDraw()">Mark / correct</button>`:''}</div>`).join(''):'<div class="c"><small>No employees yet. Add Telecaller or HR logins in Users.</small></div>'}`}
function haMonth(){const m=HA.mon;
 const nav=`<div class="c"><div style="display:flex;justify-content:space-between;align-items:center"><button class="s" onclick="HA.mon=monShift(HA.mon,-1);haSeg('month',1)">‹</button><b>${esc(monName(m))}</b><button class="s" onclick="HA.mon=monShift(HA.mon,1);haSeg('month',1)">›</button></div><small>Absent = a working day (not Sunday or holiday) with no record, up to yesterday.</small></div>`;
 if(HA.emp){const R=HA.empRows,nm=R[0]?R[0].full_name:'';
  return nav+`<button class="s" onclick="HA.emp=null;HA.mk=null;haSeg('month')">← All employees</button><h3>${esc(nm)}</h3>${R.filter(x=>x.att_date<=istToday()||x.status=='leave').reverse().map(x=>`<div class="c"><b>${esc(dshort(x.att_date))}</b> ${x.status?atChip(x.status):x.off_name?`<span class="chip a-off">${esc(x.off_name)}</span>`:''}
   ${x.check_in||x.check_out?`<small>${hmIST(x.check_in)} to ${hmIST(x.check_out)}${AT_SRC[x.source]?' · '+AT_SRC[x.source]:''}</small>`:''}${x.reason&&x.source!='self'?`<small>${esc(x.reason)}</small>`:''}
   ${HA.mk&&HA.mk.u==x.user_id&&HA.mk.d==x.att_date?haMarkForm(x.user_id,x.att_date,x):haCanMark(x.user_id)&&!(x.off_name&&!x.status)?`<button class="s" onclick="HA.mk={u:'${esc(x.user_id)}',d:'${esc(x.att_date)}'};haDraw()">Mark / correct</button>`:''}</div>`).join('')}`}
 const by=new Map();HA.rows.forEach(x=>{const o=by.get(x.user_id)||{id:x.user_id,n:x.full_name,present:0,late:0,half_day:0,absent:0,leave:0};if(x.status)o[x.status]++;by.set(x.user_id,o)});
 const L=[...by.values()];
 return nav+(L.length?`<div class="w"><table><tr><th>Employee<th>On time<th>Late<th>Half<th>Leave<th>Absent</tr>${L.map(o=>`<tr onclick="HA.emp='${esc(o.id)}';haSeg('month',1)" style="cursor:pointer"><td><b>${esc(o.n)}</b><td>${o.present}<td>${o.late}<td>${o.half_day}<td>${o.leave}<td>${o.absent?'<b class="err">'+o.absent+'</b>':0}</tr>`).join('')}</table></div><small>Tap a name to see the days and correct them.</small>`:'<div class="c"><small>No employees yet.</small></div>')}
function haReq(){const P=HA.req.filter(r=>r.status=='pending'),D=HA.req.filter(r=>r.status!='pending');
 const one=r=>`<div class="c"><b>${esc(r.full_name)}</b> <span class="chip ${r.status=='approved'?'paid':r.status=='rejected'?'a-absent':'pending_verification'}">${esc(r.status)}</span><small>${esc(dlong(r.att_date))} · ${esc([hm12(hmT(r.check_in)),hm12(hmT(r.check_out))].filter(Boolean).join(' to '))}</small><small>${esc(r.reason)}</small>
  ${r.status=='pending'?(r.user_id==me.id?'<small>Your own request: Admin or CEO must decide.</small>':`<input id="rq_${esc(r.id)}" placeholder="Note (optional)" maxlength="300"><p id="rqe_${esc(r.id)}" class="err"></p><button class="a" onclick="haDecide('${esc(r.id)}',true)">Approve</button> <button class="s" onclick="haDecide('${esc(r.id)}',false)">Reject</button>`):`<small>${esc(r.decided_by_name||'')}${r.decision_note?' · '+esc(r.decision_note):''}</small>`}</div>`;
 return `<h3>Waiting for you</h3>${P.map(one).join('')||'<div class="c"><small>No request is waiting. ✔</small></div>'}${D.length?`<h3>Decided (last 60 days)</h3>${D.map(one).join('')}`:''}`}
async function haDecide(id,ok){const e=$('#rqe_'+id);e.textContent='';try{await ar('att_request_decide',{p_id:id,p_approve:ok,p_note:$('#rq_'+id).value});toast(ok?'Approved ✔':'Rejected ✔');await haLoad();haDraw()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
function haHol(){const td=istToday(),yr=+td.slice(0,4),up=HA.hol.filter(h=>h.hol_date>=td),past=HA.hol.filter(h=>h.hol_date<td).reverse().slice(0,15);
 const row=h=>`<div class="c row"><b>${esc(dshort(h.hol_date))} ${esc(h.hol_date.slice(0,4))}</b> ${esc(h.name)} ${h.kind=='special'?'<span class="chip a-late">special</span>':''}<br><button class="s" onclick="haHolDel('${esc(h.id)}')">Delete</button></div>`;
 return `<div class="c"><b>Add a holiday</b><small>Sunday is always a weekly holiday. Public holidays are paid.</small><label for="hh_d">Date</label><input id="hh_d" type="date" value="${esc(td)}"><label for="hh_n">Name</label><input id="hh_n" maxlength="80" placeholder="e.g. Onam (Thiruvonam)">
  <label for="hh_k">Type</label><select id="hh_k"><option value="public">Public holiday</option><option value="special">Special holiday (hartal)</option></select><p id="hh_e" class="err"></p><button class="a" onclick="haHolAdd()">Save holiday</button></div>
  <div class="c"><b>Special holiday (hartal)</b><small>One tap: the chosen date becomes a paid holiday. If you do not declare it, it is a normal working day. Employees see it in their Attendance tab; a phone notification is not automatic yet.</small><label for="hs_d">Date</label><input id="hs_d" type="date" value="${esc(td)}"><button class="a" onclick="haSpecial()">Declare special holiday</button></div>
  <div class="c"><b>Fixed-date holidays for a year</b><small>Adds Republic Day (26 Jan), May Day (1 May), Independence Day (15 Aug), Gandhi Jayanti (2 Oct) and Christmas (25 Dec). Onam, Vishu, Eid, Diwali and other holidays that change every year you add yourself.</small><input id="hf_y" type="number" min="2025" max="2100" value="${yr+1}"><button class="s" onclick="haFixed()">Add for this year</button></div>
  <h3>Coming holidays</h3>${up.map(row).join('')||'<div class="c"><small>None added yet.</small></div>'}${past.length?`<h3>Earlier</h3>${past.map(row).join('')}`:''}`}
async function haHolAdd(){const e=$('#hh_e');e.textContent='';try{await ar('holiday_save',{p_date:$('#hh_d').value||null,p_name:$('#hh_n').value,p_kind:$('#hh_k').value});toast('Saved ✔');await haLoad();haDraw()}catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
async function haSpecial(){const d=$('#hs_d').value;if(!d){toast('Choose the date');return}try{await ar('holiday_save',{p_date:d,p_name:'Special holiday (hartal)',p_kind:'special'});toast('Special holiday declared ✔');await haLoad();haDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function haFixed(){const y=+$('#hf_y').value;if(!(y>=2025&&y<=2100)){toast('Write a year');return}
 const L=[['01-26','Republic Day'],['05-01','May Day'],['08-15','Independence Day'],['10-02','Gandhi Jayanti'],['12-25','Christmas']];
 try{for(const [md,n] of L){if(!HA.hol.some(h=>h.hol_date==y+'-'+md))await ar('holiday_save',{p_date:y+'-'+md,p_name:n,p_kind:'public'})}toast('Added ✔');await haLoad();haDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
async function haHolDel(id){if(!confirm('Delete this holiday?'))return;try{await ar('holiday_delete',{p_id:id});toast('Deleted ✔');await haLoad();haDraw()}catch(x){toast(isNet(x)?NETMSG:x.message)}}
function haOff(){const o=HA.off||{},t=k=>hmT(o[k]);
 return `<div class="c"><b>Office settings</b><small>${o.lat==null?'<span class="err">The office location is not set yet. Nobody can check in until you set it.</span>':'Location is set.'} Stand at the office with your phone and tap the button below, or type the numbers.</small>
 <button class="s" onclick="haOffGeo()">Use my current location</button><p id="of_g" class="err"></p>
 <div class="g"><div><label for="of_la">Latitude</label><input id="of_la" inputmode="decimal" value="${o.lat==null?'':esc(o.lat)}"></div><div><label for="of_lo">Longitude</label><input id="of_lo" inputmode="decimal" value="${o.lng==null?'':esc(o.lng)}"></div></div>
 <label for="of_r">Distance allowed from the office (100 to 200 m)</label><input id="of_r" type="number" min="100" max="200" value="${o.radius_m||150}">
 <div class="g"><div><label for="of_s">Office opens</label><input id="of_s" type="time" value="${t('office_start')||'09:00'}"></div><div><label for="of_e">Office closes</label><input id="of_e" type="time" value="${t('office_end')||'17:00'}"></div></div>
 <label for="of_gr">Grace minutes (On time until opening + grace)</label><input id="of_gr" type="number" min="0" max="60" value="${o.grace_min==null?10:o.grace_min}">
 <div class="g"><div><label for="of_l">Half-day if check-in after</label><input id="of_l" type="time" value="${t('late_until')||'11:00'}"></div><div><label for="of_m">Half-day if check-out before</label><input id="of_m" type="time" value="${t('min_checkout')||'13:00'}"></div></div>
 <label for="of_dv">Days a month is divided into (day rate)</label><input id="of_dv" type="number" min="20" max="31" value="${o.day_divisor||26}">
 <p id="of_e2" class="err"></p><button class="a" onclick="haOffSave()">Save office settings</button></div>`}
async function haOffGeo(){const e=$('#of_g');e.textContent='';e.style.color='#555';e.textContent='Finding location…';try{const c=await attGeo();$('#of_la').value=c.latitude.toFixed(6);$('#of_lo').value=c.longitude.toFixed(6);e.textContent='Location taken (accuracy about '+Math.round(c.accuracy)+' m). Check the numbers and save.';}catch(x){e.style.color='';e.textContent=x.message}}
async function haOffSave(){const e=$('#of_e2');e.textContent='';const la=+$('#of_la').value,lo=+$('#of_lo').value;
 if(!$('#of_la').value||!$('#of_lo').value||isNaN(la)||isNaN(lo)){e.textContent='Set the office location (latitude and longitude).';return}
 try{await ar('office_settings_save',{p_lat:la,p_lng:lo,p_radius:+$('#of_r').value,p_start:$('#of_s').value,p_end:$('#of_e').value,p_grace:+$('#of_gr').value,p_late_until:$('#of_l').value,p_min_out:$('#of_m').value,p_divisor:+$('#of_dv').value});toast('Saved ✔');await haLoad();haDraw()}
 catch(x){e.textContent=isNet(x)?NETMSG:x.message}}
