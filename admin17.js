/* Update 18 (part 1): CRM for the Telecaller / Admission Counsellor
   - tabs: Today, My leads, Add lead, Summary
   - the lead page (call, WhatsApp, what happened on the call, details, history). Admin and CEO use the same lead page (admin18.js).
   - needs SQL file 24 (database). Safe if it is not run yet: the pages say so. */
(()=>{const s=document.createElement('style');s.textContent=`
.ld-new{background:#ECE8F4}.ld-contacted{background:#6ADAE7}.ld-follow_up{background:#6ADAE7}.ld-interested{background:#EBE1FD}.ld-visit_planned{background:#e8dcff}.ld-visit_done{background:#E6D8FD}.ld-admitted{background:#d6f5df}.ld-dropped{background:#ffd9d9}
.ld-hot{background:#ffd9d9}.ld-warm{background:#6ADAE7}.ld-cold{background:#EBE1FD}.ld-tag{background:#e6e0ff}
.bigno{font-size:28px;font-weight:700;letter-spacing:1px;margin:6px 0 10px;font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}
.cbtn{display:block;text-align:center;border-radius:8px;padding:12px 10px;font-size:15px;font-weight:600;text-decoration:none;border:0;cursor:pointer}
a.cbtn.call,button.cbtn.call{background:#0a7d3b;color:#fff}a.cbtn.wa{background:#25d366;color:#053}button.cbtn.cpy{background:#ECE8F4;color:var(--n)}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lr{cursor:pointer}.lr .lr1{display:flex;justify-content:space-between;gap:8px;align-items:center}.lr .lr1 b{font-size:16px;word-break:break-word}.lr .lr2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.lr .lr2 .cbtn{padding:9px 8px;font-size:14px}
.oc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.oc button{padding:14px 6px;font-size:14px;background:#ECE8F4;color:var(--n)}.oc button.on,.fu button.on{background:var(--y);color:var(--n);font-weight:700}
.oc2{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.oc2 button{padding:7px 10px;font-size:12px;background:#F4F1FA;color:var(--n)}.oc2 button.on{background:var(--y);font-weight:700}
.fu{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 10px}.fu button{padding:9px 12px;font-size:13px;background:#ECE8F4;color:var(--n)}
.od{color:#c00;font-weight:600}.ldm{min-height:18px;font-size:13px;margin:-6px 0 8px}.ldm.bad{color:#c00}.ldm.good{color:#0a7d3b}
.act{border-left:3px solid #E3DEED;padding:1px 0 1px 10px;margin:10px 0}.act small{display:inline}
details.c summary{cursor:pointer;font-weight:600}
.ldt td,.ldt th{white-space:nowrap;font-size:12px}.ldt tr.row:hover td{background:#F7F4FB}
.bar{height:8px;background:#ECE8F4;border-radius:4px;overflow:hidden;min-width:70px}.bar i{display:block;height:100%;background:var(--n)}
.ldh{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ldh>*{margin:0}`;document.head.appendChild(s)})();

const TCT=[['today','Today'],['mine','My leads'],['add','＋ Add lead'],['sum','Summary'],['att','Attendance'],['lv','Leave'],['sal','My salary'],['inc','My incentive']];
const LST={new:'New',contacted:'Contacted',follow_up:'Follow-up',interested:'Interested',visit_planned:'Visit planned',visit_done:'Visit done',admitted:'Admitted',dropped:'Dropped'};
const LOPEN=['new','contacted','follow_up','interested','visit_planned','visit_done'];
const LPR={hot:'Hot',warm:'Warm',cold:'Cold'};
const LOUT={not_answered:'No answer',busy:'Busy or switched off',wrong_number:'Wrong number',interested:'Interested',call_back:'Call back',not_interested:'Not interested',visit_planned:'Campus visit planned',visit_done:'Campus visit done',admitted:'Admitted',note:'Note',edit:'Details changed',assigned:'Lead given'};
const LSRC=['Instagram','WhatsApp','Referral','Walk-in','Website','Notes','Purchased','Calling','Other'];
const LQUAL=['SSLC','Plus Two Science','Plus Two Commerce','Plus Two Humanities','Diploma','Degree'];
const LRES=['Passed','Appearing','Failed'];
let LCRS=['B.Sc Nursing','GNM','Allied Health Science','MBBS','BDS','BAMS','BHMS','B.Pharm','D.Pharm','Physiotherapy (BPT)','Engineering (B.Tech)','Paramedical'];
const LDROP=['Fees too high','Joined another college','Not interested now','Not eligible','Other'];
const LD={rows:[],lim:30,q:'',st:'',cur:null,oc:'',fu:'',pri:'warm',f:{q:'',st:'',pr:'',src:'',asg:'',batch:'',fu:'',tag:''},pg:0,seg:'dash',sel:new Set(),staff:[],batches:[],tot:0};

