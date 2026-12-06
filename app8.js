/* v8 (update 5 + 6): pages for students / agents / dealers - Help desk, Notes, Documents, Dr Guide details,
   agent bank details, Campus (Refer a Student 2026 + Campus Partner 2027). Safe when SQL 13 / 14 is not run yet. */
(()=>{const s=document.createElement('style');s.textContent=
'.bd{display:inline-block;min-width:18px;padding:0 6px;border-radius:9px;background:#d00;color:#fff;font-size:11px;line-height:18px;text-align:center;margin-left:4px}'+
'.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#230E47;color:#fff;padding:9px 16px;border-radius:20px;font-size:13px;z-index:99;box-shadow:0 2px 8px #0005}'+
'.steps{display:flex;gap:4px;margin:10px 0}.steps div{flex:1;text-align:center;font-size:11px;color:#889;border-top:4px solid #E3DEED;padding-top:4px}.steps div.on{border-color:var(--y);color:#251B35;font-weight:600}.steps div.now{border-color:var(--n);color:var(--n);font-weight:600}'+
'.msg{padding:8px 10px;border-radius:10px;margin:6px 0;background:#F3EFFA;max-width:94%;font-size:14px;word-break:break-word}.msg.me{background:#6ADAE7;margin-left:auto}.msg.in{background:#ffeaea;border:1px dashed #c66}.msg small{display:block;color:#667;font-size:11px}'+
'.rowc{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #F4EFFE;padding:7px 0}.rowc:last-child{border-bottom:0}.rowc small{margin:0}.rowc b{font-size:14px;word-break:break-all}'+
'.urg{border-left:5px solid #d00}.seg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.seg button{padding:7px 12px;font-size:13px}'+
'.tree ul{list-style:none;margin:2px 0 2px 6px;padding-left:14px;border-left:2px solid #E3DEED}.tree li{margin:6px 0}.tree small{display:inline;margin-left:6px}'+
'textarea{width:100%;padding:10px;margin:4px 0 10px;border:1px solid #ccd;border-radius:8px;font-size:15px;font-family:inherit;min-height:90px}'+
'.received{background:#ECE8F4}.assigned,.in_progress,.pending,.contacted,.meeting_done{background:#6ADAE7}.resolved,.closed,.admission_taken,.joined_team,.active{background:#d6f5df}.rejected,.not_interested,.inactive{background:#ffd9d9}.interested{background:#EBE1FD}.new{background:#ECE8F4}'+
'.ck{display:flex;gap:8px;align-items:flex-start;font-size:13px;color:#251B35;margin:6px 0 12px}.ck input{width:auto;margin:3px 0 0}.warn{background:#6ADAE7;border-left:5px solid var(--y)}.emg{background:#ffeaea;border-left:5px solid #d00}';
document.head.appendChild(s)})();

const NT={student:{},agent:{},dealer:{},admin:{},ceo:{}};
const qs=async p=>{try{const r=await p;return r.error?null:(r.data||[])}catch(e){return null}};
const rp=(fn,a)=>Promise.resolve(sb.rpc(fn,a)).then(r=>r.error?null:(r.data==null?[]:r.data),()=>null);
const need=n=>`<div class="c err"><b>Database update missing.</b><br>This page needs SQL file ${n}. Ask the Admin to run it once in Supabase (SQL Editor). Everything else keeps working.</div>`;
const myTabs=()=>me.role=='student'?ST:tabsFor();
const dtm=d=>d?new Date(d).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'-';
const nl=s=>esc(s).replace(/\n/g,'<br>');
const tel=p=>{const d=String(p||'').replace(/\D/g,'');return d?`<a href="tel:${d}">${esc(p)}</a>`:esc(p||'-')};
const wa=(p,t)=>{const d=String(p||'').replace(/\D/g,'').slice(-10);return d?`https://wa.me/91${d}${t?'?text='+encodeURIComponent(t):''}`:''};
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),1800)}
async function cp(t){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(_){}x.remove()}toast('Copied ✔')}
const cpb=(v,l)=>v?`<button class="s" style="padding:5px 10px;font-size:12px" data-c="${esc(v)}" onclick="cp(this.dataset.c)">${l||'Copy'}</button>`:'';
const crow=(l,v,copy)=>`<div class="rowc"><div><small>${l}</small><b>${esc(v||'-')}</b></div>${copy&&v?cpb(v):''}</div>`;
const mask=a=>a?'•'.repeat(Math.max(0,String(a).length-4))+String(a).slice(-4):'';
const okUrl=u=>/^https:\/\/\S+$/.test(String(u||''));

