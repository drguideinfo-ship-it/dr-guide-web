/* v9 (update 6): Admin / CEO - Enquiries from the public website ("Enquiry" form and "Work with us" form).
   Admin can change the status, the next follow-up date and the notes. CEO can only view.
   Safe when SQL file 15 is not run yet (the page then says what is missing). */
(()=>{const s=document.createElement('style');s.textContent=
'.chip.contacted,.chip.follow_up,.chip.visit_planned{background:#6ADAE7}.chip.converted{background:#d6f5df}.chip.invalid{background:#ffd9d9}'+
'.tag{display:inline-block;padding:1px 8px;border-radius:9px;background:#ECE8F4;font-size:11px;margin:2px 4px 0 0;color:#251B35}.tag.w{background:#59D6E4}.tag.r{background:#ffd9d9}.tag.o{background:#ffd9d9;font-weight:600}'+
'a.lk{display:block;text-align:center;padding:10px 6px;border-radius:8px;background:#230E47;color:#fff;text-decoration:none;font-weight:600;font-size:14px}a.lk.y{background:#22C7D6;color:#230E47}a.lk.g{background:#1faa59}'+
'.lkrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin-top:10px}';
document.head.appendChild(s)})();

const ENQS={new:'New',contacted:'Contacted',follow_up:'Follow-up',visit_planned:'Visit planned',converted:'Converted',not_interested:'Not interested',invalid:'Invalid / spam'};
const ENQW={new:'New',contacted:'Contacted',follow_up:'Follow-up',visit_planned:'Meeting planned',converted:'Joined us',not_interested:'Not interested',invalid:'Invalid / spam'};
const ENQT={courses:'Courses',colleges:'Colleges',locations:'Locations',fees:'Fees',scholarship:'Scholarship',loan:'Education loan',campus_visit:'Free campus visit',abroad:'Study abroad',placement:'Placement',jobs:'Jobs & internships',other:'Other'};
const ENQWHO={student:'Student',parent:'Parent / guardian',other:'Someone else'};
const ENQROLE={campus_partner:'Campus Partner',agent:'Agent',dealer:'Dealer',not_sure:'Not sure yet'};
const ENQCOLS='id,enq_no,code,kind,name,phone,email,place,who,qualification,topics,course,college,location,budget,message,role_interest,src,consent,consent_at,status,status_at,next_follow_up,admin_notes,created_at,updated_at';
const ENQACT=['new','contacted','follow_up','visit_planned'];
let ENQ={rows:[],f:{kind:'',st:'active',src:'',topic:'',q:''},back:'',st:[]};
NT.admin.enq=NT.ceo.enq=enqPage;

const enqL=(s,k)=>((k=='work'?ENQW:ENQS)[s])||String(s||'').replace(/_/g,' ');
const enqChip=(s,k)=>`<span class="chip ${esc(s)}">${esc(enqL(s,k))}</span>`;
const enqDigits=p=>String(p||'').replace(/\D/g,'');
const enqPhone=p=>{const d=enqDigits(p);return d.length==10?'+91 '+d.slice(0,5)+' '+d.slice(5):d};
const enqTelHref=p=>{const d=enqDigits(p);return d?'tel:+'+(d.length==10?'91'+d:d):''};
const enqWaHref=(p,t)=>{const d=enqDigits(p),n=d.length==10?'91'+d:d;return n?'https://wa.me/'+n+(t?'?text='+encodeURIComponent(t):''):''};
const enqTopics=r=>(r.topics||[]).map(t=>ENQT[t]||t).join(', ');

async function enqPage(){let r;try{r=await qAll(()=>sb.from('enquiries').select(ENQCOLS).order('created_at',{ascending:false}).order('id'))}catch(e){page(need(15),tabsFor(),TAB);return}
 ENQ.rows=r;ENQ.back='';ENQ.st=[];NE=r.filter(x=>x.status=='new').length;enqDraw()}

function enqDraw(){const R=ENQ.rows,f=ENQ.f,nw=R.filter(x=>x.status=='new').length,sel=(k,v)=>f[k]==v?' selected':'';
 const srcs=[...new Set(R.map(x=>x.src).filter(Boolean))].sort();
 page(`<h3>Enquiries</h3><div class="g">${card('New',nw)}${card('Total',R.length)}</div>
 <div class="c"><small>Every enquiry and “Work with us” application from the public website comes here. ${me.role=='ceo'?'You can view them (view only).':'Tap one to call, WhatsApp or update its status.'}</small></div>
 <div class="g"><select onchange="ENQ.f.kind=this.value;enqList()"><option value="">All types</option><option value="enquiry"${sel('kind','enquiry')}>Enquiries</option><option value="work"${sel('kind','work')}>Work with us</option></select>
 <select onchange="ENQ.f.st=this.value;enqList()"><option value="active"${sel('st','active')}>Active (not finished)</option><option value=""${sel('st','')}>All statuses</option>${Object.keys(ENQS).map(v=>`<option value="${v}"${sel('st',v)}>${ENQS[v]}</option>`).join('')}</select>
 <select onchange="ENQ.f.topic=this.value;enqList()"><option value="">Any topic</option>${Object.keys(ENQT).map(v=>`<option value="${v}"${sel('topic',v)}>${ENQT[v]}</option>`).join('')}</select>
 <select onchange="ENQ.f.src=this.value;enqList()"><option value="">Any source</option>${srcs.map(v=>`<option value="${esc(v)}"${sel('src',v)}>${esc(v)}</option>`).join('')}</select>
 <input id="eq_q" placeholder="Search name / phone / course / place" value="${esc(f.q)}" oninput="ENQ.f.q=this.value;enqList()" style="grid-column:1/3"></div>
 <div class="g"><span id="ec" class="c"></span><button class="s" onclick="enqCsv()">Download CSV</button></div><div id="el"></div>`,tabsFor(),TAB);enqList();notiPaint()}