/* ---- small helpers ---- */
const lDate=k=>{const d=new Date();d.setDate(d.getDate()+k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const lToday=()=>lDate(0);
const lDay=d=>d?new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short'}):'';
const lFuTxt=d=>{if(!d)return '';const t=lToday();if(d==t)return 'Today';if(d==lDate(1))return 'Tomorrow';
 if(d<t){const n=Math.round((new Date(t+'T00:00')-new Date(d+'T00:00'))/864e5);return n+' day'+(n==1?'':'s')+' ago ('+lDay(d)+')'}return lDay(d)};
const lDig=p=>String(p||'').replace(/\D/g,'');
/* shown, dialled and sent to WhatsApp from the clean number: an Indian mobile is 10 digits even if it was typed as +91 98470 12345 */
const lNo=p=>lKey(p)||lDig(p);
const lShow=p=>{const d=lNo(p);return d.length==10?d.slice(0,5)+' '+d.slice(5):(d?'+'+d:'')};
const lDial=p=>{const d=lNo(p);return d.length==10?'+91'+d:'+'+d};
const lWa=p=>{const d=lNo(p);return 'https://wa.me/'+(d.length==10?'91'+d:d)};
/* the same rule as the database: an Indian mobile is its last 10 digits; other numbers keep 8 to 15 digits; 7777777777 is not a number */
function lKey(p){const d=lDig(p);let k=null;if(d.length>=10&&/^[6-9]\d{9}$/.test(d.slice(-10)))k=d.slice(-10);else if(d.length>=8&&d.length<=15)k=d;return k&&!/^(\d)\1+$/.test(k)?k:null}
const CAN_DIAL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
async function lClip(t){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(_){}x.remove()}}
async function lCopyNo(b){await lClip(b.dataset.n);toast('Number copied. Dial it on your phone.')}
const lCall=p=>CAN_DIAL?`<a class="cbtn call" href="tel:${esc(lDial(p))}" onclick="event.stopPropagation()">Call</a>`:`<button type="button" class="cbtn call" data-n="${esc(lNo(p).length==10?lNo(p):lDial(p))}" onclick="event.stopPropagation();lCopyNo(this)">Call</button>`;
const lWaBtn=p=>`<a class="cbtn wa" href="${esc(lWa(p))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">WhatsApp</a>`;
const lChip=s=>`<span class="chip ld-${esc(s)}">${esc(LST[s]||s)}</span>`;
const lPriChip=p=>`<span class="chip ld-${esc(p)}">${esc(LPR[p]||p)}</span>`;
const lCode=n=>'L'+String(n||0).padStart(5,'0');
/* the pages need SQL 24; if it is not run yet they say so */
const ldMissing=e=>!!e&&(e.code=='PGRST202'||e.code=='PGRST205'||e.code=='42883'||e.code=='42P01'||/could not find the (function|table)/i.test(String(e.message||'')));
const ldGuard=f=>async()=>{try{await f()}catch(e){if(ldMissing(e)){page(need(24),tabsFor(),TAB);return}throw e}};
/* a choice list that also lets the person type their own answer */
function ldSel(id,list,val,first){val=val||'';const inl=!val||list.includes(val);
 return `<select id="${id}" onchange="ldOth('${id}')"><option value="">${first||'Choose…'}</option>${list.map(x=>`<option${val==x?' selected':''}>${esc(x)}</option>`).join('')}<option value="__o"${inl?'':' selected'}>Other…</option></select><input id="${id}_o" placeholder="Type here" maxlength="100" value="${inl?'':esc(val)}" style="${inl?'display:none':''}">`}
function ldOth(id){const s=$('#'+id),o=$('#'+id+'_o');o.style.display=s.value=='__o'?'':'none';if(s.value=='__o')o.focus()}
const ldSelV=id=>{const s=$('#'+id);if(!s)return null;return s.value=='__o'?(($('#'+id+'_o').value||'').trim()||null):(s.value||null)};
let LCRL=false;
async function ldCoursesLoad(){if(LCRL)return;LCRL=true;const r=await qs(sb.from('courses').select('name'));
 if(r)r.map(x=>String(x.name||'').trim()).filter(Boolean).forEach(n=>{if(!LCRS.includes(n))LCRS.push(n)});LCRS.sort((a,b)=>a.localeCompare(b))}

/* one lead in a list */
function ldRow(l){const open=LOPEN.includes(l.status),od=open&&l.next_follow_up&&l.next_follow_up<lToday();
 return `<div class="c lr${typeof leCls=='function'?leCls(l.id):''}" data-lid="${esc(l.id)}" onclick="ldOpen('${l.id}')"><div class="lr1"><b>${esc(l.full_name||lShow(l.phone))}<span class="le-tg">${typeof leTag=='function'?leTag(l.id):''}</span></b><span>${lPriChip(l.priority)} ${lChip(l.status)}</span></div>
 ${ldTagChips(l)?`<div>${ldTagChips(l)}</div>`:''}<small>${l.full_name?esc(lShow(l.phone))+(l.course_interest||l.city?' · ':''):''}${esc([l.course_interest,l.city].filter(Boolean).join(' · '))}</small>
 ${open&&l.next_follow_up?`<small class="${od?'od':''}">Call again: ${esc(lFuTxt(l.next_follow_up))}${l.call_count?' · '+l.call_count+' call'+(l.call_count==1?'':'s'):''}</small>`:(l.call_count?`<small>${l.call_count} call${l.call_count==1?'':'s'}</small>`:'')}
 <div class="lr2">${lCall(l.phone)}${lWaBtn(l.phone)}</div></div>`}

const LCOLS0='id,lead_no,full_name,phone,course_interest,city,status,priority,next_follow_up,call_count,last_call_at,source,assigned_to,created_at';
let LCOLS=LCOLS0,LTAG=null; /* LTAG: does the database have the "tags" column (SQL 33)? Checked once, so the lists never break if the website is newer than the database */
async function ldTagProbe(){if(LTAG!==null)return;try{const r=await sb.from('leads').select('tags').limit(1);LTAG=!r.error}catch(e){LTAG=false}if(LTAG)LCOLS=LCOLS0+',tags'}
const ldMine=async()=>{await ldTagProbe();return qAll(()=>sb.from('leads').select(LCOLS).order('lead_no',{ascending:true}))};
const ldTagTxt=t=>t=='Bot'?'Bot (check)':String(t||'').replace(/-/g,' ');
const ldTagChips=l=>(Array.isArray(l.tags)?l.tags:[]).map(t=>`<span class="chip ld-tag">${esc(ldTagTxt(t))}</span>`).join(' ');
const ldMore=(n,key)=>n>LD.lim?`<button class="s" onclick="LD.lim+=30;go(TAB)">Show more (${n-LD.lim} more)</button>`:'';

/* ================= TODAY ================= */
async function tcToday(){await ldGuard(async()=>{LD.lim=LD.lim||30;const rows=await ldMine(),t=lToday();
 const open=rows.filter(l=>LOPEN.includes(l.status));
 const due=open.filter(l=>l.next_follow_up&&l.next_follow_up<=t).sort((a,b)=>a.next_follow_up.localeCompare(b.next_follow_up)||(b.priority=='hot')-(a.priority=='hot'));
 const fresh=open.filter(l=>l.status=='new'&&!l.call_count&&!(l.next_follow_up&&l.next_follow_up<=t));
 const wait=open.filter(l=>l.status!='new'&&!l.next_follow_up).sort((a,b)=>(b.priority=='hot')-(a.priority=='hot'));
 const sec=(h,a)=>a.length?`<h3>${h} (${a.length})</h3>${a.slice(0,LD.lim).map(ldRow).join('')}${ldMore(a.length)}`:'';
 page(`${typeof leCard=='function'?leCard():''}<h3>Today</h3><div class="g">${card('Call again today',due.length)}${card('New leads to call',fresh.length)}</div>
 ${rows.length?'':'<div class="c">No leads yet. The Admin will give you leads. You can also tap <b>＋ Add lead</b> to save a number you got yourself.</div>'}
 ${sec('Call these again',due)}${sec('New leads',fresh)}${sec('No date set. Choose when to call again',wait)}
 ${rows.length&&!due.length&&!fresh.length&&!wait.length?'<div class="c">All done for now. Well done! 🎉<br><small>Your other leads are in <b>My leads</b>.</small></div>':''}`,tabsFor(),TAB)})()}

/* ================= MY LEADS ================= */
async function tcMine(){await ldGuard(async()=>{const rows=await ldMine();LD.rows=rows;tcMineDraw()})()}
function tcMineDraw(){
 page(`<h3>My leads</h3><input id="mq" placeholder="Search name or number" value="${esc(LD.q)}" oninput="LD.q=this.value;LD.lim=30;ldMineList()" autocomplete="off">
 <select onchange="LD.st=this.value;LD.lim=30;tcMineDraw()"><option value="">All statuses</option>${Object.keys(LST).map(s=>`<option value="${s}"${LD.st==s?' selected':''}>${LST[s]}</option>`).join('')}</select><div id="ml"></div>`,tabsFor(),TAB);ldMineList()}
function ldMineList(){const t=LD.q.trim().toLowerCase(),d=lDig(t);
 const r=LD.rows.filter(l=>(!LD.st||l.status==LD.st)&&(!t||(l.full_name||'').toLowerCase().includes(t)||(d.length>=3&&lDig(l.phone).includes(d)))).sort((a,b)=>b.lead_no-a.lead_no);
 $('#ml').innerHTML=`<small>${r.length} lead${r.length==1?'':'s'}</small>${r.slice(0,LD.lim).map(ldRow).join('')||'<div class="c"><small>No leads found.</small></div>'}${ldMore(r.length)}`}

/* ================= ADD LEAD ================= */
async function tcAdd(){await ldGuard(async()=>{await ldCoursesLoad();LD.pri='warm';
 page(`<h3>Add lead</h3><div class="c">
 <label>Phone number</label><input id="aq_p" type="tel" inputmode="numeric" autocomplete="off" placeholder="10-digit mobile" oninput="ldFind()">
 <div id="aq_m" class="ldm"></div>
 <label>Name</label><input id="aq_n" autocomplete="off" maxlength="100">
 <label>Course</label>${ldSel('aq_c',LCRS,'')}
 <label>Interest</label><div class="fu" id="aq_pr">${['hot','warm','cold'].map(p=>`<button type="button" data-p="${p}" class="${p=='warm'?'on':''}" onclick="ldPri('${p}','aq_pr')">${LPR[p]}</button>`).join('')}</div>
 <label>Where did this lead come from?</label><select id="aq_s">${['Calling','Instagram','WhatsApp','Referral','Walk-in','Other'].map(s=>`<option>${s}</option>`).join('')}</select>
 <p id="wm" class="err"></p>
 <div class="g"><button class="a" id="aq_b" onclick="ldAddSave(0)">Save</button><button class="s" onclick="ldAddSave(1)">Save and add another</button></div></div>`,tabsFor(),TAB)})()}
let LFQ=0;
async function ldFind(){const v=$('#aq_p').value,m=$('#aq_m'),d=lDig(v);m.className='ldm';m.textContent='';if(d.length<10)return;
 const my=++LFQ;let r;try{r=await q(sb.rpc('lead_find_phone',{p_phone:v}))}catch(e){return}if(my!=LFQ||!$('#aq_m'))return;
 if(r.state=='invalid'){m.className='ldm bad';m.textContent='Enter a valid mobile number.'}
 else if(r.state=='taken'){m.className='ldm bad';m.textContent='This number is already in the system. Please tell the Admin.'}
 else if(r.state=='mine'){m.className='ldm bad';m.innerHTML=`This number is already saved: <b>${esc(r.name||'no name')}</b> (${lCode(r.no)}). <a href="#" onclick="ldOpen('${r.id}');return false">Open it</a>`}
 else{m.className='ldm good';m.textContent='New number ✔'}}
function ldPri(p,box){LD.pri=p;document.querySelectorAll('#'+(box||'pri')+' button').forEach(b=>b.classList.toggle('on',b.dataset.p==p))}
async function ldAddSave(again){await run2(async()=>{const ph=$('#aq_p').value;if(!lKey(ph))throw new Error('Enter a valid mobile number.');
 const b=$('#aq_b');b.disabled=true;
 try{const r=await q(sb.rpc('lead_save',{p_id:null,p:{phone:ph,full_name:$('#aq_n').value,course_interest:ldSelV('aq_c'),priority:LD.pri,source:$('#aq_s').value}}));
  if(again){toast('Saved ✔');tcAdd()}else{toast('Saved ✔');ldOpen(r.id)}}
 finally{const x=$('#aq_b');if(x)x.disabled=false}})}

/* ================= SUMMARY ================= */
async function tcSum(){await ldGuard(async()=>{const j=await q(sb.rpc('lead_dashboard'));
 page(`<h3>Summary</h3><div class="g">${card('My leads',j.total)}${card('To call (open)',j.open)}${card('Call again today',j.due_today)}${card('Late (missed dates)',j.overdue)}${card('New, not called',j.new)}${card('Hot',j.hot)}${card('Interested',j.interested)}${card('Campus visit planned',j.visit_planned)}${card('Campus visit done',j.visit_done)}${card('Admitted',j.admitted)}${card('Calls today',j.calls_today)}${card('Calls in 7 days',j.calls_7d)}</div>
 <small>Late means a lead whose "call again" date has passed. Open the Today tab and call those first.</small>${typeof pfMine=='function'?await pfMine():''}`,tabsFor(),TAB)})()}

/* ================= THE LEAD PAGE (Telecaller, Admin, CEO) ================= */
async function ldOpen(id){await run(ldGuard(async()=>{await ldCoursesLoad();
 const adm=isStaff();
 const [lr,calls,staff]=await Promise.all([q(sb.from('leads').select('*').eq('id',id)),qs(sb.from('lead_calls').select('*').eq('lead_id',id).order('created_at',{ascending:false}).limit(80)),adm?ldStaff(true):null]);
 const l=lr[0];if(!l){page('<div class="c">This lead was not found. It may have been given to someone else.</div>',null,0,'go(TAB)');return}
 let bn='';if(adm&&l.batch_id){const b=await qs(sb.from('lead_batches').select('name').eq('id',l.batch_id));bn=b&&b[0]?b[0].name:''}
 LD.cur=l;LD.oc='';LD.fu='';LD.pri=l.priority;LD.staff=staff||[];
 page(ldCard(l,calls||[],LD.staff,bn),null,0,'go(TAB)');RF=()=>ldOpen(id);if(typeof leExtras=='function')leExtras(l)}))}
function ldCard(l,calls,staff,bn){const adm=isStaff();
 const who=l.assigned_to?(staff.find(s=>s.id==l.assigned_to)||{}).full_name:'';
 const asg=adm?`<div class="c"><b>Telecaller</b><small>Who works on this lead${l.assigned_to&&!staff.find(s=>s.id==l.assigned_to&&s.status=='active')?' (this person\'s login is disabled)':''}</small><select id="ld_asg"><option value="">Nobody (not given yet)</option>${staff.filter(s=>(s.status=='active'&&ldVis(s))||s.id==l.assigned_to).map(s=>`<option value="${s.id}"${l.assigned_to==s.id?' selected':''}>${esc(s.full_name)}${s.role!='telecaller'?' ('+(s.role=='ceo'?'CEO':'Admin')+')':''}${s.status!='active'?' (disabled)':''}</option>`).join('')}</select><p id="wm2" class="err"></p><button class="s" onclick="ldAssign1()">Save telecaller</button></div>`:'';
 const oc=(k,t)=>`<button type="button" data-k="${k}" onclick="ldOc('${k}')">${t}</button>`;
 return `<div class="c"><div class="lr1" style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:18px">${esc(l.full_name||'No name yet')}</b><span>${lPriChip(l.priority)} ${lChip(l.status)}</span></div>
  ${ldTagChips(l)?`<div style="margin:4px 0">${ldTagChips(l)}</div>`:''}
  <small>${lCode(l.lead_no)} · ${esc(l.source)}${bn?' · List: '+esc(bn):''}${adm&&who?' · Telecaller: '+esc(who):''} · Added ${esc(lDay(l.enquiry_date))}</small>
  <div class="bigno">${esc(lShow(l.phone))}</div>
  <div class="g3">${lCall(l.phone)}${lWaBtn(l.phone)}<button type="button" class="cbtn cpy" data-n="${esc(lNo(l.phone).length==10?lNo(l.phone):lDial(l.phone))}" onclick="lCopyNo(this)">Copy</button></div>
  ${CAN_DIAL?'':'<small>On a computer, tap Call to copy the number, then dial it on your phone.</small>'}
  ${LOPEN.includes(l.status)&&l.next_follow_up?`<small class="${l.next_follow_up<lToday()?'od':''}">Call again: ${esc(lFuTxt(l.next_follow_up))}</small>`:''}
  ${l.status=='dropped'?`<small>Dropped: ${esc(l.drop_reason||'')}</small>`:''}</div>
 <div class="c"><b>What happened on the call?</b>
  <div class="oc">${oc('not_answered','No answer')}${oc('busy','Busy / switched off')}${oc('wrong_number','Wrong number')}${oc('interested','Interested')}${oc('call_back','Call back')}${oc('not_interested','Not interested')}</div>
  <div class="oc2">${oc('visit_planned','Campus visit planned')}${oc('visit_done','Campus visit done')}${oc('admitted','Admitted')}${oc('note','Just a note')}</div>
  <div id="ocp"></div></div>
 <details class="c"${l.full_name&&l.course_interest?'':' open'}><summary>Student details</summary>
  <div class="g"><div><label>Name</label><input id="d_n" value="${esc(l.full_name||'')}" maxlength="100"></div><div><label>Phone</label><input id="d_p" type="tel" value="${esc(l.phone)}"></div>
  <div><label>WhatsApp</label><input id="d_w" type="tel" value="${esc(l.whatsapp||'')}"></div><div><label>Email</label><input id="d_e" type="email" value="${esc(l.email||'')}" autocapitalize="none"></div>
  <div><label>City</label><input id="d_c" value="${esc(l.city||'')}" maxlength="80"></div><div><label>State</label><input id="d_s" value="${esc(l.state||'')}" placeholder="Kerala" maxlength="60"></div></div>
  <label>Qualification</label>${ldSel('d_q',LQUAL,l.qualification)}
  <label>Result</label>${ldSel('d_r',LRES,l.result_status)}
  <label>Course interested</label>${ldSel('d_k',LCRS,l.course_interest)}
  <div class="g"><div><label>College preference</label><input id="d_cp" value="${esc(l.college_pref||'')}" maxlength="150"></div><div><label>Budget</label><input id="d_b" value="${esc(l.budget||'')}" maxlength="60"></div>
  <div><label>Interest</label><select id="d_pr">${Object.keys(LPR).map(p=>`<option value="${p}"${l.priority==p?' selected':''}>${LPR[p]}</option>`).join('')}</select></div>
  <div><label>Status</label><select id="d_st" onchange="ldDropShow()">${Object.keys(LST).map(s=>`<option value="${s}"${l.status==s?' selected':''}>${LST[s]}</option>`).join('')}</select></div>
  <div><label>Call again on</label><input id="d_fu" type="date" value="${esc(l.next_follow_up||'')}"></div>
  <div><label>Came from</label><select id="d_src">${(LSRC.includes(l.source)?LSRC:LSRC.concat([l.source])).map(s=>`<option${l.source==s?' selected':''}>${esc(s)}</option>`).join('')}</select></div></div>
  <div id="d_dr" style="${l.status=='dropped'?'':'display:none'}"><label>Why dropped?</label><select id="d_drs">${(LDROP.includes(l.drop_reason)||!l.drop_reason?LDROP:LDROP.concat([l.drop_reason])).map(s=>`<option${l.drop_reason==s?' selected':''}>${esc(s)}</option>`).join('')}</select></div>
  <label>Remark</label><textarea id="d_rm" maxlength="1000">${esc(l.remark||'')}</textarea>
  <p id="wm" class="err"></p><button class="a" onclick="ldSaveDetails()">Save details</button></details>
 ${asg}
 <div id="le-tl"></div>
 <div class="c"><b>History</b>${calls.map(c=>`<div class="act"><small>${esc(dtm(c.created_at))}${c.by_name?' · '+esc(c.by_name):''}</small><br><b>${esc(LOUT[c.outcome]||c.outcome)}</b>${c.follow_up?` <small>· call again ${esc(lDay(c.follow_up))}</small>`:''}${c.note?`<br>${nl(c.note)}`:''}</div>`).join('')||'<small>Nothing yet.</small>'}</div>
 ${adm?`<div class="c"><b>Delete this lead</b><small>For a trial or fake lead. The lead, its call history and timeline are removed for ever. This cannot be undone.</small><p id="dl1_m" class="err" role="alert"></p><button class="s" style="background:#fdecec;color:#b00020" onclick="ldDel1()">Delete this lead</button></div>`:''}`}
async function ldDel1(){const l=LD.cur,m=$('#dl1_m');if(!l||!isStaff())return;if(m)m.textContent='';
 if(!confirm('Delete '+lCode(l.lead_no)+' ('+(l.full_name||'No name')+', '+lShow(l.phone)+') for ever?\n\nIts call history and timeline are deleted too. This cannot be undone.'))return;
 try{await q(sb.rpc('lead_delete',{p_ids:[l.id]}));LD.sel.delete(l.id);toast('Lead deleted ✔');go(TAB)}
 catch(e){const x=e&&e.message||'';if(m)m.textContent=/lead_delete|schema cache|Could not find the function/i.test(x)?'The Delete option is not ready yet. Please run SQL 48 once in Supabase, then try again.':(x||'Could not delete. Please try again.')}}
const ldDropShow=()=>{const d=$('#d_dr');if(d)d.style.display=$('#d_st').value=='dropped'?'':'none'};

/* what happened on the call: choose, add a note, save */
function ldOc(k){if(LD.oc==k)k='';LD.oc=k;LD.fu=(k=='not_answered'||k=='busy'||k=='call_back')?lDate(1):'';
 document.querySelectorAll('.oc button,.oc2 button').forEach(b=>b.classList.toggle('on',b.dataset.k==k));
 const p=$('#ocp');if(!k){p.innerHTML='';return}
 const dated=['not_answered','busy','call_back','interested','visit_planned'].includes(k),opt=k=='interested'||k=='visit_planned';
 let h='';
 if(k=='interested')h+=`<label>How interested?</label><div class="fu" id="pri">${['hot','warm','cold'].map(x=>`<button type="button" data-p="${x}" class="${LD.pri==x?'on':''}" onclick="ldPri('${x}')">${LPR[x]}</button>`).join('')}</div>`;
 if(k=='not_interested')h+=`<label>Why?</label><select id="oc_rs">${LDROP.map(x=>`<option>${x}</option>`).join('')}</select>`;
 if(dated)h+=`<label>${k=='visit_planned'?'Visit date':'Call again on'}</label><div class="fu" id="fu">${[['Tomorrow',1],['In 3 days',3],['Next week',7]].map(([t,d])=>`<button type="button" data-d="${lDate(d)}" class="${LD.fu==lDate(d)?'on':''}" onclick="ldFu(this.dataset.d)">${t}</button>`).join('')}<input type="date" id="fu_d" min="${lToday()}" onchange="ldFu(this.value)" style="width:auto;margin:0">${opt?'<button type="button" data-d="" class="on" onclick="ldFu(\'\')">No date</button>':''}</div>`;
 if(k=='wrong_number')h+='<small>This lead will be closed as a wrong number.</small>';
 h+=`<label>Note (optional)</label><textarea id="oc_n" maxlength="1000" placeholder="What did they say?"></textarea><p id="wm3" class="err"></p><button class="a" id="oc_b" onclick="ldSaveOc()">Save</button>`;
 p.innerHTML=h;p.scrollIntoView({block:'nearest',behavior:'smooth'})}
function ldFu(d){LD.fu=d;let hit=false;
 document.querySelectorAll('#fu button').forEach(b=>{const on=b.dataset.d===d;if(on)hit=true;b.classList.toggle('on',on)});
 const c=$('#fu_d');if(c)c.value=hit?'':(d||'')}
async function ldSaveOc(){const l=LD.cur,k=LD.oc,m=$('#wm3');if(!k)return;m.textContent='';
 if(k=='call_back'&&!LD.fu){m.textContent='Choose the date to call again.';return}
 const b=$('#oc_b');b.disabled=true;
 try{await q(sb.rpc('lead_log_call',{p_lead:l.id,p_outcome:k,p_note:($('#oc_n').value||'').trim()||null,p_follow:LD.fu||null,p_priority:k=='interested'?LD.pri:null,p_reason:k=='not_interested'?$('#oc_rs').value:null}));
  toast('Saved ✔');go(TAB)}
 catch(e){m.textContent=e.message||'Could not save. Please try again.';b.disabled=false}}
async function ldSaveDetails(){const l=LD.cur,m=$('#wm');m.textContent='';m.style.color='';const v=id=>($('#'+id).value||'').trim();
 const p={full_name:v('d_n'),phone:v('d_p'),whatsapp:v('d_w'),email:v('d_e'),city:v('d_c'),state:v('d_s'),qualification:ldSelV('d_q'),result_status:ldSelV('d_r'),course_interest:ldSelV('d_k'),college_pref:v('d_cp'),budget:v('d_b'),priority:$('#d_pr').value,status:$('#d_st').value,next_follow_up:$('#d_fu').value||null,source:$('#d_src').value,remark:$('#d_rm').value};
 if(p.status=='dropped')p.drop_reason=$('#d_drs').value;
 try{await q(sb.rpc('lead_save',{p_id:l.id,p}));toast('Saved ✔');ldOpen(l.id)}catch(e){m.textContent=e.message||'Could not save. Please try again.'}}
async function ldAssign1(){const l=LD.cur,m=$('#wm2');m.textContent='';
 try{await q(sb.rpc('lead_save',{p_id:l.id,p:{assigned_to:$('#ld_asg').value||null}}));toast('Saved ✔');ldOpen(l.id)}catch(e){m.textContent=e.message||'Could not save.'}}

/* ---- the Telecaller tabs ---- */
NT.telecaller=NT.telecaller||{};
NT.telecaller.today=tcToday;NT.telecaller.mine=tcMine;NT.telecaller.add=tcAdd;NT.telecaller.sum=tcSum;
