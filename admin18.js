/* Update 18 (part 2): CRM for Admin and CEO - the Leads tab
   Dashboard | All leads (sheet, search, filters, give to a telecaller, Excel/CSV export) | Upload (Excel .xlsx, CSV or pasted numbers) | Telecallers
   The lead page itself is in admin17.js. Needs SQL file 24. Nothing here uses an outside library: the Excel reader is written here. */
const LSEGS=[['dash','Dashboard'],['list','All leads'],['up','Upload'],['team','Telecallers'],['perf','Performance']];
const lSegBar=()=>`<div class="seg">${LSEGS.map(([k,t])=>`<button class="${LD.seg==k?'a':'s'}" onclick="LD.seg='${k}';go('leads')">${t}</button>`).join('')}</div>`;
const lPct=(a,b)=>b?(Math.round(a*1000/b)/10)+'%':'0%';
const lCsvCell=v=>{let s=v==null?'':String(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function lDownload(name,text,type){const b=new Blob(['﻿'+text],{type:type||'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

async function ldPage(){await ldGuard(async()=>{
 if(LD.seg=='list')return ldList();
 if(LD.seg=='up')return ldUpload();
 if(LD.seg=='team')return ldTeam();
 if(LD.seg=='perf'&&typeof pfPage=='function')return pfPage();
 return ldDash()})()}

/* ================= DASHBOARD ================= */
async function ldDash(){const [j,staff,sp]=await Promise.all([q(sb.rpc('lead_dashboard')),ldStaff(),typeof leSummary=='function'?leSummary():null]);
 const bs=j.by_status||{},max=Math.max(1,...j.by_source.map(s=>s.total));
 const tele=staff.filter(s=>s.role=='telecaller'&&ldVis(s));
 page(`${lSegBar()}<h3>Dashboard</h3>${typeof leSpeedCard=='function'?leSpeedCard(sp):''}${typeof leCard=='function'?leCard():''}
 <div class="g">${card('Total leads',j.total)}${card('New leads (not called yet)',j.new)}${card('New today',j.new_today)}${card('Hot leads',j.hot)}${card('Interested',j.interested)}${card('Campus visit planned',j.visit_planned)}${card('Campus visit done',j.visit_done)}${card('Admitted (converted)',j.admitted)}${card('Conversion',lPct(j.admitted,j.total))}${card('Not given to anyone',j.unassigned)}${card('Call again today',j.due_today)}${card('Late (missed dates)',j.overdue)}${card('No call in 7 days',j.untouched)}${card('Calls today',j.calls_today)}${card('Calls in 7 days',j.calls_7d)}</div>
 <div class="c"><b>Leads by status</b><br>${Object.keys(LST).map(s=>`${lChip(s)} <b>${bs[s]||0}</b>&nbsp;&nbsp;`).join('')}</div>
 <h3>Where leads come from</h3><div class="c w"><table><tr><th>Source<th>Leads<th><th>Admitted<th>Conversion</tr>${j.by_source.map(s=>`<tr><td>${esc(s.source)}<td>${s.total}<td><div class="bar"><i style="width:${Math.round(s.total*100/max)}%"></i></div><td>${s.admitted}<td>${lPct(s.admitted,s.total)}`).join('')||'<tr><td colspan="5">No leads yet'}</table></div>
 ${j.by_list.length?`<h3>Uploaded lists</h3><div class="c w"><table><tr><th>List<th>Leads<th>Interested or more<th>Admitted</tr>${j.by_list.map(s=>`<tr><td>${esc(s.name)}<td>${s.total}<td>${s.interested}<td>${s.admitted}`).join('')}</table></div>`:''}
 <h3>Telecallers</h3>${tele.length?`<div class="c w"><table><tr><th>Name<th>Open leads<th>Call today<th>Late<th>Calls today<th>Calls 7 days<th>Admitted</tr>${tele.map(s=>`<tr><td>${esc(s.full_name)}${s.status!='active'?' <small>(disabled)</small>':''}<td>${s.open}<td>${s.due}<td>${s.overdue}<td>${s.calls_today}<td>${s.calls_7d}<td>${s.admitted}`).join('')}</table></div>`:'<div class="c"><small>No telecaller yet. Add one in Users, then Add user, then choose Telecaller / Admission Counsellor.</small></div>'}`,tabsFor(),TAB)}

/* ================= ALL LEADS ================= */
function ldQuery(cols,count){let r=sb.from('leads').select(cols,count?{count:'exact'}:undefined);const f=LD.f;
 if(f.st)r=r.eq('status',f.st);if(f.pr)r=r.eq('priority',f.pr);if(f.src)r=r.eq('source',f.src);if(f.tag&&LTAG)r=r.contains('tags',[f.tag]);
 if(f.asg=='none')r=r.is('assigned_to',null);else if(f.asg)r=r.eq('assigned_to',f.asg);
 if(f.batch)r=r.eq('batch_id',f.batch);
 if(f.fu=='today')r=r.eq('next_follow_up',lToday()).in('status',LOPEN);
 else if(f.fu=='late')r=r.lt('next_follow_up',lToday()).in('status',LOPEN);
 else if(f.fu=='none')r=r.is('next_follow_up',null).in('status',LOPEN);
 const t=(f.q||'').replace(/[,()%*\\"']/g,' ').trim();
 if(t){const d=lDig(t),parts=[];if(/[^\d\s+\-]/.test(t)||d.length<3)parts.push('full_name.ilike.%'+t+'%');if(d.length>=3)parts.push('phone_key.ilike.%'+d+'%');r=r.or(parts.join(','))}
 const so=f.sort||'new';
 if(so=='old')r=r.order('lead_no',{ascending:true});else if(so=='name')r=r.order('full_name',{ascending:true,nullsFirst:false}).order('lead_no',{ascending:false});
 else if(so=='follow')r=r.order('next_follow_up',{ascending:true,nullsFirst:false}).order('lead_no',{ascending:false});else if(so=='status')r=r.order('status',{ascending:true}).order('lead_no',{ascending:false});else r=r.order('lead_no',{ascending:false});
 return r}
const ldOpt=(list,cur,all)=>`<option value="">${all}</option>`+list.map(([v,t])=>`<option value="${esc(v)}"${cur==v?' selected':''}>${esc(t)}</option>`).join('');
async function ldList(){await ldTagProbe();const [staff,bt]=await Promise.all([ldStaff(),q(sb.from('lead_batches').select('id,name,source').order('created_at',{ascending:false}))]);LD.batches=bt;const f=LD.f;
 const srcs=[...new Set(LSRC.concat(f.src?[f.src]:[]))];
 page(`${lSegBar()}<div class="ldh"><h3 style="flex:1">All leads</h3><button class="a" onclick="LD.fromList=1;tcAdd()">＋ Add lead</button><button class="s" id="ex_b" onclick="ldExport()">Download Excel (CSV)</button></div>
 <input id="lq" placeholder="Search name or number" value="${esc(f.q)}" oninput="LD.f.q=this.value;LD.pg=0;clearTimeout(LD.tm);LD.tm=setTimeout(ldFetch,350)" autocomplete="off">
 <div class="g"><select onchange="LD.f.st=this.value;LD.pg=0;ldFetch()">${ldOpt(Object.keys(LST).map(s=>[s,LST[s]]),f.st,'All statuses')}</select>
 <select onchange="LD.f.pr=this.value;LD.pg=0;ldFetch()">${ldOpt(Object.keys(LPR).map(s=>[s,LPR[s]]),f.pr,'Hot, warm and cold')}</select>
 <select onchange="LD.f.src=this.value;LD.pg=0;ldFetch()">${ldOpt(srcs.map(s=>[s,s]),f.src,'All sources')}</select>
 ${LTAG?`<select onchange="LD.f.tag=this.value;LD.pg=0;ldFetch()">${ldOpt([['Nursing-Prospects','Nursing prospects'],['Outside-Kerala','Outside Kerala'],['Bot','Bot (check)'],['Verified-real','Verified real']],f.tag,'All tags')}</select>`:''}
 <select onchange="LD.f.asg=this.value;LD.pg=0;ldFetch()">${ldOpt([['none','Not given to anyone']].concat(staff.map(s=>[s.id,s.full_name+(s.status!='active'?' (disabled)':'')+(ldVis(s)?'':' (hidden)')])),f.asg,'All telecallers')}</select>
 <select onchange="LD.f.batch=this.value;LD.pg=0;ldFetch()">${ldOpt(bt.map(b=>[b.id,b.name]),f.batch,'All lists')}</select>
 <select onchange="LD.f.fu=this.value;LD.pg=0;ldFetch()">${ldOpt([['today','Call again today'],['late','Late (missed dates)'],['none','No date set']],f.fu,'Any call date')}</select>
 <select aria-label="Sort leads" onchange="LD.f.sort=this.value;LD.pg=0;ldFetch()">${[['new','Newest first'],['old','Oldest first'],['name','Name A to Z'],['follow','Call-again date'],['status','Status']].map(([v,t])=>`<option value="${v}"${(f.sort||'new')==v?' selected':''}>${t}</option>`).join('')}</select></div>
 <div id="lbulk"></div><div id="ll"><div class="c">Loading…</div></div>`,tabsFor(),TAB);
 ldBulk();await ldFetch()}
async function ldFetch(){const box=$('#ll');if(!box)return;const my=LD.fq=(LD.fq||0)+1;
 try{const r=await ldQuery(LCOLS,true).range(LD.pg*50,LD.pg*50+49);if(my!=LD.fq)return;if(r.error)throw r.error;
  LD.rows=r.data||[];LD.tot=r.count==null?LD.rows.length:r.count;const from=LD.tot?LD.pg*50+1:0,to=LD.pg*50+LD.rows.length,nm=id=>(LD.staff.find(s=>s.id==id)||{}).full_name||'';
  const all=LD.rows.length&&LD.rows.every(x=>LD.sel.has(x.id));
  box.innerHTML=`<div class="ldh"><small style="flex:1">${from}–${to} of ${LD.tot} lead${LD.tot==1?'':'s'}</small>${LD.tot>LD.rows.length&&LD.tot<=20000?`<button class="s" id="sa_b" onclick="ldSelAll()">Select all ${LD.tot}</button>`:''}</div>
  <div class="c w"><table class="ldt"><tr><th><input type="checkbox" style="width:auto;margin:0" ${all?'checked':''} onclick="ldSelPage(this.checked)"><th>ID<th>Added<th>Name<th>Phone<th>Course<th>City<th>Source<th>Status<th>Interest<th>Telecaller<th>Call again<th>Calls<th>Action</tr>
  ${LD.rows.map(l=>`<tr class="row${typeof leCls=='function'?leCls(l.id):''}" data-lid="${esc(l.id)}" onclick="${typeof lpOpen=='function'?'lpOpen':'ldOpen'}('${l.id}')"><td onclick="event.stopPropagation()"><input type="checkbox" style="width:auto;margin:0" ${LD.sel.has(l.id)?'checked':''} onclick="ldSelTog('${l.id}',this.checked)"><td>${lCode(l.lead_no)}<td>${esc(lDay(String(l.created_at).slice(0,10)))}<td>${esc(l.full_name||'-')}<span class="le-tg">${typeof leTag=='function'?leTag(l.id):''}</span><td>${esc(lShow(l.phone))}<td>${esc(l.course_interest||'')}<td>${esc(l.city||'')}<td>${esc(l.source)}<td>${lChip(l.status)}<td>${lPriChip(l.priority)}<td>${esc(nm(l.assigned_to))}<td class="${l.next_follow_up&&l.next_follow_up<lToday()&&LOPEN.includes(l.status)?'od':''}">${esc(l.next_follow_up&&LOPEN.includes(l.status)?lDay(l.next_follow_up):'')}<td>${l.call_count}<td onclick="event.stopPropagation()"><button class="s" onclick="ldOpen('${l.id}')">Open</button>`).join('')||'<tr><td colspan="14">No leads found.'}</table></div>
  <div class="g"><button class="s" ${LD.pg?'':'disabled'} onclick="LD.pg--;ldFetch()">← Previous</button><button class="s" ${to>=LD.tot?'disabled':''} onclick="LD.pg++;ldFetch()">Next →</button></div>`}
 catch(e){if(box)box.innerHTML=`<div class="c err">${esc(e.message||e)}</div>`}}
function ldSelTog(id,on){on?LD.sel.add(id):LD.sel.delete(id);ldBulk()}
function ldSelPage(on){LD.rows.forEach(l=>on?LD.sel.add(l.id):LD.sel.delete(l.id));ldFetch();ldBulk()}
function ldBulk(){const b=$('#lbulk');if(!b)return;const act=ldAct(),n=LD.sel.size;
 const opts=act.map(s=>`<option value="${s.id}">${esc(s.full_name)}${s.role!='telecaller'?' ('+(s.role=='ceo'?'CEO':'Admin')+')':''}</option>`).join('');
 b.innerHTML=`<div class="c"><b>Give leads to a telecaller</b>
  <div class="ldh"><select id="bt" style="flex:1;min-width:150px"><option value="">Choose telecaller…</option>${opts}</select></div>
  ${n?`<div class="ldh"><span><b>${n}</b> selected</span><button class="a" onclick="ldGive()">Give selected</button><button class="s" onclick="LD.sel.clear();LD.del=false;ldBulk();ldFetch()">Clear</button></div>`:'<small>Tick leads in the list, or give the first leads that nobody has yet:</small>'}
  <div class="ldh"><span>Give first</span><input id="bn" type="number" min="1" max="5000" value="50" style="width:90px;margin:0"><span>not-given leads${LD.f.batch?' of the chosen list':''}</span><button class="s" onclick="ldGiveN()">Give</button></div><p id="bm" class="err"></p></div>${ldDelBox(n)}`}
/* Admin / CEO only: delete trial and fake leads. Asks you to type DELETE first. Needs SQL 48. */
function ldDelBox(n){if(!isStaff()||!n){LD.del=false;return ''}
 if(!LD.del)return `<div class="c"><b>Clean up</b><small>Delete the ticked leads (trial or fake ones). This cannot be undone.</small><div class="ldh"><button class="s" style="background:#fdecec;color:#b00020" onclick="LD.del=true;ldBulk()">Delete selected…</button></div></div>`;
 const eg=LD.rows.filter(l=>LD.sel.has(l.id)).slice(0,5).map(l=>esc((l.full_name||'No name')+' '+lShow(l.phone))).join(', ');
 return `<div class="c warn"><b>Delete ${n} lead${n==1?'':'s'} for ever?</b><small>${eg?'For example: '+eg+(n>5?' …':'')+'.<br>':''}Their call history and timeline are deleted too. This cannot be undone.<br>Type <b>DELETE</b> below to confirm.</small>
  <input id="dl_t" placeholder="Type DELETE" autocomplete="off" autocapitalize="characters" oninput="ldDelChk()" style="margin:6px 0"><p id="dl_m" class="err" role="alert"></p>
  <div class="ldh"><button class="s" id="dl_b" disabled style="background:#c00;color:#fff" onclick="ldDelGo()">Delete ${n} lead${n==1?'':'s'}</button><button class="s" onclick="LD.del=false;ldBulk()">Cancel</button></div></div>`}
const ldDelChk=()=>{const t=$('#dl_t'),b=$('#dl_b');if(t&&b)b.disabled=String(t.value).trim()!=='DELETE'};
async function ldDelGo(){const t=$('#dl_t'),m=$('#dl_m'),b=$('#dl_b');if(!isStaff()||!t||!m||!b)return;m.textContent='';
 if(String(t.value).trim()!=='DELETE'){m.textContent='Type DELETE to confirm.';return}
 const ids=[...LD.sel];if(!ids.length)return;b.disabled=true;let n=0;
 try{for(let i=0;i<ids.length;i+=500){m.style.color='#333';m.textContent='Deleting… '+n+' of '+ids.length;n+=await q(sb.rpc('lead_delete',{p_ids:ids.slice(i,i+500)}))}
  LD.sel.clear();LD.del=false;toast(n+' lead'+(n==1?'':'s')+' deleted ✔');go('leads')}
 catch(e){const x=e&&e.message||'';m.style.color='';b.disabled=false;m.textContent=(/lead_delete|schema cache|Could not find the function/i.test(x)?'The Delete option is not ready yet. Please run SQL 48 once in Supabase, then try again.':(x||'Could not delete. Please try again.'))+(n?' ('+n+' deleted before this.)':'')}}
async function ldSelAll(){const b=$('#sa_b');if(b){b.disabled=true;b.textContent='Please wait…'}
 try{const ids=(await qAll(()=>ldQuery('id',false))).map(x=>x.id);ids.forEach(i=>LD.sel.add(i));toast(ids.length+' lead'+(ids.length==1?'':'s')+' selected');await ldFetch();ldBulk()}
 catch(e){toast(e.message||'Could not select. Please try again.');if(b){b.disabled=false;b.textContent='Select all'}}}
async function ldGive(){const to=$('#bt').value,m=$('#bm');m.textContent='';m.style.color='';if(!to){m.textContent='Choose a telecaller first.';return}
 try{const ids=[...LD.sel];let n=0;for(let i=0;i<ids.length;i+=2000)n+=await q(sb.rpc('lead_assign',{p_ids:ids.slice(i,i+2000),p_to:to}));
  LD.sel.clear();toast(n+' lead'+(n==1?'':'s')+' given ✔');go('leads')}catch(e){m.textContent=e.message||'Could not save.'}}
async function ldGiveN(){const to=$('#bt').value,m=$('#bm'),n=+$('#bn').value;m.textContent='';m.style.color='';if(!to){m.textContent='Choose a telecaller first.';return}if(!(n>=1&&n<=5000)){m.textContent='Write a number from 1 to 5000.';return}
 try{const c=await q(sb.rpc('lead_assign_n',{p_to:to,p_n:n,p_batch:LD.f.batch||null}));toast(c+' lead'+(c==1?'':'s')+' given ✔');go('leads')}catch(e){m.textContent=e.message||'Could not save.'}}
async function ldExport(){const b=$('#ex_b');b.disabled=true;const t=b.textContent;b.textContent='Preparing…';
 try{const rows=await qAll(()=>ldQuery('*',false)),nm=id=>(LD.staff.find(s=>s.id==id)||{}).full_name||'',bn=id=>(LD.batches.find(x=>x.id==id)||{}).name||'';
  const H=['Lead ID','Added','Name','Phone','WhatsApp','Email','City','State','Qualification','Result','Course','College preference','Budget','Source','List','Telecaller','Status','Interest','Call again','Why dropped','Remark','Calls','Last call'];
  const lines=[H.join(',')].concat(rows.map(l=>[lCode(l.lead_no),l.enquiry_date,l.full_name,l.phone,l.whatsapp,l.email,l.city,l.state,l.qualification,l.result_status,l.course_interest,l.college_pref,l.budget,l.source,bn(l.batch_id),nm(l.assigned_to),LST[l.status],LPR[l.priority],l.next_follow_up,l.drop_reason,l.remark,l.call_count,l.last_call_at?String(l.last_call_at).slice(0,16).replace('T',' '):''].map(lCsvCell).join(',')));
  lDownload('academiczz-leads-'+lToday()+'.csv',lines.join('\r\n'));toast(rows.length+' leads downloaded ✔')}
 catch(e){alert(e.message||'Could not download. Please try again.')}
 b.disabled=false;b.textContent=t}

/* ================= TELECALLERS ================= */
/* who is shown: Admin / CEO can hide a person from this list and from every "give leads to" list (nothing is deleted, no lead is moved) */
async function ldStaff(silent){const f=silent?qs:q;const [st,h]=await Promise.all([f(sb.rpc('lead_staff')),qs(sb.from('lead_staff_hidden').select('user_id'))]);
 LD.hidOk=h!==null;LD.hid=new Set((h||[]).map(x=>x.user_id));LD.staff=st||[];return LD.staff}
const ldVis=s=>!(LD.hid&&LD.hid.has(s.id));
const ldAct=()=>(LD.staff||[]).filter(s=>s.status=='active'&&ldVis(s));
async function ldHide(id,hide){const s=LD.staff.find(x=>x.id==id)||{};
 if(hide&&s.open&&!confirm(s.full_name+' has '+s.open+' open lead'+(s.open==1?'':'s')+'. They stay with this person until you move them.\n\nHide this person anyway?'))return;
 try{await q(sb.rpc('lead_staff_hide',{p_id:id,p_hide:!!hide}));toast(hide?'Hidden ✔':'Shown again ✔');ldTeam()}
 catch(e){const m=e.message||'';alert(/lead_staff_hide|schema cache|Could not find the function/i.test(m)?'The Hide option is not ready yet. Please run SQL 25 once in Supabase, then try again.':(m||'Could not save. Please try again.'))}}
function ldShowHid(){LD.showHid=!LD.showHid;ldTeam()}
async function ldTeam(){const [staff,duty]=await Promise.all([ldStaff(),typeof leDutyMap=='function'?leDutyMap():null]);const vis=staff.filter(ldVis),hid=staff.filter(s=>!ldVis(s)),act=vis.filter(s=>s.status=='active');if(!hid.length)LD.showHid=false;
 page(`${lSegBar()}<h3>Telecallers</h3><div class="c warn"><small>To add a telecaller: <b>Users</b> tab, <b>Add user</b>, role <b>Telecaller / Admission Counsellor</b>. Use <b>Hide</b> to take someone off this list and off the "give leads to" lists (nothing is deleted; <b>Show again</b> brings them back). If someone leaves, disable the login in the Users tab. Their leads stay here, then move them to another telecaller below.</small></div>
 ${vis.map(s=>`<div class="c"><div class="ldh"><div style="flex:1"><b>${esc(s.full_name)}</b> <span class="chip ${s.status=='active'?'usr-on':'usr-off'}">${s.status=='active'?'active':'disabled'}</span>${s.role!='telecaller'?` <span class="chip">${s.role=='ceo'?'CEO':'Admin'}</span>`:''}</div><button class="s" onclick="ldHide('${s.id}',1)">Hide</button></div>
  ${duty&&s.role=='telecaller'&&s.status=='active'&&typeof leDutyBtn=='function'?leDutyBtn(s.id,duty.get(s.id)===true):''}
  <div class="g"><small>Leads<br><b>${s.total}</b></small><small>Open leads<br><b>${s.open}</b></small><small>Call today<br><b>${s.due}</b></small><small>Late<br><b class="${s.overdue?'od':''}">${s.overdue}</b></small><small>Calls today<br><b>${s.calls_today}</b></small><small>Calls in 7 days<br><b>${s.calls_7d}</b></small><small>Admitted<br><b>${s.admitted}</b></small></div>
  ${s.open?`<label>Move this person's ${s.open} open lead${s.open==1?'':'s'} to</label><div class="ldh"><select id="mv_${s.id}" style="flex:1;min-width:150px"><option value="">Nobody (take back)</option>${act.filter(a=>a.id!=s.id).map(a=>`<option value="${a.id}">${esc(a.full_name)}</option>`).join('')}</select><button class="s" onclick="ldMove('${s.id}')">Move</button></div>`:''}</div>`).join('')||'<div class="c">Nobody is shown. Use "Show again" below to bring people back.</div>'}
 ${hid.length?`<button class="s" onclick="ldShowHid()">Hidden people (${hid.length}) ${LD.showHid?'▴':'▾'}</button>
 ${LD.showHid?hid.map(s=>`<div class="c"><div class="ldh"><div style="flex:1"><b>${esc(s.full_name)}</b> <span class="chip">hidden</span>${s.role!='telecaller'?` <span class="chip">${s.role=='ceo'?'CEO':'Admin'}</span>`:''}${s.status!='active'?' <span class="chip usr-off">disabled</span>':''}<br><small>${s.total} lead${s.total==1?'':'s'}, ${s.open} open</small></div><button class="a" onclick="ldHide('${s.id}',0)">Show again</button></div></div>`).join(''):''}`:''}`,tabsFor(),TAB)}
async function ldMove(from){const to=$('#mv_'+from).value;
 try{const ids=(await qAll(()=>sb.from('leads').select('id').eq('assigned_to',from).in('status',LOPEN).order('lead_no'))).map(x=>x.id);if(!ids.length){toast('No open leads to move');return}
  const to_n=to?(LD.staff.find(s=>s.id==to)||{}).full_name:'nobody';if(!confirm('Move '+ids.length+' open lead'+(ids.length==1?'':'s')+' to '+to_n+'?'))return;
  let n=0;for(let i=0;i<ids.length;i+=2000)n+=await q(sb.rpc('lead_assign',{p_ids:ids.slice(i,i+2000),p_to:to||null}));toast(n+' lead'+(n==1?'':'s')+' moved ✔');ldTeam()}
 catch(e){alert(e.message||'Could not move the leads.')}}

/* ================= UPLOAD ================= */
const UP={name:'',src:'Purchased',grid:[],hdr:true,map:[],file:'',res:null,busy:false};
const UPF=[['ignore','Ignore this column'],['phone','Phone number'],['name','Name'],['whatsapp','WhatsApp'],['email','Email'],['city','City'],['state','State'],['qualification','Qualification'],['course','Course'],['college','College'],['budget','Budget'],['remark','Remark']];
async function ldUpload(){const staff=await ldStaff();
 page(`${lSegBar()}<h3>Upload leads</h3>
 <div class="c"><b>1. Name this list</b><input id="up_n" placeholder="For example: Nov bulk list 1" value="${esc(UP.name)}" maxlength="80" oninput="UP.name=this.value" autocomplete="off">
  <label>Where did these numbers come from?</label><select id="up_s" onchange="UP.src=this.value">${LSRC.map(s=>`<option${UP.src==s?' selected':''}>${s}</option>`).join('')}</select>
  <small>Each list gets its own name, so later you can see which list gave admissions.</small></div>
 <div class="c"><b>2. Choose the file</b><input type="file" id="up_f" accept=".xlsx,.csv,.tsv,.txt" onchange="upFile(this)">
  <small>Excel (.xlsx) or CSV. An old .xls file: open it in Excel and Save As .xlsx first. A file can have up to 50,000 rows.</small>
  <label>Or paste numbers here, one on each line (name and course after the number are optional)</label><textarea id="up_t" placeholder="9847012345&#10;9847012346, Asha, B.Sc Nursing"></textarea>
  <div class="g"><button class="s" onclick="upPaste()">Check pasted numbers</button><button class="s" onclick="upTemplate()">Download sample file</button></div><p id="wm2" class="err"></p></div>
 <div id="up_pv">${UP.res?upResult():UP.grid.length?upPreview():''}</div>`,tabsFor(),TAB)}
function upTemplate(){lDownload('academiczz-leads-sample.csv','Phone,Name,WhatsApp,Email,City,State,Qualification,Course,College,Budget,Remark\r\n9847012345,Asha K,,asha@example.com,Kochi,Kerala,Plus Two Science,B.Sc Nursing,,,\r\n9847012346,,,,,,,,,,\r\n')}
function upErr(m){const e=$('#wm2');if(e){e.className='err';e.textContent=m||''}}
/* a phone cell that came as 9847012345.0 or 9.847012345E+9 (files made by other programs) */
const upPh=v=>{v=String(v==null?'':v).trim();if(/^\d+\.0+$/.test(v))return v.replace(/\.0+$/,'');if(/^\d(\.\d+)?[eE]\+?\d+$/.test(v)){const n=Number(v);if(isFinite(n)&&n<1e16)return String(Math.round(n))}return v};
function upCsv(t){t=t.replace(/^﻿/,'');const first=t.split(/\r?\n/,1)[0]||'',cnt=c=>(first.split(c).length-1),D=cnt('\t')>=cnt(';')&&cnt('\t')>=cnt(',')&&cnt('\t')>0?'\t':cnt(';')>cnt(',')?';':',';
 const rows=[];let row=[],c='',qt=false;
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(qt){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else qt=false}else c+=ch}
  else if(ch=='"')qt=true;
  else if(ch==D){row.push(c);c=''}
  else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(c);c='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
  else c+=ch}
 row.push(c);if(row.some(x=>x.trim()!==''))rows.push(row);return rows}
/* ---- Excel (.xlsx) reader: an .xlsx is a zip of small XML files. Written here, no outside library. ---- */
async function upInflate(u8,cap){if(typeof DecompressionStream=='undefined')throw new Error('This browser cannot open Excel files. Save the file as CSV and upload that, or use a newer browser.');const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u8).catch(()=>{});w.close().catch(()=>{});
 const rd=ds.readable.getReader(),parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;n+=value.length;if(n>cap){await rd.cancel().catch(()=>{});throw new Error('This Excel file is too large to read here. Save it as CSV and upload that.')}parts.push(value)}
 const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
function upZip(buf){const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let e=-1;
 for(let i=buf.length-22;i>=Math.max(0,buf.length-65557);i--){if(dv.getUint32(i,true)==0x06054b50){e=i;break}}
 if(e<0)throw new Error('This is not a valid .xlsx file. Open it in Excel and Save As .xlsx or CSV.');
 const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={};
 for(let k=0;k<cnt;k++){if(p+46>buf.length||dv.getUint32(p,true)!=0x02014b50)break;
  const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),usz=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  out[new TextDecoder().decode(buf.subarray(p+46,p+46+nl))]={meth,csz,usz,lo};p+=46+nl+xl+cl}
 return out}
async function upEntry(buf,en,cap){if(en.usz>cap)throw new Error('This Excel file is too large to read here. Save it as CSV and upload that.');
 const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),nl=dv.getUint16(en.lo+26,true),xl=dv.getUint16(en.lo+28,true),st=en.lo+30+nl+xl,raw=buf.subarray(st,st+en.csz);
 if(en.meth==0)return raw;if(en.meth==8)return upInflate(raw,cap);throw new Error('This Excel file cannot be read. Save it as CSV and upload that.')}
const upCol=ref=>{let n=0;for(const ch of ref.replace(/[^A-Za-z]/g,'').toUpperCase())n=n*26+ch.charCodeAt(0)-64;return n-1};
async function upXlsx(file){const buf=new Uint8Array(await file.arrayBuffer()),z=upZip(buf),td=new TextDecoder(),CAP=80e6;
 const get=async n=>z[n]?td.decode(await upEntry(buf,z[n],CAP)):null,xml=s=>new DOMParser().parseFromString(s,'application/xml');
 const ss=[],sx=await get('xl/sharedStrings.xml');if(sx)xml(sx).querySelectorAll('si').forEach(si=>ss.push([...si.querySelectorAll('t')].map(t=>t.textContent).join('')));
 let path='xl/worksheets/sheet1.xml';const wb=await get('xl/workbook.xml'),rl=await get('xl/_rels/workbook.xml.rels');
 if(wb&&rl){const sh=xml(wb).querySelector('sheets > sheet');if(sh){const rid=sh.getAttribute('r:id'),rel=[...xml(rl).querySelectorAll('Relationship')].find(x=>x.getAttribute('Id')==rid);if(rel){const t=rel.getAttribute('Target')||'';path=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'')}}}
 if(!z[path]){path=Object.keys(z).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];if(!path)throw new Error('No sheet was found in this file.')}
 const doc=xml(await get(path)),grid=[];
 doc.querySelectorAll('sheetData > row').forEach(row=>{const a=[];let i=0;
  row.querySelectorAll('c').forEach(c=>{const ref=c.getAttribute('r'),col=ref?upCol(ref):i,t=c.getAttribute('t');let v='';
   if(t=='s'){v=ss[+((c.querySelector('v')||{}).textContent)]||''}
   else if(t=='inlineStr'){v=[...c.querySelectorAll('t')].map(x=>x.textContent).join('')}
   else{const ve=c.querySelector('v');v=ve?ve.textContent:'';if(t!='str'&&/^-?\d+(\.\d+)?[eE]\+?\d+$/.test(v)){const n=Number(v);if(isFinite(n)&&Math.abs(n)<1e21)v=String(BigInt(Math.round(n)))}}
   a[col]=v;i=col+1});
  for(let k=0;k<a.length;k++)if(a[k]===undefined)a[k]='';if(a.some(x=>String(x).trim()!==''))grid.push(a)});
 return grid}
