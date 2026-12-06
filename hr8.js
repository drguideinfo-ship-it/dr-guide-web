/* Update 37 - HR project, Phase 7 (needs SQL 62)
   - Founder dashboard (Admin / CEO Overview): priority actions, leads, team, staff attendance today, important notifications
   - Telecaller performance (Admin / CEO: Leads > Performance; HR: Leads > Performance; Telecaller: Summary)
   - Lead side panel (click a lead): details, contact, course, source, staff, status, follow-up, notes, calls, activity. Read only.
   - HR: Leads tab = student leads, VIEW ONLY. */
const PF={m:'',seg:'leads',q:'',st:'',sort:'new',pg:0,rows:[],tot:0,tm:null};
(function(){if(document.getElementById('pfcss'))return;const s=document.createElement('style');s.id='pfcss';
 s.textContent='.lpbk{position:fixed;inset:0;background:rgba(35,14,71,.45);z-index:60}.lpan{position:fixed;top:0;right:0;bottom:0;width:min(460px,100%);background:#F7F4FB;z-index:61;overflow:auto;padding:12px 12px 40px;box-shadow:-6px 0 22px #0004}.lpan .c{margin-bottom:8px}.lpan h4{margin:12px 0 6px}.lph{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.lpx{width:auto;padding:6px 12px;margin:0}.lpk{display:grid;grid-template-columns:120px 1fr;gap:2px 8px;font-size:13px}.lpk dt{color:#667}.lpk dd{margin:0;word-break:break-word}.lpr{font-size:13px;border-top:1px solid #ECE8F4;padding:6px 0}.lpr:first-child{border-top:0}.pfb{height:8px;background:#ECE8F4;border-radius:4px;overflow:hidden;margin:4px 0}.pfb i{display:block;height:100%;background:#230E47}.pfb.ok i{background:#0a7d3b}.fdp a{display:block;padding:4px 0}';
 document.head.appendChild(s)})();
NT.hr.hld=hldPage;
const pfCall=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED62'),{need:62});throw netErr(r.error)}return r.data};
const pfDT=x=>x?new Date(x).toLocaleString('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'';
const pfD=x=>x?new Date(String(x).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const PF_ATT={present:['Present','paid'],late:['Late','pending_verification'],half_day:['Half day','pending_verification'],absent:['Absent','a-absent'],leave:['On leave',''],off:['Off day',''],not_marked:['Not marked yet','']};
const PF_OUT={not_answered:'No answer',busy:'Busy / switched off',wrong_number:'Wrong number',interested:'Interested',call_back:'Call back',not_interested:'Not interested',visit_planned:'Campus visit planned',visit_done:'Campus visit done',admitted:'Admitted',note:'Note',edit:'Details changed',assigned:'Given to a telecaller'};
const pfAtt=a=>{const x=PF_ATT[a]||[a,''];return `<span class="chip ${x[1]}">${esc(x[0])}</span>`};
const pfMonths=()=>{const t=istToday(),o=[];let y=+t.slice(0,4),m=+t.slice(5,7);for(let i=0;i<7;i++){o.push(y+'-'+String(m).padStart(2,'0')+'-01');m--;if(m<1){m=12;y--}}return o};
const pfMon=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});

/* ---------------- performance cards ---------------- */
function pfCard(r,month){const cur=!month||month==pfMonths()[0],pct=r.target?Math.min(100,Math.round(r.bookings*100/r.target)):0;
 return `<div class="c"><b>${esc(r.full_name)}</b> ${cur?pfAtt(r.attendance):''}
  ${cur?`<small>Today: <b>${r.calls_today}</b> calls, <b>${r.connected_today}</b> connected</small>`:''}
  <small>${cur?'This month':esc(pfMon(month))}: <b>${r.calls_month}</b> calls, <b>${r.connected_month}</b> connected${r.calls_month?' ('+Math.round(r.connected_month*100/r.calls_month)+'%)':''}</small>
  <small>Seats booked: <b>${r.bookings}</b> of ${r.target} target${r.bookings>=r.target?' ✔':''}</small><div class="pfb${r.bookings>=r.target?' ok':''}"><i style="width:${pct}%"></i></div>
  <small>Leads held: <b>${r.leads_total}</b> · open (workload): <b>${r.workload}</b> · new, not called: <b>${r.new_uncalled}</b></small>
  <small>Follow-ups: due today <b>${r.due_today}</b> · missed <b class="${r.overdue?'od':''}">${r.overdue}</b></small>
  <small>Interested <b>${r.interested}</b> · Admitted <b>${r.admitted}</b> · Conversion <b>${r.conversion}%</b> of all leads held</small></div>`}
