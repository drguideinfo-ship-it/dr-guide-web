/* Agents see the college fee of their own students (update 11): the fee of each year, the total paid and the balance pending.
   Needs SQL file 20. Without it the agent sees a short note and everything else keeps working.
   The agent never gets the payment list, the bank details or the service charge entries: the database sends only these totals. */
const agMiss=e=>/PGRST202|PGRST205|42883|schema cache|does not exist|could not find/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
/* null = SQL file 20 is not run yet; otherwise a list (can be empty) */
async function agFees(id){const r=await sb.rpc('agent_fee_rows',{p_admission:id});
 if(r.error){if(agMiss(r.error))return null;throw r.error}
 return r.data||[]}
async function agFeeTotals(){const r=await sb.rpc('agent_fee_totals');
 if(r.error){if(agMiss(r.error))return null;throw r.error}
 const m=new Map();(r.data||[]).forEach(x=>m.set(x.admission_id,x));return m}
const agChip=s=>s=='paid'?'<span class="chip paid">Clear</span>':chip(s);
async function agFeeCard(id){let rows;
 try{rows=await agFees(id)}catch(e){return `<div class="c"><h3>College fee</h3><small>The fee could not be loaded. Please try again.</small></div>`}
 if(rows===null)return `<div class="c"><h3>College fee</h3><small>The fee details are not ready yet. Please ask the Dr Guide team.</small></div>`;
 if(!rows.length)return `<div class="c"><h3>College fee</h3><small>No fee has been set for this student yet.</small></div>`;
 return `<div class="c"><h3>College fee</h3>
  <div class="g">${card('Total fee',inr(sum(rows,'payable_amount')))}${card('Paid (total)',inr(sum(rows,'paid_amount')))}</div>
  <div class="g">${card('Balance pending',inr(sum(rows,'balance_due')))}${card('Years',rows.length)}</div>
  <div class="w"><table><tr><th>Year<th>Fee<th>Paid<th>Balance<th>Status</tr>${rows.map(f=>`<tr><td>Year ${f.year_number}<td>${inr(f.payable_amount)}<td>${inr(f.paid_amount)}<td>${inr(f.balance_due)}<td>${agChip(f.payment_status)}`).join('')}</table></div>
  <small>This is the college fee of your student. Your own commission is shown below.</small></div>`}
