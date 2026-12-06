/* Update 26 (part 1): LEAD SPEED ALERTS for the Telecaller, Admin and CEO
   - every 15 seconds the app asks "which new leads are waiting for a call?" (only while the app is open and visible)
   - a bar at the bottom shows them (the Telecaller: his own leads; Admin / CEO: how many were not called in 15 minutes, and who). Update 27: the bar has a Close (X) button.
   - a beep when a new lead comes (after one tap on "Turn on sound": browsers do not allow a sound before a tap)
   - a message on the phone when the app is closed (the same phone alerts as the LBS news, turned on with one tap)
   - a lead that was not called within 15 minutes is shown in RED (Telecaller and Admin), 24 hours a day
   - the lead page shows what the student did (timeline); Admin / CEO can mark a "bot" lead as a real student
   - Admin / CEO: On duty / Off duty for each Telecaller
   Needs SQL 35 and the new "predictor" function. If they are not there yet, nothing shows and nothing breaks. */
(()=>{const s=document.createElement('style');s.textContent=`
body.le-on{padding-bottom:118px}
#le-bar{position:fixed;left:8px;right:8px;bottom:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:90;max-width:560px;margin:0 auto;background:#230E47;color:#fff;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.35);padding:10px 12px;font-size:14px;line-height:1.35}
#le-bar.red{background:#b00020}
#le-bar .le-l{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#le-bar .le-p{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:16px;padding:7px 11px;font-size:13px;cursor:pointer;width:auto;margin:0}
#le-bar .le-p.red{background:#fff;color:#b00020;font-weight:700}
#le-bar small{color:rgba(255,255,255,.85)}
#le-bar .le-t{padding-right:36px}
#le-bar .le-x{position:absolute;top:6px;right:6px;width:34px;height:34px;min-width:0;border:0;border-radius:17px;background:rgba(255,255,255,.22);color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:0;margin:0;display:flex;align-items:center;justify-content:center}
#le-bar .le-x:focus-visible{outline:2px solid #22C7D6;outline-offset:2px}
.lr.le-red,tr.le-red td{background:#fff1f1}.lr.le-red{border-left:4px solid #c00}.lr.le-new{border-left:4px solid #22C7D6}
.le-chip{display:inline-block;border-radius:10px;padding:2px 8px;font-size:11px;font-weight:700;margin-left:4px;white-space:nowrap}
.le-chip.red{background:#c00;color:#fff}.le-chip.new{background:#22C7D6;color:#230E47}
.le-sp.bad{border:2px solid #c00}.le-sp.good{border:2px solid #0a7d3b}
.le-big{display:block;font-size:24px;margin:2px 0 6px}
.le-big.bad{color:#c00}.le-big.good{color:#0a7d3b}
.le-who{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid #F4EFFE}`;document.head.appendChild(s)})();

const LE={dis:null,sig:null,on:false,tm:null,tp:null,al:[],sm:null,at:0,seen:null,redSeen:null,snd:false,ctx:null,miss:false,busy:false,push:'unknown',vis:null,unlock:null};
const LEV={enquiry:'Sent an enquiry on the website',predictor_form:'Filled a predictor form',predictor_paid:'Paid for the predictor',payment_started:'Started a payment',predictor_reopen:'Opened the paid result again',whatsapp_tap:'Tapped a WhatsApp button',calculator:'Used the index mark calculator',fee_finder:'Looked at college fees',emi_used:'Used the EMI calculator',compare:'Compared colleges',campus_visit:'Asked for a campus visit',notes_login:'Registered for Notes'};
const leOk=()=>!!me&&(me.role=='telecaller'||me.role=='admin'||me.role=='ceo');
const leLs=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const leKey=n=>'acz-le-'+n+'-'+(me?me.id:'x');
const leAge=a=>(a.age||0)+Math.max(0,(Date.now()-LE.at)/1000);
const leRed=a=>!!a&&(a.red===true||leAge(a)>=900);
const leMin=s=>s<60?'less than 1 min':Math.floor(s/60)+' min';
const leFind=id=>(LE.al||[]).find(x=>x.lead_id==id)||null;

