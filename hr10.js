/* Update 41 - Office: running costs (needs SQL 66)
   Office > Expenses: rent, electricity, water, internet, phone recharge, petty cash, supplies, maintenance, other.
   Shows the TOTAL COST OF THE OFFICE for a month = salary paid + incentive paid + office expenses, with the last 6 months.
   Admin / CEO add, change and cancel expenses (nothing is deleted). HR can only look. */
const OX={m:'',costs:null,list:[],f:{},cx:null,msg:'',busy:0};
NT.hr.oex=NT.admin.oex=NT.ceo.oex=oxPage;
const OX_C={rent:'Rent',electricity:'Electricity bill',water:'Water bill',internet:'Internet / WiFi',phone:'Phone recharge',petty_cash:'Petty cash',supplies:'Supplies and purchases',maintenance:'Repairs and maintenance',other:'Other'};
const OX_V={cash:'Cash',bank:'Bank transfer',upi:'UPI',card:'Card'};
const oxCan=()=>me.role=='admin'||me.role=='ceo';
const oxMon=d=>new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const oxD=d=>d?new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const oxCall=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error){if(hrMissing(r.error))throw Object.assign(new Error('NEED66'),{need:66});throw r.error}return r.data};
async function oxPage(){if(!OX.m)OX.m=pfMonths()[0];
 try{const [c,l]=await Promise.all([oxCall('office_costs',{p_month:OX.m}),oxCall('office_expense_list',{p_month:OX.m})]);OX.costs=c;OX.list=l||[]}
 catch(e){if(e.need){page(need(66),tabsFor(),TAB);return}toast(isNet(e)?NETMSG:(e.message||'Something went wrong. Please try again.'));if(!OX.costs)return}
 oxDraw()}
function oxDraw(){const C=OX.costs||{},f=OX.f,ed=!!f.id;
 const cat=(C.by_category||[]).map(x=>`<div class="row"><span>${esc(OX_C[x.category]||x.category)} <small>(${x.n})</small></span><b>${inr(x.total)}</b></div>`).join('');
 const tr=(C.trend||[]).map(t=>`<div class="row"><span>${esc(oxMon(t.month))}${t.month==C.month?' <small>(shown)</small>':''}</span><span><small>Salary ${inr(t.salary)} · Incentive ${inr(t.incentive)} · Expenses ${inr(t.expenses)}</small> <b>${inr(t.total)}</b></span></div>`).join('');
 const form=oxCan()?`<div class="c" id="ox_form"><b>${ed?'Change this expense':'Add an expense'}</b>
  <div class="g"><div><label for="ox_d">Date</label><input id="ox_d" type="date" value="${esc(f.date||istToday())}"></div>
  <div><label for="ox_c">What for</label><select id="ox_c">${Object.keys(OX_C).map(k=>`<option value="${k}"${(f.cat||'rent')==k?' selected':''}>${esc(OX_C[k])}</option>`).join('')}</select></div></div>
  <div class="g"><div><label for="ox_a">Amount (₹)</label><input id="ox_a" type="number" min="1" step="0.01" inputmode="decimal" value="${esc(f.amt||'')}"></div>
  <div><label for="ox_v">Paid by</label><select id="ox_v"><option value="">Not noted</option>${Object.keys(OX_V).map(k=>`<option value="${k}"${f.via==k?' selected':''}>${esc(OX_V[k])}</option>`).join('')}</select></div></div>
  <label for="ox_n">Note (optional)</label><input id="ox_n" maxlength="200" placeholder="e.g. November rent, KSEB bill, tea and stationery" value="${esc(f.note||'')}">
  <p id="ox_e" class="err" role="alert"></p><button class="a" onclick="oxSave()">${ed?'Save changes':'Add expense'}</button>${ed?' <button class="s" onclick="OX.f={};oxDraw()">Cancel</button>':''}</div>`:'';
 const rows=OX.list.length?OX.list.map((x,i)=>`<div class="c"><div class="row"><b>${esc(OX_C[x.category]||x.category)}</b><b>${inr(x.amount)}</b></div><small>${oxD(x.exp_date)}${x.paid_via?' · '+esc(OX_V[x.paid_via]||x.paid_via):''}${x.note?' · '+esc(x.note):''}${x.added_by?' · added by '+esc(x.added_by):''}</small>
   ${oxCan()?(OX.cx==x.id?`<label for="ox_r">Why is it cancelled?</label><input id="ox_r" maxlength="200"><p id="ox_re" class="err" role="alert"></p><button class="a" onclick="oxVoid(${i})">Cancel this expense</button> <button class="s" onclick="OX.cx=null;oxDraw()">Keep it</button>`
     :`<div><button class="s" onclick="oxEdit(${i})">Change</button> <button class="s" onclick="oxRepeat(${i})">Repeat this</button> <button class="s" onclick="OX.cx='${esc(x.id)}';oxDraw()">Cancel expense</button></div>`):''}</div>`).join(''):'<div class="c"><small>No expense added for this month yet.</small></div>';
 page(`<h3>Office expenses</h3><div class="c"><label for="ox_m">Month</label><select id="ox_m" onchange="OX.m=this.value;OX.f={};OX.cx=null;oxPage()">${pfMonths().map(m=>`<option value="${m}"${OX.m==m?' selected':''}>${esc(oxMon(m))}</option>`).join('')}</select></div>
 ${OX.msg?`<div class="c"><small>${esc(OX.msg)}</small></div>`:''}
 <div class="c"><small>Total cost of the office in ${esc(oxMon(C.month||OX.m))}</small><b style="font-size:1.6em;display:block">${inr(C.total||0)}</b>
  <div class="row"><span>Salary paid</span><b>${inr(C.salary||0)}</b></div><div class="row"><span>Incentive paid</span><b>${inr(C.incentive||0)}</b></div><div class="row"><span>Office expenses</span><b>${inr(C.expenses||0)}</b></div>
  <small>Salary and incentive are counted in the month they were paid (not the month they were earned). Agent and dealer payments are not included here; see Finance &amp; Network.</small></div>
 ${cat?`<div class="c"><b>Office expenses by type</b>${cat}</div>`:''}
 ${form}<h3>Expenses in ${esc(oxMon(OX.m))}</h3>${rows}
 ${OX.list.length?`<button class="s" onclick="oxCsv()">Download (CSV, opens in Excel)</button>`:''}
 <div class="c"><b>Last 6 months</b>${tr}</div>`,tabsFor(),TAB)}