const pfMonthSel=()=>`<label for="pf_m">Month</label><select id="pf_m" onchange="PF.m=this.value;pfRefresh()">${pfMonths().map(m=>`<option value="${m}"${(PF.m||pfMonths()[0])==m?' selected':''}>${esc(pfMon(m))}</option>`).join('')}</select>`;
async function pfBody(){const m=PF.m||pfMonths()[0],d=await pfCall('tele_performance',{p_month:m});
 return `${pfMonthSel()}<div class="c"><small>Connected call = the person answered (interested, call back, not interested, campus visit, admitted). “No answer”, busy, wrong number and notes are counted as calls but not as connected. The monthly target is performance only; it does not change pay. Leads held, workload and conversion are the totals as of today.</small></div>${d.rows.map(r=>pfCard(r,m)).join('')||'<div class="c"><small>No active telecaller yet.</small></div>'}`}
async function pfRefresh(){try{const h=await pfBody(),b=$('#pfb');if(b)b.innerHTML=h}catch(e){toast(isNet(e)?NETMSG:e.message)}}
async function pfPage(){let h;try{h=await pfBody()}catch(e){if(e.need){page((typeof lSegBar=='function'?lSegBar():'')+need(62),tabsFor(),TAB);return}throw e}
 page(`${typeof lSegBar=='function'?lSegBar():''}<h3>Telecaller performance</h3><div id="pfb">${h}</div>`,tabsFor(),TAB)}
async function pfMine(){try{const r=await pfCall('tele_performance_mine');
 return `<h3>My performance this month</h3>${pfCard(r,'')}`}catch(e){return ''}}

/* ---------------- founder dashboard ---------------- */
function fdGo(k,tab){const m={unassigned:{asg:'none'},overdue:{fu:'late'},uncontacted:{st:'new'},hot:{pr:'hot'}}[k];
 if(m){LD.f=Object.assign({q:'',st:'',pr:'',src:'',asg:'',batch:'',fu:'',tag:''},m);LD.pg=0;LD.seg='list';go('leads');return}
 if(k=='leave'&&typeof HA!='undefined')HA.seg='leave';if(k=='attreq'&&typeof HA!='undefined')HA.seg='req';go(tab)}
async function fdHtml(){let d;try{d=await pfCall('founder_dashboard')}catch(e){return e.need?`<div class="c"><small>The founder dashboard needs SQL file 62 (see the update steps).</small></div>`:`<div class="c err">${esc(isNet(e)?NETMSG:e.message)}</div>`}
 const L=d.leads,A=d.attendance||{},P=d.priority||[],T=d.team||[],N=d.notifications||[];
 return `<h3>Today · ${esc(pfD(d.today))}</h3>
 <div class="c fdp"><b>Priority actions</b>${P.length?P.map(x=>`<a href="#" onclick="fdGo('${esc(x.key)}','${esc(x.tab)}');return false"><b>${x.n}</b> ${esc(x.text)}</a>`).join(''):'<small>Nothing needs action right now. 👍</small>'}</div>
 <div class="g">${card('Total leads',L.total)}${card('New leads today',L.new_today)}${card('Follow-ups due today',L.due_today)}${card('Missed follow-ups',L.overdue)}${card('New leads not called yet',L.uncontacted)}${card('Not given to anyone',L.unassigned)}${card('Admissions this month',L.admitted_month)}${card('Admitted (all time)',L.admitted)}</div>
 <h3>Staff attendance today${A.off_name?' · '+esc(A.off_name):''}</h3>
 <div class="c"><div class="g">${card('Present',A.present||0)}${card('Late',A.late||0)}${card('Absent',A.absent||0)}${card('On leave',A.leave||0)}${card('Not marked yet',A.not_marked||0)}</div>
  ${(A.late_names||[]).length?`<small>Late: ${esc(A.late_names.join(', '))}</small>`:''}${(A.absent_names||[]).length?`<small>Absent: ${esc(A.absent_names.join(', '))}</small>`:''}${(A.not_marked_names||[]).length&&!A.off_name?`<small>Not marked yet: ${esc(A.not_marked_names.join(', '))}</small>`:''}</div>
 <h3>Team performance</h3>${T.length?`<div class="c w"><table><tr><th>Telecaller<th>Today<th>Calls today (connected)<th>Open leads<th>Due today<th>Missed<th>Seats / target</tr>${T.map(r=>`<tr><td>${esc(r.full_name)}<td>${pfAtt(r.attendance)}<td>${r.calls_today} (${r.connected_today})<td>${r.workload}<td>${r.due_today}<td class="${r.overdue?'od':''}">${r.overdue}<td>${r.bookings} / ${r.target}`).join('')}</table></div><small><a href="#" onclick="LD.seg='perf';go('leads');return false">Full performance, by month</a></small>`:'<div class="c"><small>No active telecaller yet.</small></div>'}
 <h3>Important notifications</h3>${N.length?N.map(n=>`<div class="c"><b>${n.urgent?'⚠ ':''}${esc(n.title)}</b><small>${esc(n.body||'')}</small><small>${esc(pfDT(n.at))}</small></div>`).join('')+`<small><a href="#" onclick="go('noti');return false">Open all notifications</a></small>`:'<div class="c"><small>No new notification.</small></div>'}
 <h3>Money</h3>`}