/* ---------------- start / stop ---------------- */
/* Update 39: phone alerts for leave, late, holiday, salary and incentive events (SQL 65). The HR role gets only these (no lead polling). A tap on such an alert opens the right tab. */
let LE_H0=/^#hr-(att|lv|sal|inc)$/.test(location.hash)?location.hash.slice(4):'';
const hrAlTab=g=>me.role=='telecaller'?g:(g=='sal'?'pay':g=='inc'?'inc':'hatt');
function hrAlOpen(g){if(!me||!/^(att|lv|sal|inc)$/.test(g||''))return;try{go(hrAlTab(g))}catch(e){}}
function hrAlCold(){if(LE_H0&&me){const g=LE_H0;LE_H0='';setTimeout(()=>hrAlOpen(g),900)}}
function hrAlStart(){LE.on=false;LE.miss=false;LE.tp=setInterval(()=>{if(!document.hidden)lePing()},60000);lePing();lePushSync()}
function leStart(){leStop();if(!leOk()){if(me&&me.role=='hr')hrAlStart();hrAlCold();return}hrAlCold();LE.on=true;LE.miss=false;LE.seen=null;LE.redSeen=null;LE.snd=leLs(leKey('snd'))=='1';LE.dis=leDisLoad();
 lePoll();LE.tm=setInterval(()=>{if(!document.hidden)lePoll()},15000);
 LE.tp=setInterval(()=>{if(!document.hidden)lePing()},60000);     /* so a "not called in 15 minutes" phone alert goes out even when nobody else is using the website */
 LE.vis=()=>{if(!document.hidden)lePoll()};document.addEventListener('visibilitychange',LE.vis);
 LE.unlock=()=>{if(LE.snd){const c=leCtx();if(c&&c.state==='suspended')c.resume().catch(()=>{})}};document.addEventListener('pointerdown',LE.unlock,{passive:true});
 lePushSync()}
async function leStop(off){if(LE.tm)clearInterval(LE.tm);if(LE.tp)clearInterval(LE.tp);LE.tm=LE.tp=null;LE.on=false;
 if(LE.vis)document.removeEventListener('visibilitychange',LE.vis);if(LE.unlock)document.removeEventListener('pointerdown',LE.unlock);LE.vis=LE.unlock=null;
 LE.al=[];LE.sm=null;LE.seen=LE.redSeen=null;
 const b=document.getElementById('le-bar');if(b)b.remove();document.body.classList.remove('le-on');
 if(off&&(leOk()||(!!me&&me.role=='hr'))&&leLs(leKey('push'))=='1'){try{await Promise.race([lePushRemoveServer(),new Promise(r=>setTimeout(r,2500))])}catch(e){}}}   /* on logout: this phone stops getting this person's lead alerts (only asked when phone alerts were turned on here, so logging out is instant for everyone else) */

/* ---------------- asking the database ---------------- */
async function lePoll(){if(!LE.on||LE.busy||!leOk())return;LE.busy=true;
 try{
  const staff=isStaff();
  const [a,s]=await Promise.all([sb.rpc('lead_alert_list'),staff?sb.rpc('lead_alert_summary'):Promise.resolve(null)]);
  if(!LE.on)return;
  if(a.error){if(ldMissing(a.error)||/cannot do this/i.test(String(a.error.message||''))){LE.miss=true;leStop()}return}   /* SQL 35 not run yet: nothing shows */
  const al=(a.data&&a.data.alerts)||[];LE.al=al;LE.at=Date.now();LE.sm=s&&!s.error?s.data:null;
  const first=!LE.seen;if(first){LE.seen=new Set();LE.redSeen=new Set()}
  let fresh=0,redNew=0;
  for(const x of al){
   if(!LE.seen.has(x.id)){LE.seen.add(x.id);if((!first||x.age<120)&&(!staff||!x.assigned_to))fresh++}   /* Admin / CEO hear a new lead only when it has nobody */
   if(leRed(x)&&!LE.redSeen.has(x.id)){LE.redSeen.add(x.id);if((!first||x.age<1500)&&(!staff||x.assigned_to))redNew++}
  }
  const ids=new Set(al.map(x=>x.id));for(const i of[...LE.seen])if(!ids.has(i)){LE.seen.delete(i);LE.redSeen.delete(i)}
  leDraw();leMarkRows();
  if(fresh||redNew)leBeep(redNew?'red':'new');
  /* the Today list of a Telecaller shows the new lead at once (only when he is not in the middle of typing or scrolling) */
  if(fresh&&me.role=='telecaller'&&TAB=='today'&&!document.querySelector('.err:not(:empty)')&&window.scrollY<40&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))go('today');
 }catch(e){/* no internet or a short problem: the next try is in 15 seconds */}
 finally{LE.busy=false}}