async function upFile(inp){upErr('');UP.res=null;const f=inp.files&&inp.files[0];if(!f)return;
 if(f.size>25e6){upErr('This file is too large (25 MB at most). Split it into parts.');return}
 try{let g;const n=f.name.toLowerCase();
  if(n.endsWith('.xlsx')||n.endsWith('.xlsm'))g=await upXlsx(f);
  else if(n.endsWith('.xls'))throw new Error('This is an old .xls file. Open it in Excel and Save As .xlsx (or CSV), then upload that.');
  else g=upCsv(await f.text());
  upSet(g,f.name)}
 catch(e){UP.grid=[];$('#up_pv').innerHTML='';upErr(e.message||'This file could not be read.')}}
function upPaste(){upErr('');UP.res=null;const t=$('#up_t').value;if(!t.trim()){upErr('Paste some numbers first.');return}upSet(upCsv(t.replace(/\t/g,',')),'pasted numbers')}
/* work out what each column is: by its heading, and by looking at the numbers inside */
function upSet(g,name){if(!g.length){UP.grid=[];$('#up_pv').innerHTML='';upErr('No rows were found in this file.');return}
 if(g.length>50000){UP.grid=[];$('#up_pv').innerHTML='';upErr('This file has more than 50,000 rows. Split it into parts.');return}
 const w=Math.max(...g.slice(0,200).map(r=>r.length));g=g.map(r=>{r=r.map(x=>String(x==null?'':x).trim());while(r.length<w)r.push('');return r});
 const first=g[0],hdr=first.some(c=>/[A-Za-z]{3,}/.test(c))&&!first.some(c=>{const v=upPh(c);return lKey(v)&&/^\+?[\d\s\-()]+$/.test(v)});
 UP.grid=g;UP.hdr=hdr;UP.file=name;
 const H=[[/whats/i,'whatsapp'],[/mail/i,'email'],[/qualif|education|class|std\b/i,'qualification'],[/course|stream|branch|interest/i,'course'],[/college|institut/i,'college'],[/budget|fee/i,'budget'],[/remark|note|comment|message/i,'remark'],[/state/i,'state'],[/city|place|town|district|location|area/i,'city'],[/name|student/i,'name'],[/phone|mobile|contact|number|cell|mob\b/i,'phone']];
 const map=Array(w).fill('ignore'),used=new Set(),body=g.slice(hdr?1:0,hdr?201:200);
 if(hdr)first.forEach((h,i)=>{const m=H.find(([re])=>re.test(h));if(m&&!used.has(m[1])){map[i]=m[1];used.add(m[1])}});
 /* the phone column: the one whose cells are phone numbers */
 const pc=Array.from({length:w},(_,i)=>body.filter(r=>{const v=upPh(r[i]);return lKey(v)&&/^\+?[\d\s\-()]+$/.test(v)}).length),best=pc.indexOf(Math.max(...pc));
 if(pc[best]>0&&(!used.has('phone')||pc[map.indexOf('phone')]<pc[best]/2)){const o=map.indexOf('phone');if(o>=0)map[o]='ignore';if(map[best]!='ignore')used.delete(map[best]);map[best]='phone';used.add('phone')}
 if(!hdr){let k=0;['name','course','city'].forEach(f=>{while(k<w&&map[k]!='ignore')k++;if(k<w&&!used.has(f)){map[k]=f;used.add(f)}})}
 UP.map=map;$('#up_pv').innerHTML=upPreview()}
