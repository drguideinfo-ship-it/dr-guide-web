/* Update 16: Users tab (Admin and CEO)
   - add a user (login + profile together), set a new password, disable / enable a login, recent changes list
   - the work is done by the Supabase Edge Function "admin-users" (it holds the secret key; this page never does)
   - needs SQL file 22 (database) */
const USR={rows:[],log:[],f:{q:'',r:'',s:'active'},msg:'',ppl:[],stu:[],nm:{}};
const USR_ROLE={student:'Student',agent:'Agent',dealer:'Dealer',telecaller:'Telecaller / Admission Counsellor',notes_member:'Notes Member',hr:'HR / Accounts',admin:'Admin',ceo:'CEO'};
const usrRole=r=>USR_ROLE[r]||r;
(function(){const s=document.createElement('style');s.textContent='.chip.usr-off{background:#ffd9d9}.chip.usr-on{background:#d6f5df}.usr-ok{color:#0a7d3b;font-weight:600}.usr-cred{background:#F7F4FB;border:1px dashed #99a;border-radius:8px;padding:10px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px;word-break:break-all;white-space:pre-wrap;margin:8px 0}';document.head.appendChild(s)})();

/* the call to the Edge Function. The login token goes along; the secret key is never here. */
async function usrCall(body){
 const s=(await sb.auth.getSession()).data.session;
 if(!s)throw new Error('Please log in again.');
 let r;
 try{r=await fetch(String(CFG.url).replace(/\/+$/,'')+'/functions/v1/admin-users',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.access_token,'apikey':CFG.key},body:JSON.stringify(body)})}
 catch(e){throw new Error('Could not reach the server. Check the internet and try again.')}
 let j=null;try{j=await r.json()}catch(e){}
 if(r.ok&&j&&j.ok)return j;
 if(r.status==404)throw new Error('The user function is not set up yet. Deploy the "admin-users" function in Supabase (see the update steps), then try again.');
 if(r.status==401&&!(j&&j.error))throw new Error('Supabase blocked the call. Open the function admin-users in Supabase and switch "Verify JWT" off, then try again.');
 throw new Error((j&&(j.error||j.msg||j.message))||'Something went wrong. Please try again.')}

const usrMissing=e=>!!e&&(e.code=='PGRST202'||e.code=='42883'||/could not find the function/i.test(String(e.message||'')));
/* an Admin cannot change a CEO; the CEO can change everyone */
const usrCan=u=>me.role=='ceo'||u.role!='ceo';

async function usrReload(){
 USR.rows=await q(sb.rpc('users_list'));
 {const nm=await qs(sb.from('notes_members').select('*'));USR.nm={};(nm||[]).forEach(x=>USR.nm[x.user_id]=x)}
 USR.log=await qs(sb.from('audit_logs').select('id,actor,action,entity_id,after_data,created_at').eq('entity_type','user').order('created_at',{ascending:false}).limit(25))||[]}
async function usrPage(){
 try{await usrReload()}catch(e){if(usrMissing(e)){page(need(22),tabsFor(),TAB);return}throw e}
 usrDraw()}

const usrLink=u=>u.role=='notes_member'?(nmLabel(USR.nm[u.id])||'Class not set'):u.role=='student'?(u.student_code?'Student '+u.student_code:'No student linked'):(u.role=='agent'||u.role=='dealer')?(u.person_name?usrRole(u.role)+': '+u.person_name:'-'):'-';
const usrChips=u=>`<span class="chip ${esc(u.role)}">${esc(usrRole(u.role))}</span> <span class="chip ${u.status=='active'?'usr-on':'usr-off'}">${u.status=='active'?'active':'disabled'}</span>`;
function usrCard(u){return `<div class="c row" onclick="usrOpen('${u.id}')"><b>${esc(u.full_name)}</b> ${usrChips(u)}<small>${esc(u.email||'-')}${u.phone?' · '+esc(u.phone):''}</small><small>${usrLink(u)=='-'?'':esc(usrLink(u))+' · '}Last login: ${u.last_sign_in_at?esc(dtm(u.last_sign_in_at)):'never'}</small></div>`}
function usrLogLine(l){const a=l.after_data||{},who=(USR.rows.find(x=>x.id==l.actor)||{}).full_name||'Someone',n=esc(a.name||a.email||'a user');
 const t={USER_CREATED:`${esc(who)} added <b>${n}</b> (${esc(usrRole(a.role))})`,USER_PASSWORD_RESET:`${esc(who)} set a new password for <b>${n}</b>`,USER_DISABLED:`${esc(who)} disabled <b>${n}</b>`,USER_ENABLED:`${esc(who)} enabled <b>${n}</b>`,NOTES_MEMBER_SET:`${esc(who)} set the class of <b>${n}</b>`}[l.action];
 return t?`<div class="c"><small>${esc(dtm(l.created_at))}</small>${t}</div>`:''}