/* ---------- contacts card on the student's Fees page ---------- */
async function contactsCard(){
 const [ct,ci]=await Promise.all([rp('my_contacts'),qs(sb.from('company_info').select('phone,whatsapp').eq('id',1))]);
 const a=ct&&ct[0],c=ci&&ci[0];if(!a&&!(c&&c.phone))return '';
 return `<div class="c"><b>Your contacts</b>${a?`<div class="rowc"><div><small>Your agent</small><b>${esc(a.agent_name)}</b></div>${a.agent_phone?`<div>${tel(a.agent_phone)}</div>`:''}</div>`:''}${c&&c.phone?`<div class="rowc"><div><small>Dr Guide</small><b>${esc(c.phone)}</b></div><div><a href="tel:${esc(c.phone)}">Call</a> · <a href="${wa(c.whatsapp||c.phone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div>`:''}</div>`}

/* ---------- Dr Guide details (everyone reads, only Admin edits) ---------- */
NT.student.aca=NT.agent.aca=NT.dealer.aca=NT.admin.aca=NT.ceo.aca=acaPage;
async function acaPage(){const r=await qs(sb.from('company_info').select('*').eq('id',1));if(r===null){page(need(13),myTabs(),TAB);return}
 const c=r[0]||{},bank=[['Account holder',c.holder_name],['Bank',c.bank_name],['Branch',c.branch],['Account number',c.account_number],['IFSC',c.ifsc],['UPI ID',c.upi_id]];
 const all=bank.filter(x=>x[1]).map(x=>x[0]+': '+x[1]).join('\n');
 page(`<h3>Dr Guide details</h3><div class="c"><b>Bank account</b><small>Pay only to this account. Always keep the payment receipt / UTR.</small>${bank.map(x=>crow(x[0],x[1],1)).join('')}${all?`<button class="a" data-c="${esc(all)}" onclick="cp(this.dataset.c)">Copy all bank details</button>`:'<div class="c warn">Bank details are not added yet. Dr Guide will add them soon.</div>'}</div>
 <div class="c"><b>Contact</b>${crow('Phone',c.phone,1)}${crow('WhatsApp',c.whatsapp,1)}${crow('Email',c.email,1)}${crow('Emergency number',c.emergency_phone,1)}</div>${me.role=='admin'?'<button class="s" onclick="acaEdit()">Edit details</button>':''}`,myTabs(),TAB)}
const ACF=[['holder_name','Account holder name'],['bank_name','Bank name'],['branch','Branch'],['account_number','Account number','tel'],['account2','Confirm account number','tel'],['ifsc','IFSC code'],['upi_id','UPI ID'],['phone','Phone number','tel'],['whatsapp','WhatsApp number','tel'],['email','Email','email'],['emergency_phone','Emergency number','tel']];
async function acaEdit(){const r=await qs(sb.from('company_info').select('*').eq('id',1));const c=(r&&r[0])||{};
 page(`<h3>Edit Dr Guide details</h3><div class="c">${ACF.map(f=>`<label>${f[1]}</label><input id="ac_${f[0]}" type="${f[2]||'text'}" value="${esc(f[0]=='account2'?c.account_number:c[f[0]])}">`).join('')}<small>Account number and IFSC are checked before saving. Everyone logged in can see these details.</small><p id="wm" class="err"></p><button class="a" onclick="acaSave()">Save</button></div>`,null,0,"go('aca')")}
async function acaSave(){await run2(async()=>{const o={};ACF.forEach(f=>{o[f[0]]=$('#ac_'+f[0]).value.trim()});
 o.account_number=o.account_number.replace(/\s/g,'');o.ifsc=o.ifsc.replace(/\s/g,'').toUpperCase();
 if(o.account_number&&o.account_number!==o.account2.replace(/\s/g,''))throw new Error('Account numbers do not match');
 if(o.account_number&&!/^\d{9,18}$/.test(o.account_number))throw new Error('Account number must be 9 to 18 digits');
 if(o.ifsc&&!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(o.ifsc))throw new Error('IFSC looks wrong (example SBIN0001234)');
 delete o.account2;Object.keys(o).forEach(k=>{if(o[k]==='')o[k]=null});o.id=1;
 await q(sb.from('company_info').upsert(o,{onConflict:'id'}));toast('Saved ✔');go('aca')})}

/* ---------- agent: my bank details ---------- */
NT.agent.bank=bankMine;
async function bankMine(){const r=await qs(sb.from('agent_bank').select('*').eq('dealer_id',me.dealer_id));if(r===null){page(need(13),tabsFor(),TAB);return}
 const b=r[0];page(`<h3>My bank details</h3><div class="c"><small>Dr Guide uses these to pay your commission. Only you, the Admin and the CEO can see them.</small>${b?crow('Account holder',b.holder_name)+crow('Bank',b.bank_name)+crow('Account number',mask(b.account_number))+crow('IFSC',b.ifsc)+`<small>Last updated ${dtm(b.updated_at)}</small>`:'<div class="c warn">Not added yet. Please add your bank details.</div>'}</div>
 <div class="c"><b>${b?'Change bank details':'Add bank details'}</b><label>Account holder name</label><input id="bk_h" value="${esc(b&&b.holder_name)}"><label>Bank name</label><input id="bk_b" value="${esc(b&&b.bank_name)}"><label>Account number${b?' (leave empty to keep the old one)':''}</label><input id="bk_a" type="tel" inputmode="numeric" autocomplete="off"><label>Confirm account number</label><input id="bk_a2" type="tel" inputmode="numeric" autocomplete="off"><label>IFSC code</label><input id="bk_i" value="${esc(b&&b.ifsc)}" autocapitalize="characters"><p id="wm" class="err"></p><button class="a" onclick="bankSaveMine(${b?1:0})">Save</button></div>`,tabsFor(),TAB)}
function bankRead(old){const o={holder_name:$('#bk_h').value.trim(),bank_name:$('#bk_b').value.trim(),ifsc:$('#bk_i').value.replace(/\s/g,'').toUpperCase()},a=$('#bk_a').value.replace(/\s/g,''),a2=$('#bk_a2').value.replace(/\s/g,'');
 if(!o.holder_name||!o.bank_name)throw new Error('Enter account holder name and bank name');
 if(!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(o.ifsc))throw new Error('IFSC looks wrong (example SBIN0001234)');
 if(a||!old){if(!/^\d{9,18}$/.test(a))throw new Error('Account number must be 9 to 18 digits');if(a!==a2)throw new Error('Account numbers do not match');o.account_number=a}
 return o}
async function bankSaveMine(old){await run2(async()=>{const o=bankRead(old);o.dealer_id=me.dealer_id;await q(sb.from('agent_bank').upsert(o,{onConflict:'dealer_id'}));toast('Saved ✔');go('bank')})}

/* ---------- Notes (student sees only notes of own course) ---------- */
NT.student.notes=async()=>{const r=await qs(sb.from('study_notes').select('*').order('created_at',{ascending:false}));if(r===null){page(need(13),ST,TAB);return}
 window.NOTES=r;page(`<h3>Notes</h3><div class="c"><small>Study notes for your course. They open in Google Drive.</small></div><input id="nq" placeholder="Search notes" oninput="notesList()"><div id="nl">${notesRows(r)}</div>`,ST,TAB)};
const notesRows=a=>a.map(n=>`<div class="c"><b>${esc(n.title)}</b><small>${esc([n.subject,n.year_number?'Year '+n.year_number:''].filter(Boolean).join(' · '))}</small>${okUrl(n.drive_url)?`<a href="${esc(n.drive_url)}" target="_blank" rel="noopener noreferrer">Open notes</a>`:''}</div>`).join('')||'<div class="c">No notes for your course yet.</div>';
function notesList(){const t=$('#nq').value.toLowerCase();$('#nl').innerHTML=notesRows((window.NOTES||[]).filter(n=>(n.title+' '+(n.subject||'')).toLowerCase().includes(t)))}
/* ---------- Notes Member: sees ONLY study notes (the database locks everything else) ---------- */
const NM_LV={plus_one:'Plus One',plus_two:'Plus Two'},NM_ST={science:'Science',commerce:'Commerce',humanities:'Humanities',all:'All streams'};
const nmLabel=m=>m?[m.level?NM_LV[m.level]+' '+(NM_ST[m.stream]||''):'',m.course||''].map(x=>String(x).trim()).filter(Boolean).join(' · '):'';
NT.notes_member={};
/* ---------- Notes: a student asks for his own login on the website (no login needed; the Admin approves) ---------- */
function notesReg(){lpStop();
 A.innerHTML=`<header><img src="logo.svg" alt="Dr Guide" style="height:42px;width:auto"><button class="s" onclick="toHome()">← Home</button></header><main class="sub"><div class="c"><h3>Free Notes account</h3><small style="display:block;margin-bottom:12px">For Plus One, Plus Two, B.Sc Nursing, GNM, Allied Health Science, BPT and BOT students. Admin checks your details first. After approval you can log in and read your notes.</small>
 <label for="rn">Full name</label><input id="rn" maxlength="80" autocomplete="name">
 <label for="rp">Mobile number (10 digits)</label><input id="rp" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel">
 <label for="rl">Place (town or district)</label><input id="rl" maxlength="80" autocomplete="address-level2">
 <label for="rc">I study</label><select id="rc" onchange="notesRegPick()"><option value="plus_one">Plus One</option><option value="plus_two">Plus Two</option><option value="BSc Nursing">B.Sc Nursing</option><option value="GNM">GNM</option><option value="Allied Health Science">Allied Health Science</option><option value="BPT">BPT</option><option value="BOT">BOT</option></select>
 <div id="rsg"><label for="rs">Stream</label><select id="rs"><option value="science">Science</option><option value="commerce">Commerce</option><option value="humanities">Humanities</option></select></div>
 <label for="ru">Username (4 to 30 small letters, numbers, dots or underscores)</label><input id="ru" maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username">
 <label for="rw">Password (at least 8 characters)</label><input id="rw" type="password" autocomplete="new-password" onkeydown="if(event.key=='Enter')notesRegSend()">
 <label class="ck"><input type="checkbox" onchange="$('#rw').type=this.checked?'text':'password'"><span>Show password</span></label>
 <div style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden" aria-hidden="true"><label for="rx">Website</label><input id="rx" tabindex="-1" autocomplete="off"></div>
 <p id="rm" class="err" role="alert"></p><button class="a" id="rb" type="button" onclick="notesRegSend()">Send request</button>
 <small style="display:block;margin-top:12px">Already approved? <a href="#notes" onclick="event.preventDefault();login()">Log in</a></small></div><small>Dr Guide, Malappuram</small></main>`;window.scrollTo(0,0)}
function notesRegPick(){const c=$('#rc').value;$('#rsg').style.display=(c=='plus_one'||c=='plus_two')?'':'none'}
async function notesRegSend(){const m=$('#rm'),b=$('#rb');m.textContent='';
 const v=id=>($('#'+id).value||'').trim(),o={name:v('rn'),phone:v('rp'),place:v('rl'),level:/^plus_/.test(v('rc'))?v('rc'):'',stream:/^plus_/.test(v('rc'))?v('rs'):'',course:/^plus_/.test(v('rc'))?'':v('rc'),username:v('ru').toLowerCase(),password:$('#rw').value,website:v('rx')};
 if(o.name.length<2)return void(m.textContent='Write your full name.');
 if(!/^[6-9]\d{9}$/.test(o.phone.replace(/\D/g,'').slice(-10)))return void(m.textContent='Enter your 10-digit mobile number.');
 if(o.place.length<2)return void(m.textContent='Write your place (town or district).');
 if(!/^[a-z0-9._]{4,30}$/.test(o.username))return void(m.textContent='The username must have 4 to 30 small letters, numbers, dots or underscores.');
 if(o.password.length<8)return void(m.textContent='The password must have at least 8 characters.');
 b.disabled=true;b.textContent='Sending…';
 try{let r,j=null;
  try{r=await fetch(String(CFG.url).replace(/\/+$/,'')+'/functions/v1/notes-register',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify(o)})}catch(e){throw new Error('Could not reach the server. Check your internet and try again.')}
  try{j=await r.json()}catch(e){}
  if(!(r.ok&&j&&j.ok)){if(r.status==404)throw new Error('Registration is not ready yet. Please try again later or contact Dr Guide.');throw new Error((j&&(j.error||j.msg||j.message))||'Something went wrong. Please try again.')}
  if(typeof lePing0=='function')lePing0();
  A.innerHTML=`<header><img src="logo.svg" alt="Dr Guide" style="height:42px;width:auto"><button class="s" onclick="toHome()">← Home</button></header><main class="sub"><div class="c"><h3>Request sent ✔</h3><p>Thank you, ${esc(o.name)}. Admin will verify your details and approve your account.</p><small>After approval, log in with your username <b>${esc(o.username)}</b> and your password at drguides.in/#notes. Please keep your password safe.</small></div><button class="a" type="button" onclick="login()">Go to login</button></main>`;window.scrollTo(0,0)}
 catch(e){m.textContent=e.message;b.disabled=false;b.textContent='Send request'}}