function upItems(){const out=[],seen=new Set();let bad=0,rep=0,rows=0;const pi=UP.map.indexOf('phone');
 UP.grid.slice(UP.hdr?1:0).forEach(r=>{rows++;if(pi<0){bad++;return}const k=lKey(upPh(r[pi]));if(!k){bad++;return}if(seen.has(k)){rep++;return}seen.add(k);
  const o={phone:upPh(r[pi])};UP.map.forEach((f,i)=>{if(f!='ignore'&&f!='phone'&&r[i])o[f]=r[i]});out.push(o)});
 return {items:out,bad,rep,rows}}
function upPreview(){const c=upItems(),w=UP.map.length,body=UP.grid.slice(UP.hdr?1:0,(UP.hdr?1:0)+4),act=ldAct();
 return `<div class="c"><b>3. Check the columns</b><small>${esc(UP.file)}: ${c.rows} row${c.rows==1?'':'s'}</small>
  <label class="ck"><input type="checkbox" ${UP.hdr?'checked':''} onchange="UP.hdr=this.checked;$('#up_pv').innerHTML=upPreview()"> The first row is a heading</label>
  <div class="w"><table class="ldt"><tr>${Array.from({length:w},(_,i)=>`<th><select onchange="upMap(${i},this.value)" style="margin:0;min-width:150px">${UPF.map(([k,t])=>`<option value="${k}"${UP.map[i]==k?' selected':''}>${t}</option>`).join('')}</select>`).join('')}</tr>
  ${UP.hdr?`<tr>${UP.grid[0].map(h=>`<td><b>${esc(h)}</b>`).join('')}</tr>`:''}${body.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}`).join('')}</tr>`).join('')}</table></div>
  ${UP.map.includes('phone')?'':'<p class="err">Choose which column is the Phone number.</p>'}
  <div class="g">${card('Good numbers',c.items.length)}${card('Wrong numbers (skipped)',c.bad)}${card('Repeated in the file (skipped)',c.rep)}</div>
  <small>Numbers that are already in the system are skipped too and are not changed.</small></div>
 <div class="c"><b>4. Upload</b><label>Give all these leads to</label><select id="up_a"><option value="">Nobody now (I will give them later)</option>${act.map(s=>`<option value="${s.id}">${esc(s.full_name)}${s.role!='telecaller'?' ('+(s.role=='ceo'?'CEO':'Admin')+')':''}</option>`).join('')}</select>
  <p id="wm" class="err"></p><button class="a" id="up_b" onclick="upGo()"${c.items.length?'':' disabled'}>Upload ${c.items.length} lead${c.items.length==1?'':'s'}</button><div id="up_pg"></div></div>`}