async function leSummary(){try{const r=await sb.rpc('lead_alert_summary');return r.error?null:r.data}catch(e){return null}}

/* ---------------- the bar at the bottom ---------------- */
function leDraw(){let el=document.getElementById('le-bar');
 if(!LE.on||!leOk()){if(el)el.remove();document.body.classList.remove('le-on');return}
 let h='',red=false,sig={ids:[],red:0,wait:0};
 if(!isStaff()){
  const al=LE.al||[];
  if(al.length){red=al.some(leRed);sig={ids:al.map(x=>String(x.id)),red:al.filter(leRed).length,wait:0};
   h=`<b>${al.length==1?'1 lead is waiting for your call':al.length+' leads are waiting for your call'}</b>${red?' · some are late':' · call within 5 minutes'}
   <div class="le-l">${al.slice(0,6).map(x=>`<button class="le-p${leRed(x)?' red':''}" onclick="leOpen('${esc(x.lead_id)}')">${esc(x.name||'New student')} · ${leMin(leAge(x))}${leRed(x)?' ⚠':''}</button>`).join('')}${al.length>6?`<small>+${al.length-6} more in Today</small>`:''}</div>`}
 }else{
  const s=LE.sm;
  if(s&&(s.red_n>0||s.waiting_n>0)){red=s.red_n>0;sig={ids:[],red:+s.red_n||0,wait:+s.waiting_n||0};
   h=(s.red_n>0?`<b>${s.red_n} lead${s.red_n==1?'':'s'} not called in 15 minutes</b><div>${(s.by_who||[]).map(w=>`${esc(w.name)}: ${w.n}`).join(' · ')}</div>`:'')
    +(s.waiting_n>0?`<div>${s.waiting_n} new lead${s.waiting_n==1?'':'s'} waiting: nobody is on duty. Give ${s.waiting_n==1?'it':'them'} to a Telecaller.</div>`:'')
    +`<div class="le-l"><button class="le-p" onclick="leGoDash()">Open Leads</button></div>`}
 }
 LE.sig=sig;
 if(!h){if(!isStaff()||LE.sm){LE.dis=null;leDisSave()}if(el)el.remove();document.body.classList.remove('le-on');return}   /* nothing is waiting any more: the next alert will show again */
 if(leDisHides(sig)){if(el)el.remove();document.body.classList.remove('le-on');return}              /* closed with X: stays closed until MORE leads wait, a new lead comes, or an hour passes */
 if(!el){el=document.createElement('div');el.id='le-bar';el.setAttribute('role','status');document.body.appendChild(el)}
 el.className=red?'red':'';el.innerHTML=`<div class="le-t">${h}</div><button type="button" class="le-x" aria-label="Close this alert" title="Close" onclick="leClose()">&times;</button>`;document.body.classList.add('le-on')}
/* the X button: the bar stays closed (also after a reload) until more leads wait than when it was closed, a new lead comes, a lead turns late, or 60 minutes pass */
function leDisLoad(){try{const j=JSON.parse(leLs(leKey('dis'))||'null');if(j&&Array.isArray(j.ids)&&Date.now()-(+j.t||0)<3600000)return{ids:j.ids.map(String),red:+j.red||0,wait:+j.wait||0,t:+j.t}}catch(e){}return null}
function leDisSave(){leLs(leKey('dis'),LE.dis?JSON.stringify(LE.dis):null)}
function leDisHides(sig){const d=LE.dis;if(!d)return false;
 if(Date.now()-(+d.t||0)>=3600000){LE.dis=null;leDisSave();return false}
 if(sig.red>d.red||sig.wait>d.wait||sig.ids.some(i=>!d.ids.includes(i)))return false;
 /* fewer leads waiting now: remember the lower number, so a later rise brings the bar back */
 const n={ids:d.ids.filter(i=>sig.ids.includes(i)),red:Math.min(d.red,sig.red),wait:Math.min(d.wait,sig.wait),t:d.t};
 if(n.ids.length!=d.ids.length||n.red!=d.red||n.wait!=d.wait){LE.dis=n;leDisSave()}
 return true}