function nmRows(a){const g=new Map();a.forEach(n=>{const k=(n.subject||'').trim()||'Other';if(!g.has(k))g.set(k,[]);g.get(k).push(n)});
 return [...g.entries()].sort((x,y)=>x[0]=='Other'?1:y[0]=='Other'?-1:x[0].localeCompare(y[0])).map(([k,v])=>`<h3>${esc(k)}</h3>${v.map(n=>`<div class="c"><b>${esc(n.title)}</b>${okUrl(n.drive_url)?`<a href="${esc(n.drive_url)}" target="_blank" rel="noopener noreferrer">Open notes</a>`:''}</div>`).join('')}`).join('')||'<div class="c">No notes for your class yet. New notes are added often. Please check again soon.</div>'}
function nmFind(){const t=($('#nq').value||'').toLowerCase();$('#nl').innerHTML=nmRows((window.NOTES||[]).filter(n=>(n.title+' '+(n.subject||'')).toLowerCase().includes(t)))}
async function nmNotes(){const [r,m]=await Promise.all([qs(sb.from('study_notes').select('*').order('created_at',{ascending:false})),qs(sb.from('notes_members').select('*').eq('user_id',me.id))]);
 if(r===null||m===null){page(need(27),null,0);return}
 window.NOTES=r;const mm=m[0],lb=nmLabel(mm);
 page(`<h3>Your notes</h3><div class="c">${lb?`<b>${esc(lb)}</b><small>Notes for your class. Tap “Open notes” to read them in Google Drive.</small>`:'<small>Your class is not set yet. Please contact Dr Guide.</small>'}</div><input id="nq" placeholder="Search notes" oninput="nmFind()" autocomplete="off"><div id="nl">${nmRows(r)}</div>`,null,0)}