function upMap(i,f){if(f!='ignore')UP.map=UP.map.map(x=>x==f?'ignore':x);UP.map[i]=f;$('#up_pv').innerHTML=upPreview()}
function upResult(){const r=UP.res;return `<div class="c"><h3>${r.stopped?'Upload stopped':'Upload finished ✔'}</h3><div class="g">${card('Added',r.added)}${card('Already in the system (skipped)',r.dup)}${card('Wrong numbers (skipped)',r.bad)}</div>
 ${r.stopped?`<p class="err">${esc(r.stopped)}</p><small>You can upload the same file again. Numbers that were already saved are skipped, so nothing is doubled. Use the same list name and choose "Add to the same list".</small>`:''}
 ${r.badList&&r.badList.length?`<small>Some wrong numbers: ${r.badList.map(esc).join(', ')}</small>`:''}
 <div class="g"><button class="a" onclick="LD.f={q:'',st:'',pr:'',src:'',asg:'',batch:'${r.bid||''}',fu:'',tag:''};LD.pg=0;LD.sel.clear();LD.seg='list';go('leads')">See these leads</button><button class="s" onclick="UP.res=null;UP.grid=[];UP.name='';ldUpload()">Upload another list</button></div></div>`}
async function upGo(){const m=$('#wm');m.textContent='';const name=($('#up_n').value||'').trim();UP.name=name;
 if(name.length<2){m.textContent='Write a name for this list (step 1).';$('#up_n').focus();return}
 const c=upItems();if(!c.items.length){m.textContent='There are no good numbers to upload.';return}
 const b=$('#up_b');b.disabled=true;const asg=$('#up_a').value||null,pg=$('#up_pg');let bid,add=0,dup=0,bad=c.bad,badList=[],done=0;
 try{
  try{bid=await q(sb.rpc('lead_batch_create',{p_name:name,p_source:UP.src,p_note:UP.file}))}
  catch(e){if(!/already exists/i.test(e.message||''))throw e;
   const all=await q(sb.from('lead_batches').select('id,name')),ex=all.find(x=>x.name.trim().toLowerCase()==name.toLowerCase());
   if(!ex||!confirm('A list called "'+name+'" already exists. Add these numbers to the same list?')){b.disabled=false;return}bid=ex.id}
  for(let i=0;i<c.items.length;i+=500){pg.innerHTML=`<small>Uploading… ${done} of ${c.items.length}</small><div class="bar"><i style="width:${Math.round(done*100/c.items.length)}%"></i></div>`;
   const r=await q(sb.rpc('lead_import',{p_batch:bid,p_rows:c.items.slice(i,i+500),p_assign:asg}));add+=r.added;dup+=r.duplicate;bad+=r.invalid;badList=badList.concat(r.bad||[]);done=Math.min(c.items.length,i+500)}
  UP.res={added:add,dup:dup+c.rep,bad,badList:badList.slice(0,10),bid};
  toast('Upload finished ✔');$('#up_pv').innerHTML=upResult();$('#up_pv').scrollIntoView({behavior:'smooth',block:'start'})}
 catch(e){UP.res={added:add,dup:dup+c.rep,bad,badList:[],bid,stopped:(e.message||'The upload stopped.')+' ('+done+' of '+c.items.length+' numbers were sent.)'};$('#up_pv').innerHTML=upResult()}}

NT.admin.leads=NT.ceo.leads=ldPage;
