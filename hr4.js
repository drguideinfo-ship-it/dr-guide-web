/* Update 33 - Birthdays (needs SQL 58): who has the nearest birthday, staff and the students we admitted. Admin / CEO / HR. */
let BDX={list:[],miss:null,f:'all',n:60};
NT.hr.bday=NT.admin.bday=NT.ceo.bday=bdPage;
const bdWa=p=>{const d=String(p||'').replace(/\D/g,'').slice(-10);return d.length==10?d:''};
async function bdPage(){
 try{const [l,m]=await Promise.all([ar('birthdays_upcoming',{p_days:BDX.n}),ar('birthdays_missing')]);BDX.list=l||[];BDX.miss=m}
 catch(e){if(hrMissing(e)||e.need){page(need(58),tabsFor(),TAB);return}throw e}
 bdDraw()}
function bdLabel(d){return d==0?'Today 🎂':d==1?'Tomorrow':'In '+d+' days'}
function bdDraw(){const L=BDX.list.filter(x=>BDX.f=='all'||x.kind==BDX.f),m=BDX.miss||{};
 const t=L.filter(x=>x.days_until==0).length,w=L.filter(x=>x.days_until<=7).length;
 page(`<h3>Birthdays</h3><div class="g">${card('Today',t)}${card('Next 7 days',w)}${card('Next '+BDX.n+' days',L.length)}</div>
 <div class="atseg">${[['all','All'],['student','Students'],['staff','Staff']].map(x=>`<button class="${BDX.f==x[0]?'a':'s'}" onclick="BDX.f='${x[0]}';bdDraw()">${x[1]}</button>`).join('')}</div>
 ${(m.students||m.staff)?`<div class="c"><small>No date of birth yet: <b>${m.students||0}</b> admitted student${m.students==1?'':'s'}${HR_CAN_STAFF()?' and <b>'+(m.staff||0)+'</b> staff':''}. Add it so nobody is missed: Students → open the student → Date of birth${HR_CAN_STAFF()?'; Staff → open the person → Date of birth':''}.</small></div>`:''}
 ${L.length?L.map(x=>{const wa=bdWa(x.phone);return `<div class="c"><b>${esc(x.name)}</b> <span class="chip">${x.kind=='staff'?'Staff':'Student'}</span> <span class="chip ${x.days_until==0?'a-late':'a-off'}">${bdLabel(x.days_until)}</span>
  <small>Turns ${x.turning} on ${esc(dlong(x.next_date))}${x.college?' · '+esc(x.college):''}${x.phone?' · '+esc(x.phone):''}</small>
  ${x.phone?`<a class="s" href="tel:${esc(String(x.phone).replace(/[^\d+]/g,''))}" style="display:inline-block;padding:6px 12px;margin:4px 6px 0 0;border-radius:8px;text-decoration:none">Call</a>`:''}${wa?`<a class="s" href="https://wa.me/91${wa}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 12px;margin-top:4px;border-radius:8px;text-decoration:none">WhatsApp</a>`:''}</div>`}).join(''):'<div class="c"><small>No birthday in the next '+BDX.n+' days.</small></div>'}
 ${BDX.n<180?`<button class="s" onclick="BDX.n=365;bdPage()">Show the whole year</button>`:''}`,tabsFor(),TAB)}
const HR_CAN_STAFF=()=>me&&(me.role=='admin'||me.role=='ceo'||me.role=='hr');