/* ---------------- lead side panel (read only) ---------------- */
function lpClose(){const a=document.getElementById('lpbk'),b=document.getElementById('lpan');if(a)a.remove();if(b)b.remove();document.removeEventListener('keydown',lpKey)}
function lpKey(e){if(e.key=='Escape')lpClose()}
const lpRow=(k,v)=>v==null||v===''?'':`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`;
async function lpOpen(id){lpClose();const bk=document.createElement('div');bk.id='lpbk';bk.className='lpbk';bk.onclick=lpClose;const p=document.createElement('aside');p.id='lpan';p.className='lpan';p.setAttribute('role','dialog');p.setAttribute('aria-label','Lead details');p.innerHTML='<div class="c">Loading…</div>';
 document.body.appendChild(bk);document.body.appendChild(p);document.addEventListener('keydown',lpKey);
 try{const d=await pfCall('lead_panel',{p_lead:id});if(!document.getElementById('lpan'))return;p.innerHTML=lpHtml(d);const x=p.querySelector('.lpx');if(x)x.focus()}
 catch(e){p.innerHTML=`<div class="lph"><b>Lead</b><button class="s lpx" onclick="lpClose()">Close</button></div><div class="c err">${esc(e.need?'This panel needs SQL file 62.':isNet(e)?NETMSG:e.message)}</div>`}}