/* ---------- Documents ---------- */
const DOCS=[['sslc','SSLC'],['plus_two','Plus Two'],['tc','TC'],['conduct','Conduct certificate'],['migration','Migration certificate']];
NT.student.docs=async()=>{const rows=await qs(sb.from('student_documents').select('*'));if(rows===null){page(need(13),ST,TAB);return}
 const m={};rows.forEach(r=>m[r.doc_type]=r);
 const cell=(d,t,r)=>{const s=(r&&r['to_'+t])||'none',why=r&&r['to_'+t+'_reason'],on=s=='pending'||s=='verified';
  return `<td><label style="display:flex;gap:6px;align-items:center;font-size:13px;color:#251B35"><input type="checkbox" style="width:auto;margin:0" data-d="${d}" data-t="${t}" data-o="${on?1:0}" ${on?'checked':''} ${s=='verified'?'disabled':''}>${s=='none'?'Tick if submitted':s=='pending'?'Waiting for verification':s=='verified'?'Verified ✔':'Rejected, tick again'}</label>${s=='rejected'&&why?`<small class="err">${esc(why)}</small>`:''}</td>`};
 page(`<h3>My documents</h3><div class="c"><small>Tick what you have submitted and press Save. Dr Guide will check and verify it. Verified items are locked.</small></div><div class="c w"><table><tr><th>Document<th>Submitted to college<th>Submitted to Dr Guide</tr>${DOCS.map(([d,l])=>`<tr><td><b>${l}</b>${cell(d,'college',m[d])}${cell(d,'academiczz',m[d])}`).join('')}</table></div><button class="a" onclick="docsSave()">Save</button><p id="wm" class="err"></p>`,ST,TAB)};
async function docsSave(){const ch=[...document.querySelectorAll('input[data-d]')].filter(e=>!e.disabled&&(e.checked?1:0)!=+e.dataset.o).map(e=>({doc:e.dataset.d,to:e.dataset.t,on:e.checked}));
 if(!ch.length){toast('Nothing changed');return}
 await run2(async()=>{const r=await sb.rpc('docs_student_save',{p_changes:ch});if(r.error)throw r.error;toast('Saved ✔ Waiting for verification');go('docs')})}