function enqFiltered(){const f=ENQ.f,t=f.q.trim().toLowerCase(),td=enqDigits(f.q);
 return ENQ.rows.filter(x=>(!f.kind||x.kind==f.kind)&&(f.st==''||(f.st=='active'?ENQACT.includes(x.status):x.status==f.st))&&(!f.src||x.src==f.src)&&(!f.topic||(x.topics||[]).includes(f.topic))&&
  (!t||[x.code,x.name,x.email,x.place,x.course,x.college,x.location,x.message,x.qualification].join(' ').toLowerCase().includes(t)||(td.length>=3&&enqDigits(x.phone).includes(td))))}
function enqList(){const r=enqFiltered(),cnt={},td=T();ENQ.rows.forEach(x=>cnt[x.phone]=(cnt[x.phone]||0)+1);
 $('#ec').innerHTML=`<b>${r.length}</b> <small style="display:inline">of ${ENQ.rows.length}</small>`;
 $('#el').innerHTML=r.slice(0,300).map(x=>{const od=x.next_follow_up&&ENQACT.includes(x.status)&&x.next_follow_up<td;
  const l2=[enqPhone(x.phone),x.place,x.kind=='work'?(ENQROLE[x.role_interest]||''):x.course,x.kind=='work'?x.college:x.location].filter(Boolean).map(esc).join(' · ');
  return `<div class="c row ${x.status=='new'?'urg':''}" onclick="ENQ.back='enqDraw()';enqOpen('${x.id}')"><b>${esc(x.code)} · ${esc(x.name)}</b> ${enqChip(x.status,x.kind)}${x.kind=='work'?' <span class="tag w">Work with us</span>':''}${cnt[x.phone]>1?' <span class="tag r">repeat</span>':''}<small>${l2}</small>${x.next_follow_up&&ENQACT.includes(x.status)?`<small>${od?'<span class="tag o">Follow-up overdue</span> ':''}Follow-up: ${dt(x.next_follow_up)}</small>`:''}<small>${dtm(x.created_at)}${x.src?' · from '+esc(x.src):''}</small></div>`}).join('')+(r.length>300?'<div class="c"><small>Showing the first 300. Use the filters or download the CSV for all.</small></div>':'')||'<div class="c">No enquiries match</div>'}

function enqCsv(){const r=enqFiltered();csvDownload('academiczz-enquiries-'+T()+'.csv',[['Code','Type','Name','Phone','Email','Place','I am','Qualification','Interested in','Course','College / institution','Preferred location','Budget','Role (work with us)','Message','Source','Status','Next follow-up','Admin notes','Received on']].concat(r.map(x=>[x.code,x.kind=='work'?'Work with us':'Enquiry',x.name,enqPhone(x.phone),x.email,x.place,ENQWHO[x.who]||x.who,x.qualification,enqTopics(x),x.course,x.college,x.location,x.budget,ENQROLE[x.role_interest]||'',x.message,x.src,enqL(x.status,x.kind),x.next_follow_up,x.admin_notes,x.created_at?String(x.created_at).slice(0,16).replace('T',' '):''])))}

/* Back goes one step at a time: from a related message to the one you came from, and from the first one to the list (or to Notifications). */
function enqBack(){const f=ENQ.st.pop();if(f)return f();const b=ENQ.back;if(b=='enqDraw()')return enqDraw();if(b=="go('noti')")return go('noti');go('enq')}
function enqRel(cur,other){ENQ.st.push(()=>enqOpen(cur,1));enqOpen(other,1)}
async function enqOpen(id,keep){if(!keep)ENQ.st=[];await run(async()=>{
 let r=ENQ.rows.find(x=>x.id==id);
 const d=await qs(sb.from('enquiries').select(ENQCOLS).eq('id',id));
 if(d===null){page(need(15),tabsFor(),TAB);return}
 if(d[0])r=d[0];
 if(!r){alert('This enquiry is not in the list any more.');return go('enq')}
 const same=(await qs(sb.from('enquiries').select('id,code,kind,name,status,created_at,course,college').eq('phone',r.phone).neq('id',r.id).order('created_at',{ascending:false}).limit(20)))||[];
 enqShow(r,same)})}