function lpHtml(d){const l=d.lead,ro=d.read_only;const open=!['dropped','admitted'].includes(l.status);
 return `<div class="lph"><div><b style="font-size:18px">${esc(l.full_name||'No name yet')}</b><div>${typeof lChip=='function'?lChip(l.status)+' '+lPriChip(l.priority):esc(l.status)}</div><small>${esc(typeof lCode=='function'?lCode(l.lead_no):'')} · ${esc(l.source)}${d.list_name?' · List: '+esc(d.list_name):''} · Added ${esc(pfD(l.enquiry_date))}</small></div><button class="s lpx" onclick="lpClose()">Close</button></div>
 ${ro?'<div class="c"><small>View only. HR cannot change, call or give out leads.</small></div>':''}
 <h4>Contact</h4><div class="c"><dl class="lpk">${lpRow('Phone',typeof lShow=='function'?lShow(l.phone):l.phone)}${lpRow('WhatsApp',l.whatsapp)}${lpRow('Email',l.email)}${lpRow('City',[l.city,l.state].filter(Boolean).join(', '))}</dl>
  ${!ro&&typeof lCall=='function'?`<div class="g3" style="margin-top:8px">${lCall(l.phone)}${typeof lWaBtn=='function'?lWaBtn(l.phone):''}</div>`:''}</div>
 <h4>Course</h4><div class="c"><dl class="lpk">${lpRow('Course interested',l.course_interest)}${lpRow('Qualification',l.qualification)}${lpRow('Result',l.result_status)}${lpRow('College preference',l.college_pref)}${lpRow('Budget',l.budget)}</dl>${!l.course_interest&&!l.qualification&&!l.college_pref&&!l.budget?'<small>Nothing recorded yet.</small>':''}</div>
 <h4>Follow-up</h4><div class="c"><dl class="lpk">${lpRow('Assigned to',d.assigned_name||'Nobody (not given yet)')}${lpRow('Given on',l.assigned_at?pfD(l.assigned_at):'')}${lpRow('Next call',open&&l.next_follow_up?(typeof lFuTxt=='function'?lFuTxt(l.next_follow_up)+' ('+pfD(l.next_follow_up)+')':pfD(l.next_follow_up)):'')}${lpRow('Calls made',l.call_count)}${lpRow('Last call',l.last_call_at?pfDT(l.last_call_at):'')}${lpRow('Dropped because',l.status=='dropped'?l.drop_reason:'')}</dl></div>
 ${l.remark?`<h4>Notes</h4><div class="c"><small style="white-space:pre-wrap">${esc(l.remark)}</small></div>`:''}
 ${d.seat?`<h4>Seat booking</h4><div class="c"><small><b>${esc(d.seat.student)}</b> · ${esc(d.seat.status=='booked'?'Booked':'Cancelled')} on ${esc(pfD(d.seat.booked_on))} · ₹${Number(d.seat.amount).toLocaleString('en-IN')}${d.seat.eligible_on?' · eligible '+esc(pfD(d.seat.eligible_on)):' · eligibility not recorded yet'}${d.seat.paid_on?' · incentive paid '+esc(pfD(d.seat.paid_on)):''}</small></div>`:''}
 <h4>Communication history</h4><div class="c">${(d.calls||[]).filter(c=>!['edit','assigned'].includes(c.outcome)).map(c=>`<div class="lpr"><b>${esc(PF_OUT[c.outcome]||c.outcome)}</b> <small>${esc(pfDT(c.at))}${c.by?' · '+esc(c.by):''}</small>${c.note?`<small style="white-space:pre-wrap">${esc(c.note)}</small>`:''}${c.follow_up?`<small>Call again: ${esc(pfD(c.follow_up))}</small>`:''}</div>`).join('')||'<small>No call or note yet.</small>'}</div>
 <h4>Activity timeline</h4><div class="c">${(d.events||[]).length||(d.calls||[]).some(c=>['edit','assigned'].includes(c.outcome))?(d.calls||[]).filter(c=>['edit','assigned'].includes(c.outcome)).map(c=>`<div class="lpr"><b>${esc(PF_OUT[c.outcome])}</b> <small>${esc(pfDT(c.at))}${c.by?' · '+esc(c.by):''}</small>${c.note?`<small>${esc(c.note)}</small>`:''}</div>`).join('')+(d.events||[]).map(e=>`<div class="lpr"><b>${esc(e.event)}</b> <small>${esc(e.source)} · ${esc(pfDT(e.at))}</small>${e.detail?`<small>${esc(e.detail)}</small>`:''}</div>`).join(''):'<small>No activity recorded.</small>'}</div>
 ${!ro?`<button class="a" style="margin-top:8px" onclick="lpClose();ldOpen('${esc(l.id)}')">Open full page (call, edit${me.role=='telecaller'?'':', give to a telecaller'})</button>`:''}`}