/* read-only (or Admin-editable) grid shown on a student's page for agent / dealer / Admin / CEO */
function docsGrid(sid,rows,admin){const m={};(rows||[]).forEach(r=>m[r.doc_type]=r);
 const lab={none:'not submitted',pending:'pending',verified:'verified',rejected:'rejected'};
 const cell=(d,t)=>{const r=m[d]||{},s=r['to_'+t]||'none',why=r['to_'+t+'_reason'];
  const a=(st,l)=>`<a href="#" onclick="docSet('${sid}','${d}','${t}','${st}');return false">${l}</a>`;
  return `<td><span class="chip ${s}">${lab[s]}</span>${s=='rejected'&&why?`<small>${esc(why)}</small>`:''}${admin?`<small>${s=='verified'?a('none','Reset'):(s=='pending'?a('verified','Verify')+' · '+a('rejected','Reject'):(s=='rejected'?a('verified','Verify'):a('verified','Tick as verified')))}</small>`:''}</td>`};
 return `<div class="c w"><h3>Documents</h3><table><tr><th>Document<th>To college<th>To Dr Guide</tr>${DOCS.map(([d,l])=>`<tr><td>${l}${cell(d,'college')}${cell(d,'academiczz')}`).join('')}</table></div>`}
async function docsLoad(sid){const el=$('#acd');if(!el)return;const rows=await qs(sb.from('student_documents').select('*').eq('student_id',sid));if(rows===null||!$('#acd'))return;el.innerHTML=docsGrid(sid,rows,me.role=='admin')}
async function docSet(sid,d,t,s){let why=null;if(s=='rejected'){why=prompt('Reason for rejecting? (the student will see this)');if(!why||!why.trim())return}
 const r=await sb.rpc('docs_admin_set',{p_student:sid,p_doc:d,p_to:t,p_status:s,p_reason:why});if(r.error)return alert(r.error.message);docsLoad(sid)}

/* ---------- agent bank card for Admin / CEO (inside the student's page) ---------- */
async function bankCard(did,el){const t=$('#'+el);if(!t)return;const r=await qs(sb.from('agent_bank').select('*').eq('dealer_id',did));if(r===null)return;const b=r[0];
 const all=b?['Account holder: '+b.holder_name,'Bank: '+b.bank_name,'Account number: '+b.account_number,'IFSC: '+b.ifsc].join('\n'):'';
 t.innerHTML=`<div class="c"><h3>Agent bank details</h3>${b?crow('Account holder',b.holder_name,1)+crow('Bank',b.bank_name,1)+crow('Account number',b.account_number,1)+crow('IFSC',b.ifsc,1)+`<button class="s" data-c="${esc(all)}" onclick="cp(this.dataset.c)">Copy all</button>`:'<small>The agent has not added bank details yet.</small>'}</div>`}
function acctExtras(x){if(!x)return;if(x.student_id)docsLoad(x.student_id);if(isStaff()&&x.agent_id)bankCard(x.agent_id,'acb')}