function leClose(){const g=LE.sig;if(!g)return;LE.dis={ids:g.ids.slice(),red:g.red,wait:g.wait,t:Date.now()};leDisSave();
 const el=document.getElementById('le-bar');if(el)el.remove();document.body.classList.remove('le-on')}
function leOpen(id){ldOpen(id)}
function leGoDash(){LD.seg='dash';go('leads')}

/* red / yellow marks on the lead rows that are on the screen */
function leCls(id){const a=leFind(id);return a?(leRed(a)?' le-red':' le-new'):''}
function leTag(id){const a=leFind(id);if(!a)return '';return leRed(a)?`<span class="le-chip red">Not called · ${leMin(leAge(a))}</span>`:`<span class="le-chip new">Call now · ${leMin(leAge(a))}</span>`}
function leMarkRows(){document.querySelectorAll('[data-lid]').forEach(r=>{const id=r.getAttribute('data-lid'),a=leFind(id);
 r.classList.remove('le-red','le-new');if(a)r.classList.add(leRed(a)?'le-red':'le-new');
 const t=r.querySelector('.le-tg');if(t)t.innerHTML=leTag(id)})}

/* ---------------- the beep ---------------- */
function leCtx(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!LE.ctx)LE.ctx=new C();return LE.ctx}catch(e){return null}}
function leTone(c,f,t0,d,v){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+0.05)}
function leBeep(kind){if(!LE.snd)return;const c=leCtx();try{
  if(navigator.vibrate)navigator.vibrate(kind=='red'?[250,100,250,100,250]:[200,100,200]);
  if(!c)return;if(c.state==='suspended')c.resume().catch(()=>{});const t=c.currentTime+0.03;
  if(kind=='red'){[0,0.28,0.56,0.84].forEach((o,i)=>leTone(c,i%2?660:990,t+o,0.22,0.5))}else{leTone(c,880,t,0.18,0.35);leTone(c,1175,t+0.22,0.28,0.35)}}catch(e){}}
function leSoundOn(){LE.snd=true;leLs(leKey('snd'),'1');const c=leCtx();if(c&&c.state==='suspended')c.resume().catch(()=>{});leBeep('new');toast('Sound is ON');leCardRefresh()}
function leSoundOff(){LE.snd=false;leLs(leKey('snd'),'0');toast('Sound is OFF');leCardRefresh()}