/* ---------------- HR: student leads, view only ---------------- */
const PF_SEGS=[['leads','Leads'],['perf','Performance']];
const pfSegBar=()=>`<div class="atseg">${PF_SEGS.map(([k,t])=>`<button class="${PF.seg==k?'a':'s'}" onclick="PF.seg='${k}';hldPage()">${t}</button>`).join('')}</div>`;
async function hldPage(){if(PF.seg=='perf'){let h;try{h=await pfBody()}catch(e){if(e.need){page(need(62),tabsFor(),TAB);return}throw e}
  page(`<h3>Leads</h3>${pfSegBar()}<h3>Telecaller performance</h3><div id="pfb">${h}</div>`,tabsFor(),TAB);return}
 page(`<h3>Leads</h3>${pfSegBar()}<div class="c"><small>View only: you can look at student leads and their history. Calling, editing and giving leads to telecallers is done by Admin or CEO.</small></div>
 <input id="hl_q" placeholder="Search name or number" value="${esc(PF.q)}" oninput="PF.q=this.value;PF.pg=0;clearTimeout(PF.tm);PF.tm=setTimeout(hldFetch,350)" autocomplete="off" aria-label="Search leads">
 <div class="g"><select aria-label="Status" onchange="PF.st=this.value;PF.pg=0;hldFetch()"><option value="">All statuses</option>${Object.keys(LST).map(s=>`<option value="${s}"${PF.st==s?' selected':''}>${esc(LST[s])}</option>`).join('')}</select>
 <select aria-label="Sort" onchange="PF.sort=this.value;PF.pg=0;hldFetch()">${[['new','Newest first'],['old','Oldest first'],['name','Name A to Z'],['follow','Call-again date'],['status','Status']].map(([v,t])=>`<option value="${v}"${PF.sort==v?' selected':''}>${t}</option>`).join('')}</select></div>
 <div id="hl_l"><div class="c">Loading…</div></div>`,tabsFor(),TAB);await hldFetch()}
async function hldFetch(){const box=$('#hl_l');if(!box)return;const my=PF.fq=(PF.fq||0)+1;
 try{const d=await pfCall('hr_leads_list',{p_q:PF.q||null,p_status:PF.st||null,p_sort:PF.sort,p_offset:PF.pg*50,p_limit:50});if(my!=PF.fq)return;PF.rows=d.rows;PF.tot=d.total;
  const from=d.total?PF.pg*50+1:0,to=PF.pg*50+d.rows.length,t=lToday();
  box.innerHTML=`<small>${from}–${to} of ${d.total} lead${d.total==1?'':'s'}</small><div class="c w"><table class="ldt"><tr><th>Name<th>Phone<th>Course<th>Source<th>Status<th>Telecaller<th>Call again<th>View</tr>
  ${d.rows.map(l=>`<tr class="row" onclick="lpOpen('${esc(l.id)}')"><td>${esc(l.full_name||'-')}<td>${esc(lShow(l.phone))}<td>${esc(l.course_interest||'')}<td>${esc(l.source)}<td>${lChip(l.status)}<td>${esc(l.assigned_name||'')}<td class="${l.next_follow_up&&l.next_follow_up<t&&LOPEN.includes(l.status)?'od':''}">${esc(l.next_follow_up&&LOPEN.includes(l.status)?lDay(l.next_follow_up):'')}<td onclick="event.stopPropagation()"><button class="s" onclick="lpOpen('${esc(l.id)}')">View</button>`).join('')||'<tr><td colspan="8">No leads found.'}</table></div>
  <div class="g"><button class="s" ${PF.pg?'':'disabled'} onclick="PF.pg--;hldFetch()">← Previous</button><button class="s" ${to>=d.total?'disabled':''} onclick="PF.pg++;hldFetch()">Next →</button></div>`}
 catch(e){if(box)box.innerHTML=e.need?need(62):`<div class="c err">${esc(isNet(e)?NETMSG:e.message)}</div>`}}

/* ---------------- HR: pending items (added to the HR overview) ---------------- */
async function hrPendingHtml(){try{const p=await pfCall('hr_pending'),L=[],a=(n,t,js)=>n>0&&L.push(`<a href="#" onclick="${js};return false">${n} ${t}</a>`);
 a(p.seats_to_record,`admitted lead${p.seats_to_record==1?'':'s'} with no seat booking recorded`,"go('inc')");
 a(p.seats_awaiting_eligibility,`seat booking${p.seats_awaiting_eligibility==1?'':'s'} waiting for eligibility`,"go('inc')");
 a(p.payouts_due,`incentive payout${p.payouts_due==1?'':'s'} due`,"go('inc')");
 a(p.probation_due,'probation review or decision due',"go('pex')");
 a(p.sim_not_returned,`SIM not returned after exit`,"go('pex')");
 a(p.refunds_to_pay,`SIM deposit refund${p.refunds_to_pay==1?'':'s'} to pay`,"go('pex')");
 if(p.payroll_last_month)L.push(`<a href="#" onclick="go('pay');return false">Salary of last month is ${p.payroll_last_month=='missing'?'not generated yet':'not finalized yet'}</a>`);
 return L.join('<br>')}catch(e){return ''}}