const usrLogHtml=()=>USR.log.map(usrLogLine).join('')||'<div class="c"><small>Nothing yet.</small></div>';

function usrDraw(){const f=USR.f,msg=USR.msg;USR.msg='';
 page(`<h3>Users</h3>${msg?`<div class="c usr-ok">${esc(msg)}</div>`:''}<button class="a" style="margin-bottom:10px" onclick="usrAdd()">＋ Add user</button>
 <input id="uq" placeholder="Search name, email or phone" value="${esc(f.q)}" onkeyup="usrFilter()" autocomplete="off">
 <div class="g"><select id="ur" onchange="usrFilter()"><option value="">All roles</option>${Object.keys(USR_ROLE).map(r=>`<option value="${r}"${f.r==r?' selected':''}>${USR_ROLE[r]}</option>`).join('')}</select>
 <select id="us" onchange="usrFilter()"><option value="active"${f.s=='active'?' selected':''}>Active</option><option value="inactive"${f.s=='inactive'?' selected':''}>Disabled</option><option value=""${f.s==''?' selected':''}>Active and disabled</option></select></div>
 <small id="uc"></small><div id="ul"></div><h3>Recent changes</h3>${usrLogHtml()}`,tabsFor(),TAB);
 usrRows()}
function usrRows(){const f=USR.f,t=f.q.trim().toLowerCase();
 const r=USR.rows.filter(u=>(!f.r||u.role==f.r)&&(!f.s||u.status==f.s)&&(!t||[u.full_name,u.email,u.phone,u.person_name,u.student_code].join(' ').toLowerCase().includes(t)));
 $('#uc').textContent=r.length+' user'+(r.length==1?'':'s');
 $('#ul').innerHTML=r.map(usrCard).join('')||'<div class="c"><small>No users found.</small></div>'}
function usrFilter(){USR.f={q:$('#uq').value,r:$('#ur').value,s:$('#us').value};usrRows()}

/* ---------------- one user ---------------- */
function usrOpen(id){const u=USR.rows.find(x=>x.id==id);if(!u){usrPage();return}
 const self=u.id==me.id,on=u.status=='active',msg=USR.msg;USR.msg='';
 page(`<h3>${esc(u.full_name)}</h3>${msg?`<div class="c usr-ok">${esc(msg)}</div>`:''}<div class="c">${usrChips(u)}<small>Login email</small><b>${esc(u.email||'-')}</b><small>Phone</small>${esc(u.phone||'-')}<small>Linked to</small>${esc(usrLink(u))}<small>Last login</small>${u.last_sign_in_at?esc(dtm(u.last_sign_in_at)):'Never'}<small>Added on</small>${esc(dt(u.created_at))}</div>
 ${u.role=='notes_member'&&usrCan(u)?usrNmCard(u):''}
 ${usrCan(u)?`<div class="c"><b>Set a new password</b><small>The person can log in with it straight away. Give it to them yourself.</small><label>New password (at least 8 characters)</label><input id="up1" type="text" autocomplete="off" autocapitalize="none" spellcheck="false"><div class="g"><button class="s" type="button" onclick="usrGen('up1')">Generate</button><button class="a" id="up_b" type="button" onclick="usrReset('${u.id}')">Set password</button></div><p id="um" class="err"></p></div>
 <div class="c"><b>${on?'Disable this login':'Enable this login'}</b><small>${on?'The person cannot log in any more. Nothing is deleted; all their data stays safe. You can enable the login again any time.':'The person can log in again with their password.'}</small>${self&&on?'<small>You cannot disable your own account.</small>':`<button class="${on?'s':'a'}" id="ut_b" type="button" onclick="usrToggle('${u.id}')">${on?'Disable login':'Enable login'}</button>`}<p id="ut" class="err"></p></div>`
 :'<div class="c"><small>Only the CEO can change a CEO account.</small></div>'}`,null,0,'usrPage()');if(u.role=='notes_member'&&usrCan(u))usrNmChg('ec')}