/* ---------------- phone alerts (when the app is closed) ---------------- */
const lePushOk=()=>('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
const leIos=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const leStandalone=()=>{try{return(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}catch(e){return false}};
async function leReg(){try{return await Promise.race([navigator.serviceWorker.ready,new Promise(ok=>setTimeout(()=>ok(null),4000))])}catch(e){return null}}
function leB64(b){const s=(b+'='.repeat((4-b.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'),r=atob(s),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
/* a call to the "predictor" function: with the login token (needed to turn alerts on / off), or without (a plain "is anything waiting?") */
async function leFn(body,login){let h={'Content-Type':'application/json',apikey:CFG.key};
 if(login){const g=await sb.auth.getSession(),t=g&&g.data&&g.data.session&&g.data.session.access_token;if(!t)throw new Error('Please log in again.');h.Authorization='Bearer '+t}
 let r,j=null;try{r=await fetch(String(CFG.url).replace(/\/+$/,'')+'/functions/v1/predictor',{method:'POST',headers:h,body:JSON.stringify(body)})}catch(e){throw new Error('Could not connect. Please check your internet and try again.')}
 try{j=await r.json()}catch(e){}
 if(!r.ok||!j||j.ok===false){const e=new Error((j&&j.error)||'Something went wrong. Please try again.');e.status=r.status;throw e}
 return j}
function lePing(){leFn({action:'lead_ping'}).catch(()=>{})}
async function lePushRemoveServer(){if(!lePushOk())return;const reg=await leReg(),s=reg&&await reg.pushManager.getSubscription();if(s)await leFn({action:'lead_push_unsubscribe',endpoint:s.endpoint},true)}
/* what is the state of this phone? 'on' | 'off' | 'blocked' | 'ios' | 'none' */
async function lePushState(){
 if(leIos()&&!leStandalone())return 'ios';
 if(!lePushOk())return 'none';
 if(Notification.permission==='denied')return 'blocked';
 if(Notification.permission!=='granted'||leLs(leKey('push'))!='1')return 'off';
 const reg=await leReg();let s=null;try{s=reg?await reg.pushManager.getSubscription():null}catch(e){}
 return s?'on':'off'}
async function lePushSync(){try{
 const st=await lePushState();
 if(st=='on'){const reg=await leReg(),s=await reg.pushManager.getSubscription();await leFn({action:'lead_push_subscribe',subscription:s.toJSON()},true)}   /* quietly keeps this phone on the list */
 LE.push=st}catch(e){LE.push='off'}leCardRefresh()}
async function lePushOn(){const b=document.getElementById('le-pb'),m=document.getElementById('le-pm');if(b){b.disabled=true;b.textContent='Please wait…'}
 const fail=t=>{if(b){b.disabled=false;b.textContent='Turn on phone alerts'}if(m)m.textContent=t};
 try{
  const p=await Notification.requestPermission();
  if(p!=='granted')return fail(p==='denied'?'Alerts are blocked. Allow notifications for this website in your browser settings, then try again.':'You did not allow alerts. Tap the button again and choose Allow.');
  const [k,reg]=await Promise.all([leFn({action:'push_info'}),leReg()]);
  if(!reg)return fail('Alerts are not ready yet. Please reload the app and try again.');
  const key=leB64(k.key);let s=await reg.pushManager.getSubscription();
  if(!s){try{s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})}
   catch(e){if(e&&e.name==='InvalidStateError'){const o=await reg.pushManager.getSubscription();if(o)await o.unsubscribe();s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})}else throw e}}
  await leFn({action:'lead_push_subscribe',subscription:s.toJSON()},true);
  leLs(leKey('push'),'1');LE.push='on';toast('Phone alerts are ON ✔');leCardRefresh()
 }catch(e){fail(e&&e.name==='NotAllowedError'?'Alerts are blocked. Allow notifications for this website in your browser settings, then try again.':(e&&e.message)||'Could not turn on alerts. Please try again.')}}
async function lePushOff(){try{await lePushRemoveServer();leLs(leKey('push'),'0');LE.push='off';toast('Phone alerts are OFF')}catch(e){toast('Could not turn off alerts. Please try again.')}leCardRefresh()}

/* the small card with the two switches (Today tab of a Telecaller, Dashboard of Admin / CEO) */
function leCard(){if(LE.miss||!(leOk()||(!!me&&me.role=='hr')))return '';
 const sn=LE.snd?`<small>Sound in the app: <b>ON</b></small><div class="ldh"><button class="s" onclick="leBeep('new')">Test the sound</button><button class="s" onclick="leSoundOff()">Turn off sound</button></div>`
  :`<small>Sound in the app: <b>OFF</b>. A beep tells you when a new lead comes, while the app is open.</small><button class="a" onclick="leSoundOn()">Turn on sound</button>`;
 const P=LE.push;let ph;
 if(P=='on')ph=`<small>Phone alerts: <b>ON</b>. You get a message even when the app is closed.</small><button class="s" onclick="lePushOff()">Turn off phone alerts</button>`;
 else if(P=='ios')ph=`<small>To get phone alerts on an iPhone: tap Share in Safari, then “Add to Home Screen”, and open Dr Guide from the home screen.</small>`;
 else if(P=='none')ph=`<small>This browser cannot show phone alerts.</small>`;
 else if(P=='blocked')ph=`<small>Phone alerts are blocked. Allow notifications for this website in your browser settings, then reload the app.</small>`;
 else ph=`<small>Phone alerts: <b>OFF</b>. Turn them on to get a message when the app is closed.</small><button class="a" id="le-pb" onclick="lePushOn()">Turn on phone alerts</button><p id="le-pm" class="err" role="alert"></p>`;
 if(me.role=='hr')return `<div class="c" id="le-card"><b>Phone alerts</b><small>A message on this phone for leave and attendance requests, late warnings, holidays, and salary and incentive days.</small>${ph}</div>`;
 return `<div class="c" id="le-card"><b>Lead alerts</b><small>Every new lead should be called within 5 minutes. The same phone alerts also tell you about leave decisions, late warnings, holidays, and salary and incentive days.</small><div class="g"><div>${sn}</div><div>${ph}</div></div></div>`}
function leCardRefresh(){const e=document.getElementById('le-card');if(e){const t=document.createElement('div');t.innerHTML=leCard();if(t.firstElementChild)e.replaceWith(t.firstElementChild);else e.remove()}}

/* ---------------- Admin / CEO: the speed card on the Leads dashboard ---------------- */
function leSpeedCard(s){if(!s)return '';const red=s.red_n>0;
 return `<div class="c le-sp ${red?'bad':'good'}"><small>Speed. The target is to call every new lead within 5 minutes.</small>
 <b class="le-big ${red?'bad':'good'}">${red?`${s.red_n} lead${s.red_n==1?'':'s'} not called in 15 minutes`:'No lead is waiting too long ✔'}</b>
 ${(s.by_who||[]).map(w=>`<div class="le-who"><span>${esc(w.name)}</span><span><b>${w.n}</b> lead${w.n==1?'':'s'} · the oldest waited ${w.mins} min</span></div>`).join('')}
 ${s.waiting_n>0?`<div class="le-who"><span>Waiting for a Telecaller (nobody on duty)</span><b>${s.waiting_n}</b></div>`:''}
 ${s.bots_n>0?`<div class="le-who"><span>Possible bot leads to check</span><span><b>${s.bots_n}</b> <button class="s" onclick="LD.f.tag='Bot';LD.seg='list';LD.pg=0;go('leads')">Check</button></span></div>`:''}</div>`}

/* ---------------- Admin / CEO: On duty / Off duty ---------------- */
async function leDutyMap(){try{const r=await sb.rpc('lead_duty_list');if(r.error)return null;const m=new Map();(r.data||[]).forEach(d=>m.set(d.user_id,!!d.off));return m}catch(e){return null}}
function leDutyBtn(id,off){return `<div class="ldh" style="margin:6px 0"><span class="chip ${off?'usr-off':'usr-on'}">${off?'Off duty':'On duty'}</span><button class="s" onclick="leDutySet('${esc(id)}',${off?'false':'true'})">${off?'Switch to On duty':'Switch to Off duty'}</button></div><small>${off?'New leads are not given to this person now.':'New leads are given to this person in turn.'}</small>`}
async function leDutySet(id,off){try{await q(sb.rpc('lead_duty_set',{p_user:id,p_off:!!off}));toast(off?'Off duty ✔':'On duty ✔');ldTeam()}catch(e){toast(e.message||'Could not save. Please try again.')}}

/* ---------------- the lead page: what the student did, and "this is a real student" ---------------- */
async function leExtras(l){const box=document.getElementById('le-tl');if(!box)return;
 let tl=null;try{const r=await sb.rpc('lead_timeline',{p_lead:l.id});if(!r.error)tl=r.data||[]}catch(e){}
 const b2=document.getElementById('le-tl');if(tl===null||!b2)return;   /* SQL 35 not run yet: nothing shows */
 const bot=Array.isArray(l.tags)&&l.tags.includes('Bot');let h='';
 if(bot&&isStaff())h+=`<div class="c warn"><b>Possible bot</b><small>This lead looks like a test or fake entry: a junk name, a number with a pattern, or many forms in a few minutes. It is not given to a Telecaller. If this is a real student, tap the button.</small><button class="a" onclick="leMarkReal('${esc(l.id)}')">This is a real student</button><p id="le-mm" class="err" role="alert"></p></div>`;
 else if(bot)h+=`<div class="c warn"><small>This lead is marked as a possible bot. Admin will check it.</small></div>`;
 h+=`<div class="c"><b>What the student did</b>${tl.length?tl.map(e=>`<div class="act"><small>${esc(dtm(e.at))} · ${esc(e.source)}</small><br><b>${esc(LEV[e.event]||e.event)}</b>${e.detail?` <small>· ${esc(e.detail)}</small>`:''}</div>`).join(''):'<small>Nothing yet.</small>'}</div>`;
 b2.innerHTML=h}
async function leMarkReal(id){const m=document.getElementById('le-mm');if(m)m.textContent='';
 try{await q(sb.rpc('lead_mark_real',{p_lead:id}));toast('Marked as a real student ✔');ldOpen(id)}catch(e){if(m)m.textContent=e.message||'Could not save. Please try again.'}}

/* a tap on a phone alert: open the Leads of the app */
if('serviceWorker' in navigator){navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.go==='hr'){hrAlOpen(e.data.g);return}if(e.data&&e.data.go==='leads'&&leOk()){if(me.role=='telecaller')go('today');else{LD.seg='dash';go('leads')}setTimeout(lePoll,300)}});
 if(navigator.serviceWorker.startMessages)navigator.serviceWorker.startMessages()}
