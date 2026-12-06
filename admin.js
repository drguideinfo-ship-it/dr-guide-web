/* Admin forms + referral management (loaded by index.html) */
let LS={},CF='';
const T=()=>new Date().toISOString().slice(0,10);
const nm=(arr,id)=>(arr.find(x=>x.id==id)||{}).name;
const CO=()=>LS.k.map(k=>[k.id,nm(LS.c,k.college_id)+' – '+k.name]);
const DL=()=>LS.d.map(d=>[d.id,d.name]);
const AD=()=>LS.a.map(a=>[a.admission_id,a.student_name+' – '+a.college_name+(a.course_name?' · '+a.course_name:'')]);
async function loadLists(){const[c,k0,d,a,g]=await Promise.all([qAll(()=>sb.from('colleges').select('id,name').eq('status','active').order('name').order('id')),qAll(()=>sb.from('courses').select('id,name,college_id,duration_years').eq('status','active').order('name').order('id')),q(sb.from('dealers').select('id,name,type,status').order('name')),q(sb.from('v_admission_finance').select('admission_id,student_name,college_name,course_name').order('student_name')),q(sb.from('commission_agreements').select('id,admission_id,payer,commitment_amount'))]);const on=new Set(c.map(x=>x.id));LS={c,k:k0.filter(x=>on.has(x.college_id)),d,a,g}}   /* hidden colleges / courses are not offered for a new student */
const FM=()=>({
 student:{t:'Student + admission + fees',f:[{n:'code',l:'Student code',d:'ACZ-'+Date.now().toString().slice(-6)},{n:'name',l:'Student name'},{n:'phone',l:'Phone',opt:1},{n:'dob',l:'Date of birth (for birthday wishes)',t:'date',opt:1},{n:'course',l:'College – Course',o:CO(),srch:1},{n:'dealer',l:'Admission handled by',o:DL()},{n:'year',l:'Admission year',t:'number',d:new Date().getFullYear()},{n:'fee',l:'Fee per year ₹',t:'number'},{n:'red',l:'Year-1 reduction ₹ (optional)',t:'number',opt:1},{n:'due',l:'Year-1 due date',t:'date',d:T()},{n:'pay',l:'Agreed payable to college ₹ (optional)',t:'number',opt:1}],
  run:async v=>{const k=LS.k.find(x=>x.id==v.course);
   const [s]=await q(sb.from('students').insert({student_code:v.code,full_name:v.name,phone:v.phone||null,dob:v.dob||null}).select('id'));
   const [a]=await q(sb.from('admissions').insert({student_id:s.id,college_id:k.college_id,course_id:k.id,admission_year:+v.year,dealer_id:v.dealer,status:'confirmed'}).select('id'));
   const it=[];for(let y=1;y<=k.duration_years;y++){const d=new Date(v.due);d.setFullYear(d.getFullYear()+y-1);it.push({admission_id:a.id,year_number:y,fee_category:'tuition',scheduled_amount:+v.fee,approved_reduction:y==1?+(v.red||0):0,due_date:d.toISOString().slice(0,10)})}
   await q(sb.from('student_fee_items').insert(it));
   await q(sb.from('college_settlements').insert({admission_id:a.id,payable_amount:+(v.pay||0)}))}},
 xfee:{t:'Extra fee (uniform, books, hostel…)',f:[{n:'adm',l:'Student',o:AD()},{n:'cat',l:'Category',d:'uniform'},{n:'year',l:'Course year',t:'number',d:1},{n:'amt',l:'Amount ₹',t:'number'},{n:'red',l:'Reduction ₹ (optional)',t:'number',opt:1},{n:'due',l:'Due date',t:'date',d:T()}],
  run:async v=>{if(v.cat.trim().toLowerCase()=='tuition')throw new Error('Use a name other than tuition');await q(sb.from('student_fee_items').insert({admission_id:v.adm,year_number:+v.year,fee_category:v.cat.trim().toLowerCase(),scheduled_amount:+v.amt,approved_reduction:+(v.red||0),due_date:v.due}))}},
 payment:{t:'Record payment',f:[{n:'adm',l:'Student',o:AD()},{n:'type',l:'Type',o:[['student_payment','Student paid us'],['college_payment','We paid college'],['refund','Refund to student']]},{n:'amt',l:'Amount ₹',t:'number'},{n:'date',l:'Date',t:'date',d:T()},{n:'method',l:'Method (UPI/bank/cash)',opt:1},{n:'ref',l:'Reference / UTR',opt:1}],
  run:async v=>{let fi=null;if(v.type=='student_payment'){const it=await q(sb.from('v_fee_item_balances').select('*').eq('admission_id',v.adm).gt('balance_due',0).order('year_number'));
   if(!it.length)throw new Error('No pending fee for this student');if(+v.amt>+it[0].balance_due)throw new Error('Pending on the oldest fee item is ₹'+it[0].balance_due+'. Record the payment in parts.');fi=it[0].fee_item_id}
   await q(sb.from('payment_transactions').insert({admission_id:v.adm,fee_item_id:fi,txn_type:v.type,amount:+v.amt,txn_date:v.date,method:v.method||null,reference:v.ref||null,status:'verified'}))}},
 comm:{t:'Commission agreement',f:[{n:'adm',l:'Student',o:AD()},{n:'payer',l:'Direction',o:[['dealer','Dealer pays Dr Guide'],['academiczz','Dr Guide pays agent']]},{n:'amt',l:'Commission amount ₹',t:'number'}],
  run:async v=>{const [a]=await q(sb.from('admissions').select('dealer_id').eq('id',v.adm));await q(sb.from('commission_agreements').insert({dealer_id:a.dealer_id,admission_id:v.adm,payer:v.payer,commitment_amount:+v.amt,status:'approved'}))}},
 commpay:{t:'Commission payment',f:[{n:'ag',l:'Agreement',o:LS.g.map(g=>[g.id,(LS.a.find(a=>a.admission_id==g.admission_id)||{}).student_name+' · ₹'+g.commitment_amount+' · '+g.payer])},{n:'amt',l:'Amount ₹',t:'number'},{n:'date',l:'Date',t:'date',d:T()},{n:'ref',l:'Reference',opt:1}],
  run:async v=>{await q(sb.from('commission_transactions').insert({agreement_id:v.ag,amount:+v.amt,txn_date:v.date,reference:v.ref||null}))}},
 college:{t:'College',f:[{n:'name',l:'College name'},{n:'loc',l:'Location',opt:1}],run:async v=>{await q(sb.from('colleges').insert({name:v.name,location:v.loc||null}))}},
 course:{t:'Course',f:[{n:'col',l:'College',o:LS.c.map(c=>[c.id,c.name])},{n:'name',l:'Course name'},{n:'yrs',l:'Duration (years)',t:'number',d:4}],run:async v=>{await q(sb.from('courses').insert({college_id:v.col,name:v.name,duration_years:+v.yrs}))}},
 agent:{t:'Add agent',f:[{n:'name',l:'Agent name'},{n:'phone',l:'Phone number'},{n:'email',l:'Email address'},{n:'place',l:'Place / location'}],run:async v=>{await q(sb.from('dealers').insert({name:v.name,type:'agent',phone:v.phone,email:v.email,place:v.place}))}},dealer:{t:'Add dealer',f:[{n:'name',l:'Dealer name'},{n:'phone',l:'Phone number'},{n:'email',l:'Email address'},{n:'place',l:'Place / location'}],run:async v=>{await q(sb.from('dealers').insert({name:v.name,type:'dealer',phone:v.phone,email:v.email,place:v.place}))}},
 link:{t:'Link login to role',f:[{n:'email',l:'Login email (created in Supabase Authentication)'},{n:'role',l:'Role',o:[['student','Student'],['dealer','Dealer'],['agent','Agent'],['admin','Admin'],['ceo','CEO']]},{n:'name',l:'Full name'},{n:'user',l:'User ID shown to person (optional)',opt:1},{n:'dealer',l:'Dealer/agent record (for dealer/agent)',o:[['','— none —']].concat(DL())},{n:'code',l:'Student code (for students)',opt:1}],
  run:async v=>{await q(sb.rpc('admin_link_login',{p_email:v.email.trim(),p_role:v.role,p_name:v.name,p_username:v.user||null,p_dealer:v.dealer||null,p_student_code:v.code||null}))}}
});
const AM=[['clg','Colleges and courses (list · edit · delete)'],['pm','Agents and dealers (list · edit · delete)'],['mkt','Marketing materials (links · logos · states)'],['wiz','＋ Add student (full flow)'],['colfee','＋ College fee preset'],['college','＋ College'],['course','＋ Course'],['agent','＋ Agent'],['dealer','＋ Dealer'],['linkx','＋ Link login to role']];
function admHome(){return `<div class="g">${AM.map(a=>`<button class="s" style="padding:16px;margin-bottom:8px" onclick="${a[0]=='wiz'?'wizStart()':a[0]=='colfee'?'presetOpen()':a[0]=='linkx'?'linkOpen()':`openForm('${a[0]}')`}">${a[1]}</button>`).join('')}</div>`}
/* a long College – Course list gets a search box above it */
const SELSRC={};
function selSearch(id,t){const sel=document.getElementById(id),src=SELSRC[id]||[],w=String(t||'').toLowerCase().split(/\s+/).filter(Boolean),keep=sel.value;
 const rows=src.filter(o=>o[0]===''||w.every(x=>String(o[1]).toLowerCase().includes(x)));
 sel.innerHTML=rows.map(o=>`<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('')||'<option value="">No match</option>';
 if(rows.some(o=>o[0]==keep))sel.value=keep;if(sel.value!==keep&&sel.onchange)sel.onchange()}
const fld=f=>{if(f.o&&f.srch)SELSRC['f_'+f.n]=f.o;return `<label>${f.l}</label>`+(f.o&&f.srch?`<input id="fs_${f.n}" placeholder="Type to search…" oninput="selSearch('f_${f.n}',this.value)" autocomplete="off">`:'')+(f.o?`<select id="f_${f.n}">${f.o.map(o=>`<option value="${esc(o[0])}"${f.d==o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`:`<input id="f_${f.n}" type="${f.t||'text'}" value="${esc(f.d||'')}"${f.t=='number'?' step="0.01" inputmode="decimal"':''}>`)};
async function openForm(k){await run(async()=>{LLT=0;await loadLists();CF=k;const d=FM()[k];page(`<h3>${d.t}</h3><div class="c">${d.f.map(fld).join('')}<button class="a" onclick="subForm()">Save</button><p id="fm"></p></div>`,null,0,"go('adm')")})}
async function subForm(){const d=FM()[CF],v={},m=$('#fm');
 for(const f of d.f){v[f.n]=$('#f_'+f.n).value.trim();if(!f.opt&&!v[f.n]&&!(f.o&&f.o.length==0)){m.className='err';m.textContent='Fill: '+f.l;return}if(f.o&&f.o.length==0){m.className='err';m.textContent='Nothing to choose for: '+f.l+'. Add it first.';return}}
 m.className='err';m.textContent='Saving...';
 try{await d.run(v);m.className='';m.style.color='#0a7d3b';m.textContent='Saved ✔ (shows on all pages now)';d.f.forEach(f=>{if(!f.o&&f.t!='date')$('#f_'+f.n).value=''})}
 catch(e){m.className='err';m.style.color='';m.textContent=/duplicate|unique/i.test(e.message)?'Already exists (duplicate code/reference)':e.message}}
/* ---- referrals (Admin) ---- */
const RS=['referred','counseling','admitted','reward_approved','paid','rejected'];
async function refPage(){const r=await q(sb.from('referrals').select('*').order('created_at',{ascending:false}));const st=await q(sb.from('students').select('id,full_name'));const n={};st.forEach(s=>n[s.id]=s.full_name);
 return `<div class="c"><small>Set status + reward, press Save. When you pay the student, enter the amount and press Record payout.</small></div>`+(r.map(x=>`<div class="c"><b>${esc(x.candidate_name)}</b> <small>by ${esc(n[x.referrer_student_id])} · ${esc(x.candidate_phone)}</small><select id="rs${x.id}">${RS.map(s=>`<option${s==x.status?' selected':''}>${s}</option>`).join('')}</select><input id="rr${x.id}" type="number" value="${x.reward_amount}" placeholder="Reward ₹"><button class="a" onclick="refSave('${x.id}')">Save</button><input id="rp${x.id}" type="number" placeholder="Payout ₹" style="margin-top:10px"><button class="s" onclick="refPay('${x.id}')">Record payout</button></div>`).join('')||'<div class="c">No referrals yet</div>')}
async function refSave(id){const st=$('#rs'+id).value;let rw=+$('#rr'+id).value;await run(async()=>{
 if(!rw&&st=='reward_approved'){const s=await q(sb.from('app_settings').select('value').eq('key','referral_reward'));rw=+(s[0]&&s[0].value||0)}
 await q(sb.from('referrals').update({status:st,reward_amount:rw}).eq('id',id));go('ref')})}
async function refPay(id){const a=+$('#rp'+id).value;if(!(a>0))return alert('Enter payout amount');await run(async()=>{
 await q(sb.from('referral_payouts').insert({referral_id:id,amount:a}));
 const p=await q(sb.from('referral_payouts').select('amount').eq('referral_id',id));const [r]=await q(sb.from('referrals').select('reward_amount').eq('id',id));
 if(sum(p,'amount')>=+r.reward_amount&&+r.reward_amount>0)await q(sb.from('referrals').update({status:'paid'}).eq('id',id));go('ref')})}