/* a readable password: no 0/O or 1/l/I; always has a capital, a small letter and a number */
function usrGen(id){const A='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';let p;
 do{const b=new Uint32Array(10);crypto.getRandomValues(b);p=[...b].map(x=>A[x%A.length]).join('')}while(!(/[a-z]/.test(p)&&/[A-Z]/.test(p)&&/[0-9]/.test(p)));
 $('#'+id).value=p}
/* the link given to the person: the real website, straight to the login page (not the address the Admin happens to be using) */
const USR_LOGIN_URL='https://drguides.in/#login';
const USR_NOTES_URL='https://drguides.in/#notes',USR_NM_DOM='@notes.drguides.in';
const usrCredHtml=(email,pw,role)=>`<div class="usr-cred" id="usr-cr">${esc(role=='notes_member'&&String(email).endsWith(USR_NM_DOM)?'Dr Guide Notes login\nUsername: '+String(email).slice(0,-USR_NM_DOM.length)+'\nPassword: '+pw+'\nOpen: '+USR_NOTES_URL:'Dr Guide login\nEmail: '+email+'\nPassword: '+pw+'\nOpen: '+USR_LOGIN_URL)}</div><button class="s" type="button" onclick="usrCopy()">Copy</button> <small id="usr-cp"></small>`;
async function usrCopy(){const t=($('#usr-cr')||{}).textContent||'',m=$('#usr-cp');
 try{await navigator.clipboard.writeText(t);if(m)m.textContent='Copied ✔'}catch(e){if(m)m.textContent='Could not copy. Select the text above and copy it.'}}

async function usrReset(id){const m=$('#um'),p=$('#up1').value,u=USR.rows.find(x=>x.id==id);m.className='err';m.style.color='';m.textContent='';
 if(p.length<8){m.textContent='The password must have at least 8 characters.';return}
 if(!confirm('Set a new password for '+u.full_name+'?'))return;
 const b=$('#up_b');b.disabled=true;
 try{const r=await usrCall({action:'reset_password',user_id:id,password:p});
  m.className='';m.style.color='#0a7d3b';m.innerHTML='Password changed ✔'+(r.warning?'<br><span class="err">'+esc(r.warning)+'</span>':'')+usrCredHtml(u.email||'',p,u.role);$('#up1').value='';
  usrReload().catch(()=>{})}
 catch(e){m.textContent=e.message}
 b.disabled=false}
async function usrToggle(id){const u=USR.rows.find(x=>x.id==id),on=u.status=='active',m=$('#ut');m.textContent='';
 if(!confirm((on?'Disable the login of ':'Enable the login of ')+u.full_name+'?'))return;
 const b=$('#ut_b');b.disabled=true;
 try{await usrCall({action:'set_status',user_id:id,disabled:on});
  await usrReload();USR.msg=u.full_name+(on?' is disabled. They can no longer log in.':' is enabled. They can log in again.');usrOpen(id)}
 catch(e){m.textContent=e.message;b.disabled=false}}

/* ---------------- add a user ---------------- */
async function usrAdd(){await run(async()=>{
 if(!USR.rows.length)await usrReload();
 const [d,s]=await Promise.all([q(sb.from('dealers').select('id,name,type,status').order('name')),qAll(()=>sb.from('students').select('id,full_name,student_code,profile_id').is('profile_id',null).order('full_name').order('id'))]);
 const used=new Set(USR.rows.filter(x=>x.dealer_id).map(x=>x.dealer_id));
 USR.ppl=d.filter(x=>x.status!='inactive'&&(x.type=='agent'||x.type=='dealer')&&!used.has(x.id));USR.stu=s;
 const roles=['student','agent','dealer','telecaller','notes_member','hr','admin'].concat(me.role=='ceo'?['ceo']:[]);
 page(`<h3>Add user</h3><div class="c"><small>This creates the login and the profile together. If one fails, nothing is saved.</small>
 <label>Role</label><select id="ar" onchange="usrRoleChg()">${roles.map(r=>`<option value="${r}">${usrRole(r)}</option>`).join('')}</select><div id="al"></div>
 <label>Full name</label><input id="an" autocomplete="off">
 <label id="apl">Phone (10 digits, optional)</label><input id="ap" type="tel" inputmode="numeric" autocomplete="off">
 <label id="ael">Login email (small letters)</label><input id="ae" type="email" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off">
 <label>Password (at least 8 characters)</label><input id="aw" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">
 <div class="g"><button class="s" type="button" onclick="usrGen('aw')">Generate password</button><button class="a" id="ab" type="button" onclick="usrSave()">Create user</button></div>
 <p id="um" class="err"></p></div>`,null,0,'usrPage()');
 usrRoleChg()})}