/* ---------- Help desk (student / agent / dealer) ---------- */
const TCAT={student:['Fees / payment','Admission / documents','College / hostel','Agent / dealer issue','App problem','Other'],agent:['Commission / payment','Student admission','Documents','Bank details','App problem','Other'],dealer:['Collections / payment','Student admission','Documents','App problem','Other']};
const STEP=['Received','Assigned','In progress','Resolved'];
let TKB="go('help')";
/* Help tab is not part of Dr Guide */;
async function helpPage(){TKB="go('help')";const ts=await qs(sb.from('tickets').select('id,ticket_no,kind,category,subject,status,priority,created_at,updated_at,counselor_name').order('created_at',{ascending:false}));
 if(ts===null){page(need(13),myTabs(),TAB);return}
 page(`<h3>Help</h3><div class="c"><small>Need help? Raise a ticket and track it here. You will see every reply.</small><div class="g"><button class="a" onclick="tkNew('ticket')">Raise a ticket</button>${me.role=='student'?'<button class="s" onclick="tkNew(\'private\')">Private message</button>':''}</div></div>
 <h3>My tickets (${ts.length})</h3>${ts.map(t=>`<div class="c row ${t.kind=='private'?'urg':''}" onclick="tkOpen('${t.id}')"><b>#${t.ticket_no} · ${t.kind=='private'?'Private message':esc(t.subject)}</b> ${chip(t.status)}<small>${t.kind=='private'?'Private message':esc(t.category)} · ${dtm(t.created_at)}${t.counselor_name?' · Counselor: '+esc(t.counselor_name):''}</small></div>`).join('')||'<div class="c">No tickets yet.</div>'}`,myTabs(),TAB)}
function steps(t){const i={received:0,assigned:1,in_progress:2,resolved:3,closed:3}[t.status]||0;return `<div class="steps">${STEP.map((s,k)=>`<div class="${(k<i||i==3)?'on':k==i?'now':''}">${k==3&&t.status=='closed'?'Closed':s}</div>`).join('')}</div>`}
function bubble(m,staff){const mine=m.author_profile==me.id,adm=m.author_role=='admin';
 const who=staff?esc((m.author_name||'')+' ('+(m.author_role||'')+')'):mine?'You':adm?'Dr Guide':esc(m.author_name||m.author_role);
 return `<div class="msg ${mine?'me':''} ${m.internal?'in':''}"><small>${m.internal?'INTERNAL NOTE · ':''}${who} · ${dtm(m.created_at)}</small>${nl(m.body)}</div>`}
async function emgBox(){const r=await qs(sb.from('company_info').select('emergency_phone').eq('id',1));const e=r&&r[0]&&r[0].emergency_phone;
 return `<div class="c emg"><b>Immediate danger?</b><br>Call <a href="tel:112">112</a> · Women Helpline <a href="tel:181">181</a>${e?` · Dr Guide emergency <a href="tel:${esc(e)}">${esc(e)}</a>`:''}</div>`}
async function tkOpen(id,fresh){await run(async()=>{const [t]=await q(sb.from('tickets').select('*').eq('id',id));const ms=await q(sb.from('ticket_messages').select('*').eq('ticket_id',id).order('created_at'));
  const first={author_profile:t.profile_id,author_role:t.author_role,author_name:t.author_name,body:t.message,created_at:t.created_at,internal:false};
  page(`${fresh?`<div class="c verified"><b>Received ✔</b> Your ${t.kind=='private'?'private message':'ticket'} number is <b>#${t.ticket_no}</b>.</div>`:''}<h3>${t.kind=='private'?'Private message':esc(t.subject)} <small style="display:inline">#${t.ticket_no}</small></h3><div class="c">${chip(t.status)} <small>${t.kind=='private'?'Private message':esc(t.category)} · ${dtm(t.created_at)}</small>${t.counselor_name?`<small>Counselor: <b>${esc(t.counselor_name)}</b></small>`:''}${steps(t)}</div>
  ${t.kind=='private'?await emgBox():''}<div class="c">${[first].concat(ms).map(m=>bubble(m,false)).join('')}</div>
  ${t.status=='closed'?'<div class="c">This ticket is closed. Please raise a new ticket if you need more help.</div>':`<div class="c"><textarea id="tr" placeholder="Write a reply"></textarea><p id="wm" class="err"></p><button class="a" onclick="tkReply('${id}')">Send reply</button></div>`}`,null,0,TKB)})}
async function tkReply(id){const b=$('#tr').value.trim();if(!b){$('#wm').textContent='Write your reply first';return}
 await run2(async()=>{await q(sb.from('ticket_messages').insert({ticket_id:id,body:b}));tkOpen(id)})}
async function tkNew(kind){const pv=kind=='private',cats=TCAT[me.role]||TCAT.student;
 page(pv?`<h3>Private message</h3><div class="c warn"><b>We will not ask for your name.</b> Only the Admin and the CEO can read this message. Counselors, agents, dealers and colleges will never see who you are, and we will not tell anyone without your permission.<small>So that we can help you, the Admin can see that this message was sent from your account.</small></div>${await emgBox()}<div class="c"><label>Talk to</label><select id="tk_p"><option value="female">Female counselor</option><option value="experienced">Experienced counselor</option><option value="any">Anyone</option></select><label>Your message</label><textarea id="tk_m" placeholder="Tell us what happened. Take your time."></textarea><p id="wm" class="err"></p><button class="a" onclick="tkSend('private')">Send privately</button></div>`
 :`<h3>Raise a ticket</h3><div class="c"><label>Category</label><select id="tk_c">${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select><label>Subject</label><input id="tk_s" maxlength="150" placeholder="Short title"><label>Message</label><textarea id="tk_m" placeholder="Describe the problem"></textarea><p id="wm" class="err"></p><button class="a" onclick="tkSend('ticket')">Submit ticket</button></div>`,null,0,"go('help')")}
async function tkSend(kind){const pv=kind=='private',m=$('#tk_m').value.trim(),s=pv?'Private message':($('#tk_s').value.trim()),c=pv?'Private message':$('#tk_c').value,p=pv?$('#tk_p').value:'any';
 if(!m||!s){$('#wm').textContent=pv?'Write your message':'Fill subject and message';return}
 await run2(async()=>{const [t]=await q(sb.from('tickets').insert({kind,category:c,subject:s,message:m,prefer:p}).select('id'));TKB="go('help')";tkOpen(t.id,1)})}

/* ---------- Campus: Refer a Student (2026) + Campus Partner Program (2027) ---------- */
const CP={seg:'',sub:'add',st:null,rows:[],ci:{}};
const LSL={new:'New',contacted:'Contacted',meeting_done:'Meeting done',interested:'Interested',joined_team:'Joined the team',admission_taken:'Admission taken',not_interested:'Not interested'};
const PSL={new:'Invited',contacted:'Contacted',meeting_done:'Meeting done',interested:'Interested',joined_team:'Joined the team',admission_taken:'Admission taken',not_interested:'Not interested'};
const lsChip=(s,p)=>`<span class="chip ${esc(s)}">${esc((p?PSL:LSL)[s]||String(s||'').replace(/_/g,' '))}</span>`;
/* Campus is not part of Dr Guide */;
async function campPage(){let tm=await rp('campus_team_v2');if(!Array.isArray(tm))tm=await rp('campus_my_team');
 const [st,ci]=await Promise.all([rp('campus_status'),qs(sb.from('company_info').select('whatsapp,phone').eq('id',1))]);
 if(!st||!st.student){page(need(14),ST,TAB);return}
 CP.st=st;CP.rows=Array.isArray(tm)?tm:[];CP.ci=(ci&&ci[0])||{};if(!CP.seg)CP.seg=st.partner?'partner':'refer';campDraw()}
function campDraw(){const st=CP.st,seg=CP.seg;
 page(`<h3>Campus</h3><div class="c"><b>Connect. Grow. Earn.</b><small>${seg=='refer'?'Know a student who needs career guidance or admission help? Add the details and Dr Guide will contact them.':'Invite your friends to join the Dr Guide campus team. Work with us, build your own team and grow together.'}</small></div><div class="seg"><button class="${seg=='refer'?'a':'s'}" onclick="CP.seg='refer';campDraw()">Refer a Student · 2026</button><button class="${seg=='partner'?'a':'s'}" onclick="CP.seg='partner';campDraw()">Campus Partner · 2027</button></div>${seg=='refer'?campRefer():campPartner()}`,ST,TAB)}
function leadForm(mode){const tm=CP.rows.filter(r=>r.in_tree),pt=mode=='partner';
 return `<div class="c"><b>${pt?'Invite a friend to join our team':'Refer a student'}</b>${pt?'<small>Add your friend\'s details. The Dr Guide team will contact your friend. If your friend is happy to work with us, we will meet your friend together with you.</small>':''}<label>Name *</label><input id="cf_n" maxlength="100"><label>Phone number *</label><input id="cf_p" type="tel" inputmode="numeric" placeholder="10-digit mobile number">
 ${pt?`<label>College / institution</label><input id="cf_g" maxlength="100" placeholder="e.g. Govt. Medical College"><label>Course & year</label><input id="cf_q" maxlength="80" placeholder="e.g. BSc Nursing, 2nd year"><label>District / place</label><input id="cf_d"><label>Notes</label><input id="cf_o" placeholder="Anything we should know before we call?">
 <label>Invited through</label><select id="cf_t"><option value="">Me (direct)</option>${tm.map(r=>`<option value="${r.id}">${esc(r.name)} (level ${r.depth})</option>`).join('')}</select>`
 :`<label>District / place</label><input id="cf_d"><label>Qualification</label><input id="cf_q" placeholder="e.g. Plus Two (Science)"><label>Interested course</label><input id="cf_c" placeholder="e.g. BSc Nursing"><label>Preferred study location</label><input id="cf_l" placeholder="e.g. Bangalore / Kerala / Abroad"><label>Notes</label><input id="cf_o">`}
 <label class="ck"><input type="checkbox" id="cf_k"><span>${pt?'My friend knows about this and has agreed that Dr Guide may contact them about joining our team.':'My friend has agreed that Dr Guide may contact them about studies.'}</span></label><p id="wm" class="err"></p><button class="a" onclick="leadSend('${mode}')">${pt?'Send invitation':'Submit referral'}</button></div>`}
async function leadSend(mode){const v=i=>($('#cf_'+i)||{value:''}).value.trim(),k=$('#cf_k').checked,p=v('p'),m=$('#wm'),pt=mode=='partner';
 if(v('n').length<2){m.textContent='Enter the name';return}if(p.replace(/\D/g,'').length<10){m.textContent='Enter a valid 10-digit mobile number';return}if(!k){m.textContent='Please tick the box: your friend has agreed to be contacted';return}
 await run2(async()=>{let r;
  if(pt){r=await sb.rpc('campus_invite_friend',{p_name:v('n'),p_phone:p,p_district:v('d'),p_college:v('g'),p_course_year:v('q'),p_notes:v('o'),p_consent:true,p_through:v('t')||null});
   if(r.error&&/Could not find the function|schema cache/i.test(r.error.message||''))r=await sb.rpc('campus_add_lead',{p_name:v('n'),p_phone:p,p_district:v('d'),p_qualification:v('q'),p_course:null,p_location:null,p_notes:[v('g')?'College: '+v('g'):'',v('o')].filter(Boolean).join(' · ')||null,p_consent:true,p_through:v('t')||null,p_mode:'partner'})}
  else r=await sb.rpc('campus_add_lead',{p_name:v('n'),p_phone:p,p_district:v('d'),p_qualification:v('q'),p_course:v('c'),p_location:v('l'),p_notes:v('o'),p_consent:true,p_through:null,p_mode:'form'});
  if(r.error)throw r.error;
  toast(pt?'Invitation sent ✔':'Added ✔');let tm=await rp('campus_team_v2');if(!Array.isArray(tm))tm=await rp('campus_my_team');CP.rows=Array.isArray(tm)?tm:CP.rows;campDraw()})}
const leadRows=(a,full,p)=>a.map(r=>`<div class="c"><b>${esc(r.name)}</b> ${lsChip(r.status,p)}<small>${full?esc((p?[r.phone,r.district,r.college,r.qualification]:[r.phone,r.district,r.interested_course]).filter(Boolean).join(' · '))+' · ':''}${p?'Invited':'Added'} ${dt(r.created_at)}${r.depth>1?' · Level '+r.depth:''}</small>${full&&r.notes?`<small>${esc(r.notes)}</small>`:''}</div>`).join('');
function campRefer(){const own=CP.rows.filter(r=>!r.in_tree);
 if(!CP.st.can_refer)return '<div class="c warn">Referral is not open for your account. Please contact Dr Guide.</div>';
 return `<div class="c"><small>Know a student who needs career guidance or admission help? Add their details. Dr Guide will contact them.</small></div>${leadForm('form')}<h3>My referrals (${own.length})</h3>${leadRows(own,true,false)||'<div class="c">No referrals yet.</div>'}`}
function inviteText(){const p=CP.st.partner,n=String(CP.ci.whatsapp||CP.ci.phone||'8281752595').replace(/\D/g,'').slice(-10);
 return `Hi! I am a Campus Partner at Dr Guide and I am inviting you to join our campus team. Work with Dr Guide, build your own team and grow with us. To know more, message Dr Guide on WhatsApp: https://wa.me/91${n} and mention my invite code ${p.invite_code}.`}
function campPartner(){const st=CP.st,p=st.partner;
 if(!p)return `<div class="c"><b>Campus Partner Program · 2027</b><small>Join our campus team. Work with Dr Guide on your campus, invite friends who would like to work with us and grow your own team. Your friends can invite their friends too, and everyone stays connected in your team. Earning and incentive details will be announced by Dr Guide.</small>${st.eligible&&st.can_refer?'<button class="a" style="margin-top:12px" onclick="campJoin()">Join Campus Partner Program</button>':`<div class="c warn">${st.can_refer?'Available after your admission through Dr Guide is confirmed.':'Campus Partner is not open for your account. Please contact Dr Guide.'}</div>`}</div>`;
 const tr=CP.rows.filter(r=>r.in_tree),dr=tr.filter(r=>r.depth==1),jt=tr.filter(r=>r.status=='joined_team'),ad=tr.filter(r=>r.status=='admission_taken'),sub=CP.sub;
 const sg=[['add','Invite a friend'],['direct','My direct invites'],['team','My campus team'],['members','Team members'],['joined','Who joined through me'],['tree','Tree']];
 let b='';
 if(sub=='add')b=p.status=='active'?leadForm('partner'):'<div class="c warn">Your Campus Partner access is paused. Please contact Dr Guide.</div>';
 else if(sub=='direct')b=`<h3>My direct invites (${dr.length})</h3>${leadRows(dr,true,true)||'<div class="c">No invitations yet. Invite your first friend.</div>'}`;
 else if(sub=='team'){const lv={};tr.forEach(r=>lv[r.depth]=(lv[r.depth]||0)+1);b=`<h3>My campus team</h3><div class="g">${card('Team members',tr.length)}${card('Joined the team',jt.length)}${card('Admissions through my team',ad.length)}</div><div class="c">${Object.keys(lv).sort((a,b)=>a-b).map(k=>`<div class="rowc"><div><b>Level ${k}</b><small>${k==1?'Your direct friends':'Friends of level '+(k-1)}</small></div><b>${lv[k]}</b></div>`).join('')||'<small>Your team is empty. Invite your first friend.</small>'}</div>`}
 else if(sub=='members'){const nm={};tr.forEach(r=>nm[r.id]=r.name);b=`<h3>Team members (${tr.length})</h3>${tr.map(r=>`<div class="c"><b>${esc(r.name)}</b> ${lsChip(r.status,true)}<small>Level ${r.depth} · Invited ${dt(r.created_at)}${r.parent_id?' · Through '+esc(nm[r.parent_id]||''):''}</small></div>`).join('')||'<div class="c">No members yet.</div>'}`}
 else if(sub=='joined')b=`<h3>Joined the team (${jt.length})</h3>${jt.map(r=>`<div class="c"><b>${esc(r.name)}</b> ${lsChip(r.status,true)}<small>Level ${r.depth} · Joined ${dt(r.status_at)}</small></div>`).join('')||'<div class="c">Nobody has joined yet. Keep inviting.</div>'}<h3>Took admission through my team (${ad.length})</h3>${ad.map(r=>`<div class="c"><b>${esc(r.name)}</b> ${lsChip(r.status,true)}<small>Level ${r.depth} · ${dt(r.status_at)}</small></div>`).join('')||'<div class="c">No admissions yet.</div>'}`;
 else{const kids={};tr.forEach(r=>(kids[r.parent_id||'root']=kids[r.parent_id||'root']||[]).push(r));const nd=r=>`<li><b>${esc(r.name)}</b> ${lsChip(r.status,true)}<small>Level ${r.depth}</small>${kids[r.id]?`<ul>${kids[r.id].map(nd).join('')}</ul>`:''}</li>`;
  b=`<h3>My tree</h3><div class="c tree"><b>${esc(me.full_name)} (You)</b><ul>${(kids.root||[]).map(nd).join('')}</ul></div>`}
 return `<div class="c"><b>Partner ID: ${esc(p.partner_code)}</b> ${chip(p.status)}<small>Invite code <b>${esc(p.invite_code)}</b> · Joined ${dt(p.joined_at)}</small><div class="g"><a class="a" style="text-align:center;padding:9px;border-radius:8px;background:var(--y);color:var(--n);text-decoration:none" href="https://wa.me/?text=${encodeURIComponent(inviteText())}" target="_blank" rel="noopener noreferrer">Invite friends</a><button class="s" onclick="cp(inviteText())">Copy invite message</button></div></div>
 <div class="seg">${sg.map(s=>`<button class="${sub==s[0]?'a':'s'}" onclick="CP.sub='${s[0]}';campDraw()">${s[1]}</button>`).join('')}</div>${b}`}
async function campJoin(){await run2(async()=>{const r=await sb.rpc('campus_join');if(r.error)throw r.error;CP.seg='partner';go('camp')})}
