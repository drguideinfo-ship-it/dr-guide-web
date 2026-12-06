/* Update 38 - HR project, Phase 8: Reports (needs SQL 62 and 63)
   Attendance, Leave, Employee performance, Admissions, Salary history, Incentive  (Admin, CEO, HR)
   Agent payments, Dealer collections, Finance summary                              (Admin, CEO only; never shown to HR)
   Each report: month filter, employee filter where it applies, table on screen, Download (CSV for Excel). */
const RP={rep:'att',m:'',u:'',emps:null,out:null,busy:0};
NT.hr.rep=NT.admin.rep=NT.ceo.rep=rpPage;
const RP_ALL=[['att','Attendance'],['leave','Leave'],['perf','Employee performance'],['adm','Admissions'],['sal','Salary history'],['inc','Incentive'],['agent','Agent payments'],['dealer','Dealer collections'],['fin','Finance summary']];
const RP_MONEY=['agent','dealer','fin'];
const rpList=()=>RP_ALL.filter(r=>!RP_MONEY.includes(r[0])||me.role=='admin'||me.role=='ceo');
const rpEmp=r=>!RP_MONEY.includes(r);
const rpCall=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED63'),{need:63});throw netErr(r.error)}return r.data};
const rpD=x=>x?new Date(String(x).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const rpMonths=()=>typeof pfMonths=='function'?pfMonths():[];
const rpMon=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const rpLeaveKind=k=>String(k||'').replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
const rpSt=s=>String(s||'').replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
/* a column is [label,type]: t text, n number, m money, d date */
const rpTot=(rows,idx)=>rows.length?idx.map(i=>i==null?null:rows.reduce((a,r)=>a+(+r[i]||0),0)):null;

async function rpPage(){
 if(!RP.m&&RP.rep!='sal')RP.m=rpMonths()[0]||'';
 if(!rpList().some(r=>r[0]==RP.rep))RP.rep='att';
 try{if(!RP.emps){const e=await rpCall('payroll_staff');RP.emps=e||[]}}catch(e){if(e.need||hrMissing(e)){page(need(59),tabsFor(),TAB);return}throw e}
 page(`<h3>Reports</h3>${rpBar()}<div id="rpo"><div class="c">Loading…</div></div>`,tabsFor(),TAB);await rpRun()}
function rpBar(){const noM=RP.rep=='sal';
 return `<div class="c"><div class="g"><div><label for="rp_r">Report</label><select id="rp_r" onchange="RP.rep=this.value;rpPage()">${rpList().map(r=>`<option value="${r[0]}"${RP.rep==r[0]?' selected':''}>${esc(r[1])}</option>`).join('')}</select></div>
  <div><label for="rp_m">Month</label><select id="rp_m" onchange="RP.m=this.value;rpRun()">${noM?`<option value=""${RP.m===''?' selected':''}>All history</option>`:''}${rpMonths().map(m=>`<option value="${m}"${RP.m==m?' selected':''}>${esc(rpMon(m))}</option>`).join('')}</select></div>
  ${rpEmp(RP.rep)?`<div><label for="rp_u">Employee</label><select id="rp_u" onchange="RP.u=this.value;rpRun()"><option value="">All employees</option>${(RP.emps||[]).map(e=>`<option value="${esc(e.user_id)}"${RP.u==e.user_id?' selected':''}>${esc(e.full_name)}</option>`).join('')}</select></div>`:''}</div></div>`}
async function rpRun(){const box=$('#rpo');if(!box)return;const my=RP.busy=(RP.busy||0)+1;
 if(RP.rep=='sal'){}else if(!RP.m)RP.m=rpMonths()[0]||'';
 try{const o=await rpLoad();if(my!=RP.busy)return;RP.out=o;box.innerHTML=rpHtml(o)}
 catch(e){if(my!=RP.busy)return;box.innerHTML=e.need?need(e.need):`<div class="c err">${esc(isNet(e)?NETMSG:e.message)}</div>`}}

/* ---------------- the nine reports ---------------- */
async function rpLoad(){const m=RP.m||null,u=RP.u||null,R=RP.rep;
 if(R=='att'){const d=await rpCall('rep_attendance',{p_month:m,p_user:u});const rows=d.map(x=>[x.full_name,x.present,x.late,x.half_day,x.absent,x.leave,x.marked_by_office]);
  return {name:'attendance',note:'Days in the month up to yesterday. Sundays and holidays are not counted. “Marked by office” = days Admin or HR marked or approved by request.',secs:[{cols:[['Employee','t'],['Present','n'],['Late','n'],['Half-day','n'],['Absent','n'],['On leave','n'],['Marked by office','n']],rows,tot:rpTot(rows,[null,1,2,3,4,5,6])}]}}
 if(R=='leave'){const d=await rpCall('rep_leave',{p_month:m,p_user:u});const rows=d.map(x=>[x.full_name,rpLeaveKind(x.kind),x.from_date,x.to_date,x.days,rpSt(x.status),x.paid_days==null?'':x.paid_days,x.unpaid_days==null?'':x.unpaid_days,x.decided_by||'']);
  return {name:'leave',note:'Every leave request that touches the month (it may start or end in another month).',secs:[{cols:[['Employee','t'],['Type','t'],['From','d'],['To','d'],['Days','n'],['Status','t'],['Paid days','n'],['Unpaid days','n'],['Decided by','t']],rows}]}}
 if(R=='perf'){const d=await rpCall('tele_performance',{p_month:m});let L=d.rows;if(u)L=L.filter(x=>x.user_id==u);
  const rows=L.map(x=>[x.full_name,x.calls_month,x.connected_month,x.calls_month?Math.round(x.connected_month*1000/x.calls_month)/10:0,x.bookings,x.target,x.leads_total,x.workload,x.interested,x.admitted,x.conversion,x.overdue]);
  return {name:'performance',note:'Calls and seats are for the month. Leads held, open leads, interested, admitted, conversion and missed follow-ups are the totals as of today. Connected = the person answered. The target does not change pay.',secs:[{cols:[['Telecaller','t'],['Calls','n'],['Connected','n'],['Connected %','n'],['Seats booked','n'],['Target','n'],['Leads held','n'],['Open leads','n'],['Interested','n'],['Admitted','n'],['Conversion %','n'],['Missed follow-ups','n']],rows,tot:rpTot(rows,[null,1,2,null,4,null,null,null,null,null,null,null])}]}}
 if(R=='adm'){const d=await rpCall('rep_admissions',{p_month:m,p_user:u});const sf=me.role=='admin'||me.role=='ceo';
  const rows=d.map(x=>[x.admission_date,x.student_name,x.college_name,x.course_name||'',rpSt(x.status),+x.first_year_fee||0,+x.fees_collected||0,x.recorded_by||''].concat(sf?[x.agent_name||'',x.dealer_name||'']:[]));
  return {name:'admissions',note:'Admissions dated in the month. Employee = the staff member who recorded the admission.',secs:[{cols:[['Date','d'],['Student','t'],['College','t'],['Course','t'],['Status','t'],['First-year fee','m'],['Fees collected','m'],['Recorded by','t']].concat(sf?[['Agent','t'],['Dealer','t']]:[]),rows,tot:rpTot(rows,[null,null,null,null,null,5,6])}]}}
 if(R=='sal'){const d=await rpCall('rep_salary',{p_month:m,p_user:u});
  const h=d.history.map(x=>[x.full_name,+x.amount,x.effective_from,x.note||'',x.changed_by||'']);
  const secs=[{title:m?'Salary changes in '+rpMon(m):'Salary history (all changes)',cols:[['Employee','t'],['Monthly salary','m'],['From','d'],['Note','t'],['Changed by','t']],rows:h}];
  if(m){const p=d.payroll.map(x=>[x.emp_name,+x.base,+x.deductions,+x.holiday_pay,+x.adj,+x.sim_hold,+x.net,rpSt(x.status),x.paid_on||'']);
   secs.push({title:'Salary of '+rpMon(m)+' (finalized payroll)',cols:[['Employee','t'],['Salary','m'],['Deductions','m'],['Holiday extra','m'],['Adjustment','m'],['SIM deposit held','m'],['Net salary','m'],['Status','t'],['Paid on','d']],rows:p,tot:rpTot(p,[null,1,2,3,4,5,6]),empty:'No finalized payroll for this month yet.'})}
  return {name:'salary',note:'Only Admin, CEO and HR can see this report.',secs}}
 if(R=='inc'){const d=await rpCall('seat_list',{p_month:m,p_user:u});
  const rows=d.map(x=>[x.telecaller_name,x.student_name,x.booked_on,+x.booking_amount,rpSt(x.state),x.eligible_on||'',x.state=='cancelled'?0:+(x.paid_amount!=null?x.paid_amount:x.rate)||0,x.paid_on||'']);
  return {name:'incentive',note:'Seats booked in the month. Incentive = the amount paid, or the amount due at the month\'s slab if not paid yet. Cancelled seats carry no incentive.',secs:[{cols:[['Telecaller','t'],['Student','t'],['Booked on','d'],['Booking amount','m'],['State','t'],['Eligible on','d'],['Incentive','m'],['Paid on','d']],rows,tot:rpTot(rows,[null,null,null,3,null,null,6,null])}]}}
 if(R=='agent'){const d=await rpCall('rep_agent_payments',{p_month:m});const rows=d.map(x=>[x.txn_date,x.agent_name,x.student_name,x.college_name,+x.amount,x.method||'',x.reference||'']);
  return {name:'agent-payments',note:'Commission paid to agents in the month (verified payments).',secs:[{cols:[['Date','d'],['Agent','t'],['Student','t'],['College','t'],['Amount','m'],['Method','t'],['Reference','t']],rows,tot:rpTot(rows,[null,null,null,null,4,null,null])}]}}
 if(R=='dealer'){const d=await rpCall('rep_dealer_collections',{p_month:m});const rows=d.map(x=>[x.txn_date,x.dealer_name,x.student_name,x.college_name,+x.amount,x.collected_via?rpSt(x.collected_via):'',x.method||'',x.reference||'']);
  return {name:'dealer-collections',note:'Commission received from dealers in the month (verified).',secs:[{cols:[['Date','d'],['Dealer','t'],['Student','t'],['College','t'],['Amount','m'],['Collected via','t'],['Method','t'],['Reference','t']],rows,tot:rpTot(rows,[null,null,null,null,4,null,null,null])}]}}
 const f=await rpCall('rep_finance',{p_month:m});
 const rows=[['New admissions',f.admissions],['Admissions cancelled',f.cancelled],['Student fees collected',+f.student_fees],['Refunds to students',+f.refunds],['Paid to colleges',+f.paid_to_college],['Commission paid to agents',+f.agent_paid],['Commission received from dealers',+f.dealer_received],['Commission margin (received minus paid to agents)',+f.commission_margin],['Salary paid',+f.salary_paid],['Incentive paid',+f.incentive_paid]];
 return {name:'finance-summary',note:'Verified payments dated in the month. Student fees pass through to the colleges, so they are not company income. The margin uses the same rule as the student ledger (dealer commission received minus agent commission paid).',secs:[{cols:[['Item','t'],['Amount','f']],rows,fin:1}]}}

/* ---------------- display + CSV ---------------- */
function rpCell(v,t,money){if(v===''||v==null)return '';if(t=='m')return inr(+v);if(t=='d')return rpD(v);if(t=='f')return money?inr(+v):String(v);return String(v)}
function rpHtml(o){const sec=(s)=>{const fin=s.fin;
  const head=`<tr>${s.cols.map(c=>`<th>${esc(c[0])}`).join('')}</tr>`;
  const body=s.rows.map((r,i)=>`<tr>${r.map((v,j)=>`<td>${esc(rpCell(v,s.cols[j][1],fin&&i>=2))}`).join('')}`).join('')||`<tr><td colspan="${s.cols.length}">${esc(s.empty||'Nothing found for this month.')}`;
  const tot=s.tot?`<tr>${s.tot.map((v,j)=>j==0?'<td><b>Total</b>':v==null?'<td>':`<td><b>${esc(s.cols[j][1]=='m'?inr(v):String(Math.round(v*10)/10))}</b>`).join('')}</tr>`:'';
  return `${s.title?`<h3>${esc(s.title)}</h3>`:''}<div class="c w"><table>${head}${body}${tot}</table></div>`};
 return `<div class="c"><small>${esc(o.note||'')}</small></div>${o.secs.map(sec).join('')}<button class="s" onclick="rpCsv()">Download (CSV, opens in Excel)</button>`}
function rpCsv(){const o=RP.out;if(!o||typeof lDownload!='function')return;const C=typeof lCsvCell=='function'?lCsvCell:v=>String(v==null?'':v),L=[];
 o.secs.forEach(s=>{if(s.title)L.push(C(s.title));L.push(s.cols.map(c=>C(c[0])).join(','));s.rows.forEach(r=>L.push(r.map(C).join(',')));if(s.tot)L.push(s.tot.map((v,j)=>j==0?C('Total'):v==null?'':C(Math.round(v*100)/100)).join(','));L.push('')});
 lDownload('academiczz-'+o.name+'-'+(RP.m?RP.m.slice(0,7):'all')+'.csv',L.join('\r\n'))}