function oxRead(){const g=id=>{const e=document.getElementById(id);return e?e.value:''};OX.f={id:OX.f.id||null,date:g('ox_d'),cat:g('ox_c'),amt:g('ox_a'),via:g('ox_v'),note:g('ox_n')}}
async function oxSave(){oxRead();const f=OX.f,er=document.getElementById('ox_e');
 if(!f.date){er.textContent='Choose the date.';return}if(!(+f.amt>0)){er.textContent='Enter the amount (more than 0).';return}
 try{await oxCall('office_expense_save',{p_id:f.id||null,p_date:f.date,p_category:f.cat,p_amount:+f.amt,p_note:f.note||null,p_via:f.via||null})}
 catch(e){if(e.need){page(need(66),tabsFor(),TAB);return}er.textContent=isNet(e)?NETMSG:(e.message||'Could not save. Please try again.');return}
 const mm=f.date.slice(0,7)+'-01';OX.msg=(f.id?'Expense changed.':'Expense added.')+(mm!=OX.m?' It is dated '+oxMon(mm)+', so look at that month to see it.':'');OX.f={};toast(f.id?'Saved':'Expense added');oxPage()}
function oxEdit(i){const x=OX.list[i];OX.f={id:x.id,date:String(x.exp_date).slice(0,10),cat:x.category,amt:x.amount,via:x.paid_via||'',note:x.note||''};OX.cx=null;oxDraw();const e=document.getElementById('ox_form');if(e)e.scrollIntoView({behavior:'smooth',block:'center'})}
function oxRepeat(i){const x=OX.list[i];OX.f={id:null,date:istToday(),cat:x.category,amt:x.amount,via:x.paid_via||'',note:x.note||''};OX.cx=null;oxDraw();const e=document.getElementById('ox_form');if(e)e.scrollIntoView({behavior:'smooth',block:'center'})}
async function oxVoid(i){const x=OX.list[i],r=document.getElementById('ox_r'),er=document.getElementById('ox_re');if(!r.value.trim()){er.textContent='Write the reason.';return}
 try{await oxCall('office_expense_void',{p_id:x.id,p_reason:r.value.trim()})}catch(e){er.textContent=isNet(e)?NETMSG:(e.message||'Could not cancel. Please try again.');return}
 OX.cx=null;OX.msg='Expense cancelled. It is kept in the records but not counted.';toast('Cancelled');oxPage()}
function oxCsv(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const L=[['Date','Type','Amount','Paid by','Note','Added by'].map(q).join(',')].concat(OX.list.map(x=>[x.exp_date,OX_C[x.category]||x.category,x.amount,OX_V[x.paid_via]||'',x.note||'',x.added_by||''].map(q).join(',')));
 lDownload('academiczz-office-expenses-'+OX.m.slice(0,7)+'.csv',L.join('\r\n'))}