function usrStuOpts(t){t=(t||'').trim().toLowerCase();const r=USR.stu.filter(s=>!t||(s.full_name+' '+s.student_code).toLowerCase().includes(t));
 return {html:r.slice(0,200).map(s=>`<option value="${s.id}">${esc(s.full_name)} (${esc(s.student_code)})</option>`).join('')||'<option value="">- none found -</option>',n:r.length}}
function usrRoleChg(){const r=$('#ar').value,l=$('#al'),n=$('#an');n.readOnly=false;
 if(r=='student'){const o=usrStuOpts('');l.innerHTML=USR.stu.length?`<label>Student</label><input id="asq" placeholder="Type to search…" oninput="usrStuFind()" autocomplete="off"><select id="al_s" onchange="usrPick()">${o.html}</select><small id="asc">${USR.stu.length} student${USR.stu.length==1?'':'s'} without a login</small>`:'<div class="c"><small>Every student already has a login. Add the student first (Admin, then Add student), then come back here.</small></div>';
  if(USR.stu.length)usrPick()}
 else if(r=='agent'||r=='dealer'){const p=USR.ppl.filter(x=>x.type==r);l.innerHTML=`<label>Which ${r}?</label><select id="al_p" onchange="usrPick()"><option value="__new">＋ New ${r} (use the name below)</option>${p.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><small>${p.length} ${r}${p.length==1?'':'s'} without a login are in the list.</small>`;n.value=''}
 else if(r=='notes_member'){l.innerHTML=usrNmHtml('al',{level:'plus_one'});n.value='';usrNmChg('al')}
 else{l.innerHTML='';n.value=''}
 const nm=r=='notes_member';$('#apl').textContent=nm?'Phone (10 digits, needed)':'Phone (10 digits, optional)';$('#ael').textContent=nm?'Username (4 to 30 small letters or numbers)':'Login email (small letters)';$('#ae').type=nm?'text':'email'}
function usrStuFind(){const o=usrStuOpts($('#asq').value);$('#al_s').innerHTML=o.html;$('#asc').textContent=o.n+' found';usrPick()}
function usrPick(){const r=$('#ar').value,n=$('#an');
 if(r=='student'){const s=USR.stu.find(x=>x.id==($('#al_s')||{}).value);n.value=s?s.full_name:'';n.readOnly=true}
 else if(r=='agent'||r=='dealer'){const v=$('#al_p').value,p=USR.ppl.find(x=>x.id==v);if(p){n.value=p.name;n.readOnly=true}else{if(n.readOnly)n.value='';n.readOnly=false}}}
