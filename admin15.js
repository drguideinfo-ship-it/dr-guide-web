/* Update 15
   1. The COURSE of every student is shown under the student name in the student lists (no SQL file needed).
   2. A WELCOME pop-up after every fresh login: Student, Agent and Dealer only (Admin and CEO get none).
      It is shown after typing the password, not when the app is opened again with the login still saved. */

/* ---------------- 1. the course under the student name ---------------- */
let CRSM=new Map(),CRT=0;
/* admission id -> course name. Read once and kept for 30 seconds. If it cannot be read, the lists still work, only without the course line. */
async function crsLoad(){if(CRSM.size&&Date.now()-CRT<30000)return;
 try{const r=await qAll(()=>sb.from('admissions').select('id,courses(name)').order('id'));
  CRSM=new Map(r.map(x=>[x.id,(x.courses&&x.courses.name)||'']));CRT=Date.now()}
 catch(e){console.warn('Course names could not be read',e)}}
const crsOf=id=>CRSM.get(id)||'';
const crsLine=c=>c?`<small class="crs">${esc(c)}</small>`:'';
function crsReset(){CRSM=new Map();CRT=0}
/* Students tab (Admin): the courses of one student, taken from the list that tab already holds */
function crsOfStudent(sid){const s=[];(typeof ROWS!='undefined'&&ROWS||[]).forEach(r=>{if(r.student_id==sid&&r.course_name&&!s.includes(r.course_name))s.push(r.course_name)});return s.join(' / ')}

/* ---------------- 2. welcome pop-up ---------------- */
const WEL_GROW=[
 'Every student you guide today is a family you help tomorrow.',
 'Steady effort builds a strong name. Keep going.',
 'Small steps every day turn into big results.',
 'Trust is your biggest asset, and you build it with every student.',
 'Great counsellors grow one honest conversation at a time.',
 'Keep learning and keep helping. Your work will grow with you.'];
/* the name to greet: skips initials and short titles ("K", "M.", "Dr"), writes ANJOOM as Anjoom */
function welName(full){
 const p=String(full||'').trim().split(/\s+/).map(x=>x.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'')).filter(Boolean);
 if(!p.length)return '';
 const w=p.find(x=>x.length>2)||p[0];
 return (w===w.toUpperCase()||w===w.toLowerCase())?w.charAt(0).toUpperCase()+w.slice(1).toLowerCase():w}
const welHi=d=>{const h=(d||new Date()).getHours();return h>=5&&h<12?'Good morning':h>=12&&h<17?'Good afternoon':'Good evening'};
/* what each role sees; Admin and CEO get nothing (null) */
function welText(role,full,d,pick){
 const n=welName(full);
 if(role=='student')return{big:n?'Hello, '+n:'Hello',line:welHi(d)+'. We are glad to see you again.',sub:'Your admission, fees and updates are all here.'};
 if(role=='agent')return{big:n?'Hello, '+n:'Hello',line:WEL_GROW[(pick==null?Math.floor(Math.random()*WEL_GROW.length):pick)%WEL_GROW.length],sub:''};
 if(role=='dealer')return{big:n?'Welcome, '+n:'Welcome',line:'It is a pleasure to have you with us.',sub:''};
 return null}
const WEL_CSS=`
.wl-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(23,10,46,.62)}
.wl-cd{width:min(360px,100%);background:var(--n);color:#fff;border-radius:18px;padding:28px 26px 24px;box-shadow:0 18px 50px rgba(0,0,0,.35);animation:wlIn .3s ease-out}
.wl-cd img{display:block;width:40px;height:40px;border-radius:10px;margin-bottom:18px}
.wl-cd svg{display:block;margin-bottom:16px}
.wl-cd h2{margin:0 0 10px;font-size:27px;line-height:1.15;font-weight:700}
.wl-cd p{margin:0;font-size:15px;line-height:1.55;color:rgba(255,255,255,.84)}
.wl-cd p+p{margin-top:8px;color:rgba(255,255,255,.62);font-size:14px}
.wl-cd .wl-ln{width:36px;height:2px;background:var(--y);margin:0 0 18px}
.wl-cd button{width:100%;margin-top:24px;padding:12px;font-size:15px}
.wl-dealer.wl-cd{padding:40px 28px 28px}
.wl-dealer.wl-cd h2{font-size:24px;font-weight:600;letter-spacing:.2px}
@keyframes wlIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.wl-cd{animation:none}}`;
const WEL_UP='<svg width="64" height="26" viewBox="0 0 64 26" fill="none" aria-hidden="true"><path d="M2 22L16 14L26 18L42 7L62 3" stroke="#22C7D6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function welHide(){const o=document.getElementById('wl-ov');if(o)o.remove();document.removeEventListener('keydown',welKey,true)}
function welKey(e){if(e.key=='Escape'){e.preventDefault();welHide()}else if(e.key=='Tab'){e.preventDefault();const b=document.getElementById('wl-bt');if(b)b.focus()}}
function welShow(){
 if(typeof me=='undefined'||!me||me.status=='inactive')return;
 const t=welText(me.role,me.full_name);if(!t)return;
 welHide();
 if(!document.getElementById('wl-css')){const s=document.createElement('style');s.id='wl-css';s.textContent=WEL_CSS;document.head.appendChild(s)}
 const o=document.createElement('div');o.id='wl-ov';o.className='wl-ov';
 const art=me.role=='agent'?WEL_UP:me.role=='dealer'?'<div class="wl-ln"></div>':'<img src="icon.svg" alt="">';
 o.innerHTML=`<div class="wl-cd wl-${me.role}" role="dialog" aria-modal="true" aria-labelledby="wl-h" aria-describedby="wl-t">${art}<h2 id="wl-h">${esc(t.big)}</h2><p id="wl-t">${esc(t.line)}</p>${t.sub?`<p>${esc(t.sub)}</p>`:''}<button class="a" id="wl-bt" type="button">Continue</button></div>`;
 o.addEventListener('click',e=>{if(e.target===o)welHide()});
 o.querySelector('#wl-bt').addEventListener('click',welHide);
 document.body.appendChild(o);
 document.addEventListener('keydown',welKey,true);
 try{o.querySelector('#wl-bt').focus({preventScroll:true})}catch(e){}}