function enqShow(r,same){const adm=me.role=='admin',w=r.kind=='work',
  hi=w?`Hello ${r.name}, this is Dr Guide. Thank you for your interest in working with us (${r.code}). When is a good time to talk?`:`Hello ${r.name}, this is Dr Guide. Thank you for your enquiry (${r.code}). How can we help you?`,
  opts=Object.keys(w?ENQW:ENQS).map(v=>`<option value="${v}"${v==r.status?' selected':''}>${esc(enqL(v,r.kind))}</option>`).join('');
 page(`<h3>${esc(r.code)} <small style="display:inline">${esc(r.name)}</small></h3>
 <div class="c ${r.status=='new'?'urg':''}">${enqChip(r.status,r.kind)}${w?' <span class="tag w">Work with us</span>':' <span class="tag">Enquiry</span>'}<small>Received ${dtm(r.created_at)}${r.src?' · from '+esc(r.src):''}</small>
  <div class="lkrow"><a class="lk" href="${esc(enqTelHref(r.phone))}">Call</a><a class="lk g" href="${esc(enqWaHref(r.phone,hi))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>${r.email?`<a class="lk y" href="mailto:${esc(r.email)}">Email</a>`:''}</div></div>
 <div class="c"><b>Contact</b>${crow('Name',r.name)}${crow('Phone',enqPhone(r.phone),1)}${crow('Email',r.email,1)}${crow('Place',r.place)}</div>
 <div class="c"><b>${w?'Wants to work with us':'What they are looking for'}</b>${w?crow('Interested as',ENQROLE[r.role_interest]||'-')+crow('College / institution',r.college)+crow('Course & year',r.qualification):crow('I am',ENQWHO[r.who]||r.who)+crow('Qualification',r.qualification)+crow('Interested in',enqTopics(r))+crow('Course',r.course)+crow('College',r.college)+crow('Preferred location',r.location)+crow('Budget',r.budget)}${r.message?`<div class="rowc"><div><small>Message</small><b style="word-break:break-word;font-weight:500">${nl(r.message)}</b></div></div>`:''}</div>
 <div class="c"><small>Agreed to be contacted: ${r.consent?'Yes, '+dtm(r.consent_at):'No'}${r.src?' · Source: '+esc(r.src):''}</small></div>
 ${adm?`<div class="c"><b>Follow-up</b><label>Status</label><select id="eq_s">${opts}</select><label>Next follow-up date</label><input id="eq_f" type="date" value="${esc(r.next_follow_up||'')}"><label>Admin notes</label><textarea id="eq_n" maxlength="2000" placeholder="What was said, what to do next">${esc(r.admin_notes||'')}</textarea><p id="wm" class="err"></p><button class="a" onclick="enqSave('${r.id}')">Save</button></div>`
 :`<div class="c"><b>Follow-up</b>${crow('Status',enqL(r.status,r.kind))}${crow('Next follow-up',r.next_follow_up?dt(r.next_follow_up):'')}<div class="rowc"><div><small>Admin notes</small><b style="word-break:break-word;font-weight:500">${r.admin_notes?nl(r.admin_notes):'-'}</b></div></div></div>`}
 ${same.length?`<div class="c"><b>Other messages from this number (${same.length})</b>${same.map(s=>`<div class="rowc row" onclick="enqRel('${r.id}','${s.id}')"><div><b>${esc(s.code)} · ${esc(s.name)}</b><small>${esc(s.kind=='work'?'Work with us':[s.course,s.college].filter(Boolean).join(' · ')||'Enquiry')} · ${dtm(s.created_at)}</small></div>${enqChip(s.status,s.kind)}</div>`).join('')}</div>`:''}
 ${adm?`<button style="background:#c00" onclick="enqDel('${r.id}')">Delete this enquiry</button>`:''}`,null,0,'enqBack()')}

async function enqSave(id){await run2(async()=>{const o={status:$('#eq_s').value,next_follow_up:$('#eq_f').value||null,admin_notes:$('#eq_n').value.trim()||null};
 const r=await sb.from('enquiries').update(o).eq('id',id).select(ENQCOLS);if(r.error)throw r.error;if(!r.data||!r.data.length)throw new Error('Could not save. Please log in again.');
 const i=ENQ.rows.findIndex(x=>x.id==id);if(i>=0)ENQ.rows[i]=r.data[0];NE=ENQ.rows.length?ENQ.rows.filter(x=>x.status=='new').length:NE;
 toast('Saved ✔');await notiCount();enqOpen(id,1)})}
async function enqDel(id){if(!confirm('Delete this enquiry? This cannot be undone.'))return;
 await run2(async()=>{const r=await sb.from('enquiries').delete().eq('id',id).select('id');if(r.error)throw r.error;if(!r.data||!r.data.length)throw new Error('Could not delete.');
  ENQ.rows=ENQ.rows.filter(x=>x.id!=id);ENQ.back='';ENQ.st=[];await notiCount();go('enq')})}