async function usrSave(){const m=$('#um');m.className='err';m.style.color='';m.textContent='';
 const role=$('#ar').value,name=$('#an').value.trim(),phone=$('#ap').value.trim(),em0=$('#ae').value.trim().toLowerCase(),pw=$('#aw').value;let link=null,np=false,nmc=null;
 const email=role=='notes_member'?em0+USR_NM_DOM:em0;
 if(role=='notes_member'){if(!/^[a-z0-9._]{4,30}$/.test(em0)){m.textContent='The username must have 4 to 30 small letters, numbers, dots or underscores.';return}
  if(!/^[6-9]\d{9}$/.test(phone.replace(/\D/g,'').slice(-10)))return void(m.textContent='Enter the 10-digit mobile number. It is needed for Leads.');
  nmc=usrNmGet('al');if(!nmc.level&&!nmc.course){m.textContent='Choose the class, or write a course.';return}}
 if(role=='student'){link=($('#al_s')||{}).value||null;if(!link){m.textContent='Select the student for this login.';return}}
 else if(role=='agent'||role=='dealer'){const v=$('#al_p').value;if(v=='__new')np=true;else link=v}
 if(name.length<2){m.textContent='Write the name.';return}
 if(phone&&!/^[6-9]\d{9}$/.test(phone.replace(/\D/g,'').slice(-10)))return void(m.textContent='Enter a 10-digit mobile number, or leave the phone empty.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){m.textContent='Enter a valid email address.';return}
 if(pw.length<8){m.textContent='The password must have at least 8 characters.';return}
 const b=$('#ab');b.disabled=true;
 try{const r=await usrCall({action:'create',role,name,phone,email,password:pw,link,new_person:np});
  let warn='';if(nmc){try{await q(sb.rpc('notes_member_set',{p_uid:r.id,p_course:nmc.course,p_level:nmc.level,p_stream:nmc.stream}))}catch(e){warn=usrMissing(e)?'The class was not saved: SQL 27 is not run yet.':'The login is created, but the class was not saved ('+e.message+'). Open the user and set the class.'}}
  USR.rows=[];await usrReload().catch(()=>{});
  page(`<h3>User created ✔</h3><div class="c"><b>${esc(r.name)}</b> <span class="chip ${esc(r.role)}">${esc(usrRole(r.role))}</span><small>Give these login details to the person. The password is shown only now and is not saved anywhere.</small>${usrCredHtml(r.email,pw,r.role)}${warn?`<small class="err">${esc(warn)}</small>`:''}</div><button class="a" type="button" onclick="usrAdd()">＋ Add another</button> <button class="s" type="button" onclick="usrPage()">Back to users</button>`,null,0,'usrPage()')}
 catch(e){m.textContent=e.message;b.disabled=false}}

NT.admin.usr=NT.ceo.usr=usrPage;

/* ---------------- Notes Member: class, stream, course ---------------- */
const usrNmHtml=(p,m)=>{m=m||{};const lv=m.level||(m.course?'':'plus_one');
 return `<label>Class</label><select id="${p}_l" onchange="usrNmChg('${p}')"><option value="plus_one"${lv=='plus_one'?' selected':''}>Plus One</option><option value="plus_two"${lv=='plus_two'?' selected':''}>Plus Two</option><option value=""${lv==''?' selected':''}>Other (write the course below)</option></select><div id="${p}_sg"><label>Stream</label><select id="${p}_g">${['science','commerce','humanities'].map(g=>`<option value="${g}"${m.stream==g?' selected':''}>${NM_ST[g]}</option>`).join('')}</select></div><label>Course (optional for Plus One / Plus Two)</label><input id="${p}_c" list="nm_cl" value="${esc(m.course||'')}" maxlength="100" placeholder="Pick from the list: BSc Nursing, GNM, BPT..." autocomplete="off"><datalist id="nm_cl">${['BSc Nursing','GNM','Allied Health Science','BPT','BOT'].map(c=>`<option value="${c}">`).join('')}</datalist><small>The course must be written exactly like the course ticked in the notes. Pick it from the list.</small>`};
const usrNmChg=p=>{const e=$('#'+p+'_sg');if(e)e.style.display=$('#'+p+'_l').value?'':'none'};
const usrNmGet=p=>{const l=$('#'+p+'_l').value;return {level:l||null,stream:l?$('#'+p+'_g').value:null,course:$('#'+p+'_c').value.trim()||null}};
const usrNmCard=u=>`<div class="c"><b>Class and notes</b><small>A Notes Member sees only the notes made for their class and stream.</small>${usrNmHtml('ec',USR.nm[u.id])}<button class="a" id="ec_b" type="button" onclick="usrNmSave('${u.id}')">Save class</button> <small id="ec_m" class="err"></small></div>`;
async function usrNmSave(id){const m=$('#ec_m'),b=$('#ec_b');m.textContent='';const c=usrNmGet('ec');
 if(!c.level&&!c.course){m.textContent='Choose the class, or write a course.';return}
 b.disabled=true;
 try{await q(sb.rpc('notes_member_set',{p_uid:id,p_course:c.course,p_level:c.level,p_stream:c.stream}));
  await usrReload();USR.msg='Class saved ✔';usrOpen(id)}
 catch(e){m.textContent=usrMissing(e)?'SQL 27 is not run yet.':e.message;b.disabled=false}}
