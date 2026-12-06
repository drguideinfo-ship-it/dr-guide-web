/* Update 46 - Office > Documents (needs SQL 94)
   Admission Confirmation Letter, Student Fee Receipt, Agent Payment Voucher, Agent Statement.
   Admin, CEO and HR create them (pick a student / payment from the app, or type everything by hand). Every document is saved with a number that never repeats
   and can be downloaded again from the history. An agent sees only his OWN vouchers and statement (tab "My vouchers", read-only).
   The PDF is made right here in the phone / browser (A4, no outside service), like the salary slip. */
const OD={k:'admission',mode:'app',q:'',hits:null,f:{},rows:[],svc:{},hist:[],docs:{},last:null,cols:null,agents:null,presets:null,busy:0,msg:'',ag:'',mine:null};
NT.hr.odoc=NT.admin.odoc=NT.ceo.odoc=odPage;NT.agent.mydoc=odMine;
const OD_KINDS=[['admission','Admission letters'],['receipt','Fee receipts'],['agent_voucher','Agent vouchers'],['agent_statement','Agent statements'],['all','History']];
const OD_NAME={admission:'Admission letter',receipt:'Fee receipt',agent_voucher:'Agent payment voucher',agent_statement:'Agent statement'};
const OD_SVC=[['visit','Campus visit','Visit the campus before you decide. Arranged by Dr Guide.'],['loan','Education loan assistance','Guidance and document support for your education loan.'],['inst','Fee instalments','Help to pay the fees in instalments, where the college allows it.'],['app','Dr Guide App access','Follow your fees, documents and updates in the app.'],['docs','Document support','Help to prepare and submit your documents.'],['notes','Free study notes','Free study notes from Dr Guide.'],['counsel','Career counselling','Career guidance and help to choose the right college and course.'],['receipt','Fee receipts and tracking','Fee receipts and payment tracking in the Dr Guide App.'],['place','Placement support','Support with placement after your course.']];
const OD_PHONE='82817 52595',OD_WA='82817 52595',OD_WEB='drguides.in';
const odMissing=e=>/PGRST202|42883|schema cache|does not exist|Could not find/i.test(String((e&&(e.code||''))+' '+(e&&e.message||'')));
const odCall=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error){if(odMissing(r.error))throw Object.assign(new Error('NEED94'),{need:94});throw r.error}return r.data};
const odErr=e=>e&&e.need?'This needs SQL file 94. Ask the Admin to run it once in Supabase.':isNet(e)?NETMSG:((e&&e.message)||'Something went wrong. Please try again.');
const odD=d=>d?new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'';
const odM=n=>'Rs. '+Number(Math.round((+n||0)*100)/100).toLocaleString('en-IN');
const odNum=v=>{const s=String(v==null?'':v).replace(/[₹,\s]/g,'');return /^\d{1,9}(\.\d{1,2})?$/.test(s)?+s:null};

/* ---------------- amount in words (Indian style) ---------------- */
function odWords(n){n=Math.round(+n||0);if(n<=0)return 'Zero';const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
 const t=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:''),h=x=>(x>99?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?t(x%100):'');
 let s='';const cr=Math.floor(n/1e7);n%=1e7;const lk=Math.floor(n/1e5);n%=1e5;const th=Math.floor(n/1e3);n%=1e3;
 if(cr)s+=h(cr)+' Crore ';if(lk)s+=h(lk)+' Lakh ';if(th)s+=h(th)+' Thousand ';if(n)s+=h(n);return s.trim()}

/* ---------------- PDF engine (A4, Helvetica, no outside service) ---------------- */
const OD_HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const OD_BW=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const odAscii=s=>String(s==null?'':s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/₹/g,'Rs. ').replace(/[·•]/g,'|').replace(/[^\x20-\x7e]/g,'?');
const odPE=s=>odAscii(s).replace(/[\\()]/g,'\\$&');
const odW=(s,z,b)=>{let w=0;const T=b?OD_BW:OD_HW;for(const c of odAscii(s)){const i=c.charCodeAt(0)-32;w+=T[i]!=null?T[i]:556}return w*z/1000};
function odWrap(s,mw,z,b){const out=[];String(s==null?'':s).split(/\r?\n/).forEach(par=>{let line='';par.split(/\s+/).filter(Boolean).forEach(w=>{const t=line?line+' '+w:w;if(odW(t,z,b)<=mw||!line)line=t;else{out.push(line);line=w}});out.push(line)});return out}
const OD_N=[.294,.18,.514],OD_Y=[.133,.78,.839],OD_G=[.42,.45,.52],OD_L=[.957,.965,.984],OD_K=[.12,.14,.2],OD_W=[1,1,1];
function odDoc(hdr,hasLogo){const pages=[];let P=null;
 const c3=c=>c.map(v=>(+v).toFixed(3)).join(' ');
 const mk=()=>{const o=[];P={o,y:735,
  T(x,y,t,z,b,al,col){t=String(t==null?'':t);if(al=='r')x-=odW(t,z,b);else if(al=='c')x-=odW(t,z,b)/2;o.push(`BT ${c3(col||OD_K)} rg /F${b?2:1} ${z} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${odPE(t)}) Tj ET`)},
  R(x,y,w,h,col){o.push(`${c3(col)} rg ${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`)},
  S(x,y,w,h,col,lw){o.push(`${c3(col)} RG ${lw||.8} w ${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`)},
  L(x1,y1,x2,y2,col,lw){o.push(`${c3(col||OD_N)} RG ${lw||.6} w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`)}};
  pages.push(P);
  /* letterhead */
  if(hasLogo)o.push('q 50 0 0 50 40 772 cm /Im1 Do Q');
  P.T(hasLogo?100:40,803,hdr.name||'Dr Guide',19,1,'l',OD_N);
  const al=odWrap(hdr.addr||'',300,8.5,0).slice(0,2);al.forEach((l,i)=>P.T(hasLogo?100:40,789-i*11,l,8.5,0,'l',OD_G));
  P.T(555,806,'Phone: '+OD_PHONE,8.5,0,'r',OD_G);P.T(555,794,'WhatsApp: '+OD_WA,8.5,0,'r',OD_G);P.T(555,782,OD_WEB,8.5,1,'r',OD_N);
  P.R(40,761,515,1,OD_N);P.R(40,759.5,120,4,OD_Y);P.y=735;return P};
 const fin=()=>{const n=pages.length;pages.forEach((p,i)=>{p.L(40,52,555,52,OD_N,.6);p.T(40,40,'Dr Guide  |  Phone '+OD_PHONE+'  |  WhatsApp '+OD_WA+'  |  '+OD_WEB,7.5,0,'l',OD_G);p.T(555,40,'Page '+(i+1)+' of '+n,7.5,0,'r',OD_G)});return pages.map(p=>p.o)};
 return {mk,fin,cur:()=>P,np:mk}}
function odPdfBytes(pageOps,logo){const enc=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255),parts=[],off={};let len=0;const push=u=>{parts.push(u);len+=u.length};
 const add=(n,body)=>{off[n]=len;push(enc(n+' 0 obj\n'));(Array.isArray(body)?body:[body]).forEach(b=>push(typeof b=='string'?enc(b):b));push(enc('\nendobj\n'))};
 const base=logo?6:5,np=pageOps.length,kids=pageOps.map((_,i)=>(base+i*2)+' 0 R').join(' ');
 push(enc('%PDF-1.4\n'));
 add(1,'<< /Type /Catalog /Pages 2 0 R >>');add(2,'<< /Type /Pages /Kids ['+kids+'] /Count '+np+' >>');
 add(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');add(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 if(logo)add(5,['<< /Type /XObject /Subtype /Image /Width '+logo.w+' /Height '+logo.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+logo.u.length+' >>\nstream\n',logo.u,'\nendstream']);
 pageOps.forEach((ops,i)=>{const c=ops.join('\n'),pn=base+i*2;
  add(pn,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>'+(logo?' /XObject << /Im1 5 0 R >>':'')+' >> /Contents '+(pn+1)+' 0 R >>');
  add(pn+1,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream')});
 const total=base+np*2,x=len;let xr='xref\n0 '+total+'\n0000000000 65535 f \n';for(let i=1;i<total;i++)xr+=String(off[i]).padStart(10,'0')+' 00000 n \n';
 push(enc(xr+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF'));
 const out=new Uint8Array(len);let p=0;parts.forEach(u=>{out.set(u,p);p+=u.length});return out}
let OD_LOGO;
async function odLogo(){if(OD_LOGO!==undefined)return OD_LOGO;
 try{const im=new Image();im.src='icon-512.png';await im.decode();const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);x.drawImage(im,0,0,256,256);
  const b=atob(c.toDataURL('image/jpeg',.95).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);OD_LOGO={u,w:256,h:256}}catch(e){OD_LOGO=null}return OD_LOGO}

/* small drawing helpers shared by the four documents */
function odTitle(P,t,sub,y){P.T(297.5,y,t,17,1,'c',OD_N);P.R(237.5,y-9,120,3,OD_Y);if(sub)P.T(297.5,y-24,sub,8.5,0,'c',OD_G)}
function odPara(P,x,y,w,t,z,b,lead,col){odWrap(t,w,z,b).forEach(l=>{P.T(x,y,l,z,b,'l',col||OD_K);y-=lead});return y}
function odSign(P,y,label,left){const x=left?40:380;P.L(x,y,x+175,y,OD_N,.8);P.T(x,y-13,label,10,1,'l',OD_N);return y-26}
function odKV(P,x,y,w,pairs,cols){const cw=w/cols;let r=0;pairs.forEach((kv,i)=>{const cx=x+(i%cols)*cw,cy=y-Math.floor(i/cols)*32;P.T(cx,cy,kv[0],8,0,'l',OD_G);const ls=odWrap(kv[1]||'-',cw-12,10.5,1).slice(0,2);ls.forEach((l,j)=>P.T(cx,cy-13-j*12,l,10.5,1,'l',OD_N));r=Math.floor(i/cols)+1});return y-r*32}
function odNotice(P,y,txt){const ls=odWrap(txt,483,8.6,1),h=ls.length*11.6+30;P.R(40,y-h,515,h,[1,.984,.86]);P.S(40,y-h,515,h,OD_Y,1.6);P.T(52,y-17,'IMPORTANT NOTICE',9,1,'l',OD_N);ls.forEach((l,i)=>P.T(52,y-31-i*11.6,l,8.6,1,'l',OD_K));return y-h-12}

/* ---------------- the four documents ---------------- */
function odBuildAdmission(D,d){const P=D.mk(),R=d.rows||[];
 P.T(40,735,'Ref No: '+(d.doc_no||''),10,1,'l',OD_N);P.T(555,735,'Date: '+odD(d.date),10,1,'r',OD_N);
 odTitle(P,'ADMISSION CONFIRMATION LETTER','Admission processed through Dr Guide, subject to college/university confirmation.',698);
 let y=655;P.T(40,y,'Dear '+(d.student_name||'Student')+',',11,1,'l',OD_N);y-=20;
 y=odPara(P,40,y,515,'We are pleased to confirm that your admission for the academic year '+(d.ay||'')+' has been processed through Dr Guide for the programme given below. The admission is subject to confirmation by the college / university.',10,0,14.5)-6;
 const kv=[['Student name',d.student_name],[(d.rel||'S/o')+' (parent / guardian)',d.father],['College',d.college],['Course',d.course],['Academic year',d.ay],['Duration',d.duration]];
 const bh=Math.ceil(kv.length/2)*32+14;P.R(40,y-bh,515,bh,OD_L);P.R(40,y-bh,3,bh,OD_N);odKV(P,56,y-20,490,kv,2);y-=bh+16;
 const rh=R.length>7?18:21;P.R(40,y-22,515,22,OD_N);P.T(52,y-15,'Fee details',10,1,'l',OD_W);P.T(543,y-15,'Amount',10,1,'r',OD_W);y-=22;let tot=0;
 R.forEach((r,i)=>{tot+=(+r.a||0);if(i%2==0)P.R(40,y-rh,515,rh,OD_L);P.T(52,y-rh+6.5,r.l||'',9.5,0,'l',OD_K);P.T(543,y-rh+6.5,odM(r.a),9.5,0,'r',OD_K);y-=rh});
 P.R(40,y-24,515,24,OD_Y);P.T(52,y-16,'Total',10.5,1,'l',OD_N);P.T(543,y-16,odM(tot),11,1,'r',OD_N);y-=24+16;
 if(y<290){D.np();const Q=D.cur();y=735}
 const Q=D.cur();Q.T(40,y,'Payment and refund terms',10,1,'l',OD_N);y-=15;
 ['All fees are paid directly to the college account.','Refunds follow the college / university rules.','Dr Guide is not responsible for fee changes made by the college.','The fees shown are as per the college fee structure at the time of this letter.'].forEach(t=>{Q.R(42,y+2.5,3,3,OD_Y);y=odPara(Q,52,y,500,t,9,0,12.5)-1});
 odSign(Q,Math.min(y-34,150),'Authorised Signatory');Q.T(380,Math.min(y-34,150)-26,'For Dr Guide',9,0,'l',OD_G);
 const sv=(d.services||[]).map(k=>OD_SVC.find(s=>s[0]==k)).filter(Boolean);
 if(sv.length){let S=D.np();odTitle(S,'SERVICES INCLUDED WITH YOUR ADMISSION','Provided by Dr Guide as part of its admission support.',735);let z=670;
  sv.forEach(s=>{if(z<110){S=D.np();odTitle(S,'SERVICES INCLUDED WITH YOUR ADMISSION (continued)','',735);z=690}S.R(40,z-30,515,42,OD_L);S.R(40,z-30,3,42,OD_Y);S.T(56,z-4,s[1],11,1,'l',OD_N);S.T(56,z-20,s[2],9,0,'l',OD_G);z-=52});
  S.T(40,Math.min(z-10,160),'Student: '+(d.student_name||'')+'   |   Ref No: '+(d.doc_no||''),8.5,0,'l',OD_G)}}
function odBuildReceipt(D,d){const P=D.mk();
 P.T(40,735,'Receipt No: '+(d.doc_no||''),10,1,'l',OD_N);P.T(555,735,'Date: '+odD(d.date),10,1,'r',OD_N);
 odTitle(P,'FEE RECEIPT','Acknowledgement of a fee payment. This is not the college\'s official fee receipt.',698);
 let y=650;P.R(40,y-62,515,62,OD_N);P.T(56,y-20,'Amount received',9,0,'l',[.78,.82,.93]);P.T(56,y-46,odM(d.amount),24,1,'l',OD_Y);
 const w=odWrap('Rupees '+odWords(d.amount)+' only',250,9,0);w.slice(0,2).forEach((l,i)=>P.T(539,y-26-i*12,l,9,0,'r',OD_W));y-=62+22;
 const paidTo=d.paid_to=='college'?'Directly to the college':'Through Dr Guide';
 const kv=[['Student name',d.student_name],['S/o / D/o',d.father],['College',d.college],['Course',d.course],['Fee paid for',d.fee_for],['Payment date',odD(d.pay_date)],['Mode of payment',d.mode],[d.mode=='Cash'?'Reference':'UPI transaction ID (UTR) / reference',d.mode=='Cash'?(d.utr||'Cash'):d.utr],['Paid',paidTo]];
 y=odKV(P,40,y,515,kv,2)-4;if(d.note)y=odPara(P,40,y,515,'Note: '+d.note,9.5,0,13)-6;y-=6;
 y=odNotice(P,y,'This is NOT the college\'s official fee receipt. Dr Guide issues it only as a witness / acknowledgement for its students. For payments made directly to the college, the student must keep his / her own UPI transaction ID or payment proof. Dr Guide holds no liability if the college later says it did not receive a direct payment.');
 const sy=Math.min(y-40,160);odSign(P,sy,'Authorised Signatory');P.T(380,sy-26,'For Dr Guide',9,0,'l',OD_G)}
function odBuildVoucher(D,d){const P=D.mk();
 P.T(40,735,'Voucher No: '+(d.doc_no||''),10,1,'l',OD_N);P.T(555,735,'Date: '+odD(d.date),10,1,'r',OD_N);
 odTitle(P,'PAYMENT VOUCHER','Payment made by Dr Guide to its agent',698);
 let y=650;P.R(40,y-62,515,62,OD_N);P.T(56,y-20,'Amount paid',9,0,'l',[.78,.82,.93]);P.T(56,y-46,odM(d.amount),24,1,'l',OD_Y);
 odWrap('Rupees '+odWords(d.amount)+' only',250,9,0).slice(0,2).forEach((l,i)=>P.T(539,y-26-i*12,l,9,0,'r',OD_W));y-=62+22;
 const kv=[['Agent name',d.agent_name],['Payment date',odD(d.pay_date)],['Student name',d.student_name],['Course',d.course],['College',d.college],['Mode of payment',d.mode],[d.mode=='Cash'?'Reference':'UPI transaction ID (UTR) / reference',d.mode=='Cash'?(d.utr||'Cash'):d.utr],['Paid by','Dr Guide']];
 y=odKV(P,40,y,515,kv,2)-4;if(d.note)y=odPara(P,40,y,515,'Note: '+d.note,9.5,0,13)-6;
 y=odPara(P,40,y-8,515,'The agent confirms that the amount above has been received from Dr Guide as service charge for the student named above.',9.5,0,13.5);
 const sy=Math.min(y-70,190);odSign(P,sy,'Received by (Agent)',true);odSign(P,sy,'Authorised Signatory');P.T(40,sy-26,d.agent_name||'',9,0,'l',OD_G);P.T(380,sy-26,'For Dr Guide',9,0,'l',OD_G)}
function odBuildStatement(D,d){let P=D.mk();const R=d.rows||[];
 P.T(40,735,'Statement No: '+(d.doc_no||'-'),10,1,'l',OD_N);P.T(555,735,'As on: '+odD(d.date),10,1,'r',OD_N);
 odTitle(P,'AGENT STATEMENT','Service charge of the students admitted through the agent',698);
 P.T(40,655,'Agent',8,0,'l',OD_G);P.T(40,641,d.agent_name||'',12,1,'l',OD_N);if(d.agent_phone)P.T(555,641,d.agent_phone,10,0,'r',OD_G);
 const cx=[40,66,176,350,426,490],hd=(Q,y)=>{Q.R(40,y-22,515,22,OD_N);[['#',0,'l'],['Student',1,'l'],['College / course',2,'l'],['Service charge',3,'r'],['Paid',4,'r'],['Pending',5,'r']].forEach(h=>Q.T(h[2]=='r'?cx[h[1]]+(h[1]==5?65:h[1]==3?70:60):cx[h[1]]+(h[1]==0?6:4),y-15,h[0],8.5,1,h[2],OD_W));return y-22};
 let y=hd(P,622),tc=0,tp=0;
 R.forEach((r,i)=>{const cl=odWrap((r.college||'')+(r.course?' - '+r.course:''),168,7.5,0).slice(0,2),nl=odWrap(r.student_name||'',106,8.5,1).slice(0,2),h=Math.max(cl.length,nl.length)*10+12;
  if(y-h<75){P=D.np();y=hd(P,735)}
  if(i%2==0)P.R(40,y-h,515,h,OD_L);P.T(46,y-h/2-3,String(i+1),8.5,0,'l',OD_K);nl.forEach((l,j)=>P.T(cx[1]+4,y-13-j*10,l,8.5,1,'l',OD_K));cl.forEach((l,j)=>P.T(cx[2]+4,y-13-j*10,l,7.5,0,'l',OD_K));
  const m=(+r.committed||0),pd=(+r.paid||0);tc+=m;tp+=pd;
  P.T(cx[3]+70,y-h/2-3,odM(m),8.5,0,'r',OD_K);P.T(cx[4]+60,y-h/2-3,odM(pd),8.5,0,'r',OD_K);P.T(cx[5]+65,y-h/2-3,odM(m-pd),8.5,1,'r',OD_N);y-=h});
 if(y<110){P=D.np();y=735}
 P.R(40,y-26,515,26,OD_Y);P.T(46,y-17,'Total ('+R.length+' student'+(R.length==1?'':'s')+')',10,1,'l',OD_N);P.T(cx[3]+70,y-17,odM(tc),9,1,'r',OD_N);P.T(cx[4]+60,y-17,odM(tp),9,1,'r',OD_N);P.T(cx[5]+65,y-17,odM(tc-tp),9.5,1,'r',OD_N);y-=26+16;
 if(!R.length)P.T(40,y,'No students yet.',10,0,'l',OD_G);
 odPara(P,40,y,515,'Service charge = the amount agreed with the agent. Paid = payments made by Dr Guide and verified. Pending = service charge minus paid.',8.5,0,12,OD_G)}
async function odPdf(doc){const d=doc.data||{},hdr=d.hdr||await odHdr(),logo=await odLogo(),D=odDoc(hdr,!!logo);
 ({admission:odBuildAdmission,receipt:odBuildReceipt,agent_voucher:odBuildVoucher,agent_statement:odBuildStatement}[doc.kind])(D,d);
 const bytes=odPdfBytes(D.fin(),logo),no=String(d.doc_no||doc.kind).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');
 return{blob:new Blob([bytes],{type:'application/pdf'}),name:'Dr Guide-'+(OD_NAME[doc.kind]||'document').replace(/\s+/g,'-')+'-'+no+'.pdf'}}
const odHdr=async()=>{try{const c=await pyCfgLoad();return{name:c.company_name||'Dr Guide',addr:c.company_address||''}}catch(e){return{name:'Dr Guide',addr:''}}};
function odSave(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function odDl(id){const doc=OD.docs[id];if(!doc)return;try{const f=await odPdf(doc);odSave(f.blob,f.name);toast('PDF downloaded ✔')}catch(e){toast(odErr(e))}}
async function odWa(id){const doc=OD.docs[id];if(!doc)return;try{const f=await odPdf(doc),file=new File([f.blob],f.name,{type:'application/pdf'}),d=doc.data||{},
  txt=(OD_NAME[doc.kind]||'Document')+' from Dr Guide'+(d.student_name?' - '+d.student_name:d.agent_name?' - '+d.agent_name:'')+(d.doc_no?'. Ref '+d.doc_no:'')+'.';
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:OD_NAME[doc.kind],text:txt});return}catch(e){if(e&&e.name=='AbortError')return}}
  odSave(f.blob,f.name);const ph=String(d.phone||d.agent_phone||'').replace(/\D/g,''),num=ph.length==10?'91'+ph:ph.length>=11?ph:'';
  window.open('https://wa.me/'+num+'?text='+encodeURIComponent(txt+' (Please attach the downloaded PDF.)'),'_blank');toast('PDF downloaded. Attach it in WhatsApp.')}catch(e){toast(odErr(e))}}

/* ---------------- screens ---------------- */
const odI=(k,label,o)=>{o=o||{};return `<div${o.wide?' style="grid-column:1/-1"':''}><label for="od_${k}">${label}</label><input id="od_${k}" ${o.type?`type="${o.type}"`:''} ${o.im?`inputmode="${o.im}"`:''} maxlength="${o.max||150}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.list?`list="${o.list}"`:''} value="${esc(OD.f[k]==null?'':OD.f[k])}" oninput="OD.f.${k}=this.value"></div>`};
const odS=(k,label,opts,rd)=>`<div><label for="od_${k}">${label}</label><select id="od_${k}" onchange="OD.f.${k}=this.value${rd?';odDraw()':''}">${opts.map(o=>`<option value="${esc(o[0])}"${(OD.f[k]==null?opts[0][0]:OD.f[k])==o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select></div>`;
const odFy=()=>{const y=+istToday().slice(0,4);return y+'-'+String((y+1)%100).padStart(2,'0')};/* academic year switches on 1 January: from 1 Jan 2027 it is 2027-28 */
async function odPage(){const k=OD.k=='all'?null:OD.k;try{OD.hist=await odCall('odoc_list',{p_kind:k,p_q:OD.hq||null,p_limit:60})||[]}
 catch(e){if(e.need){page(need(94),tabsFor(),TAB);return}toast(odErr(e));OD.hist=OD.hist||[]}
 OD.hist.forEach(x=>{OD.docs[x.id]={id:x.id,kind:x.kind,data:x.data}});odDraw()}
function odKind(k){OD.k=k;OD.hits=null;OD.q='';OD.hq='';OD.f={};OD.rows=[];OD.svc={};OD.last=null;OD.msg='';OD.presets=null;OD.mode=k=='all'?'app':OD.mode;odPage()}
function odMode(m){OD.mode=m;OD.hits=null;OD.f={};OD.rows=[];OD.svc={};OD.last=null;OD.presets=null;odDraw()}
function odDraw(){const k=OD.k,tabs=`<nav class="subnav" style="margin:0 0 10px">${OD_KINDS.map(x=>`<button class="${x[0]==k?'on':'s'}" onclick="odKind('${x[0]}')">${x[1]}</button>`).join('')}</nav>`;
 let create='';
 if(k!='all')create=`<div class="c"><b>${k=='admission'?'New admission letter':k=='receipt'?'New fee receipt':k=='agent_voucher'?'New agent payment voucher':'New agent statement'}</b>
  <div style="margin:8px 0"><button class="${OD.mode=='app'?'a':'s'}" onclick="odMode('app')">From the app</button> <button class="${OD.mode=='man'?'a':'s'}" onclick="odMode('man')">Type by hand</button></div>
  ${OD.mode=='app'?odPickBox():''}${odForm()}<p id="od_e" class="err" role="alert"></p>
  <button class="a" onclick="odCreate()"${OD.busy?' disabled':''}>Create</button></div>`;
 const last=OD.last?`<div class="c"><b>✔ Created: ${esc(OD.last.data.doc_no)}</b><div><button class="a" onclick="odDl('${esc(OD.last.id)}')">Download PDF</button> <button class="s" onclick="odWa('${esc(OD.last.id)}')">WhatsApp Share</button></div><small>On a phone the share button sends the PDF file directly. On a computer it downloads the PDF and opens WhatsApp - attach the file there.</small></div>`:'';
 const hist=OD.hist.length?OD.hist.map(x=>odHRow(x)).join(''):'<div class="c"><small>Nothing yet.</small></div>';
 page(`<h3>Documents</h3>${tabs}${OD.msg?`<div class="c"><small>${esc(OD.msg)}</small></div>`:''}${last}${create}
  <h3>${k=='all'?'All documents':'Saved '+(OD_KINDS.find(z=>z[0]==k)||[0,''])[1].toLowerCase()}</h3>
  <div class="c"><input id="od_hq" placeholder="Search by name or number" value="${esc(OD.hq||'')}" oninput="OD.hq=this.value" onkeydown="if(event.key=='Enter')odPage()"> <button class="s" onclick="odPage()">Search</button></div>${hist}`,tabsFor(),TAB)}
function odHRow(x){const d=x.data||{};return `<div class="c"><div class="row"><b>${esc(x.doc_no)}</b><small>${odD(x.created_at)}</small></div><div>${esc(x.title||'')}${d.amount?' · <b>'+esc(odM(d.amount))+'</b>':''}${x.kind=='agent_statement'&&d.rows?' · '+d.rows.length+' student(s)':''}</div><small>${esc(OD_NAME[x.kind]||'')}${x.made_by?' · by '+esc(x.made_by):''}</small>
 <div><button class="s" onclick="odDl('${esc(x.id)}')">Download PDF</button> <button class="s" onclick="odWa('${esc(x.id)}')">WhatsApp Share</button></div></div>`}

/* pick from the app */
function odPickBox(){const k=OD.k;
 if(k=='agent_statement')return `<div class="g">${odAgSel()}</div>`;
 const ph=k=='admission'?'Student name, code, phone or college':k=='receipt'?'Student, college or UTR':'Agent, student or UTR';
 const ag=k=='agent_voucher'?`<div class="g">${odAgSel(1)}</div>`:'';
 return `${ag}<label for="od_q">Find</label><input id="od_q" placeholder="${ph}" value="${esc(OD.q)}" oninput="OD.q=this.value" onkeydown="if(event.key=='Enter')odFind()"> <button class="s" onclick="odFind()">Find</button>${odHits()}`}
function odAgSel(any){const L=OD.agents;if(!L){odLoadAgents();return '<div><small>Loading agents…</small></div>'}
 return `<div><label for="od_ag">Agent</label><select id="od_ag" onchange="OD.ag=this.value${any?';OD.hits=null;odFind()':''}">${any?'<option value="">All agents</option>':'<option value="">Choose the agent</option>'}${L.map(a=>`<option value="${esc(a.id)}"${OD.ag==a.id?' selected':''}>${esc(a.name)}</option>`).join('')}</select></div>`}
async function odLoadAgents(){if(OD.agLoading)return;OD.agLoading=1;try{OD.agents=await odCall('odoc_agents')||[]}catch(e){OD.agents=[];toast(odErr(e))}OD.agLoading=0;odDraw()}
async function odFind(){OD.hits=null;const k=OD.k;
 try{OD.hits=k=='admission'?await odCall('odoc_admissions',{p_q:OD.q||null}):k=='receipt'?await odCall('odoc_payments',{p_q:OD.q||null}):await odCall('odoc_agent_payments',{p_agent:OD.ag||null,p_q:OD.q||null});OD.hits=OD.hits||[]}
 catch(e){toast(odErr(e));return}odDraw()}
function odHits(){const h=OD.hits;if(h==null)return '';if(!h.length)return '<div class="c"><small>No match. You can also use "Type by hand".</small></div>';const k=OD.k;
 return h.map((x,i)=>k=='admission'?`<div class="c"><b>${esc(x.student_name)}</b> <small>${esc(x.student_code||'')}</small><div><small>${esc(x.college)} · ${esc(x.course)} · ${x.admission_year||''}</small></div><button class="s" onclick="odUse(${i})">Use this student</button></div>`
  :k=='receipt'?`<div class="c"><div class="row"><b>${esc(x.student_name)}</b><b>${inr(x.amount)}</b></div><small>${esc(x.college)} · ${esc(x.fee_label)} · ${odD(x.pay_date)} · ${esc(x.method||'')}${x.reference?' · '+esc(x.reference):''}</small><div>${x.receipt_no?`<small>Receipt ${esc(x.receipt_no)} exists.</small> <button class="s" onclick="odUse(${i})">Open it</button>`:`<button class="s" onclick="odUse(${i})">Generate receipt</button>`}</div></div>`
  :`<div class="c"><div class="row"><b>${esc(x.agent_name)}</b><b>${inr(x.amount)}</b></div><small>${esc(x.student_name)} · ${esc(x.course)} · ${odD(x.pay_date)} · ${esc(x.method||'')}${x.reference?' · '+esc(x.reference):''}</small><div>${x.voucher_no?`<small>Voucher ${esc(x.voucher_no)} exists.</small> <button class="s" onclick="odUse(${i})">Open it</button>`:`<button class="s" onclick="odUse(${i})">Make voucher</button>`}</div></div>`).join('')}
const odModeOf=m=>/upi/i.test(m||'')?'UPI':/cash/i.test(m||'')?'Cash':m?'Bank transfer':'UPI';
async function odUse(i){const x=OD.hits[i],k=OD.k;OD.pick=x;
 if(k=='admission'){OD.f={student_name:x.student_name,rel:'S/o',father:x.father_name||'',college:x.college,course:x.course,ay:(x.admission_year?x.admission_year+'-'+String((+x.admission_year+1)%100).padStart(2,'0'):odFy()),duration:x.duration_years?x.duration_years+' year'+(x.duration_years>1?'s':''):'',phone:x.phone||'',college_id:x.college_id};OD.rows=[];OD.presets=null;odDraw();odPresets(x.college_id);return}
 if(k=='receipt'){OD.f={student_name:x.student_name,father:x.father_name||'',college:x.college,course:x.course,fee_for:x.fee_label,amount:x.amount,pay_date:String(x.pay_date).slice(0,10),mode:odModeOf(x.method),utr:x.reference||'',paid_to:x.txn_type=='direct_college'?'college':'academiczz'};
  if(x.receipt_no||odModeOf(x.method)!='UPI'||x.reference){await odCreate(true);return}odDraw();document.getElementById('od_e')&&scrollTo(0,document.body.scrollHeight);return}
 OD.f={agent_name:x.agent_name,student_name:x.student_name,course:x.course,college:x.college,amount:x.amount,pay_date:String(x.pay_date).slice(0,10),mode:odModeOf(x.method),utr:x.reference||''};
 if(x.voucher_no||odModeOf(x.method)!='UPI'||x.reference){await odCreate(true);return}odDraw()}

/* forms */
function odForm(){const k=OD.k,pk=OD.mode=='app';
 if(k=='admission'){const need=pk&&!OD.f.student_name?'<small>Find a student above, or choose "Type by hand".</small>':'';
  if(need)return need;
  return `<div class="g">${odI('student_name','Student name')}${odS('rel','Relation',[['S/o','S/o (son of)'],['D/o','D/o (daughter of)']])}${odI('father','Parent / guardian name')}${odI('phone','Student phone (for WhatsApp)',{im:'tel',max:15})}${odI('college','College',{list:'od_cl'})}${odI('course','Course')}${(OD.f.ay==null&&(OD.f.ay=odFy()),odI('ay','Academic year (set automatically - change if needed)',{ph:odFy()}))}${odI('duration','Duration',{ph:'4 years'})}</div>
  <datalist id="od_cl">${(OD.cols||[]).map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist>${OD.mode=='man'&&!OD.cols?(odLoadCols(),''):''}
  ${odPresetBox()}${odRowsBox()}
  <div class="c"><b>Services (only the ticked ones are printed after the letter)</b>${OD_SVC.map(s=>`<label style="display:block;margin:6px 0"><input type="checkbox" ${OD.svc[s[0]]?'checked':''} onchange="OD.svc['${s[0]}']=this.checked"> ${esc(s[1])}</label>`).join('')}</div>`}
 if(k=='receipt')return `<div class="g">${odI('student_name','Student name')}${odI('father','S/o or D/o (optional)')}${odI('college','College')}${odI('course','Course')}${odI('fee_for','Fee paid for',{ph:'1st year tuition fee'})}${odI('amount','Amount (Rs.)',{type:'number',im:'decimal'})}${odI('pay_date','Payment date',{type:'date'})}${odS('mode','Mode',[['UPI','UPI'],['Cash','Cash'],['Bank transfer','Bank transfer']],1)}${(OD.f.mode||'UPI')=='Cash'?odI('utr','Reference (optional)'):odI('utr',(OD.f.mode||'UPI')=='UPI'?'UPI transaction ID (UTR) - required':'Bank reference (optional)')}${odS('paid_to','Paid',[['college','Directly to the college'],['academiczz','Through Dr Guide']])}${odI('phone','Student phone (for WhatsApp)',{im:'tel',max:15})}${odI('note','Note (optional)',{wide:1,max:150})}</div>`;
 if(k=='agent_voucher')return `<div class="g">${odI('agent_name','Agent name')}${odI('student_name','Student name')}${odI('course','Course')}${odI('college','College')}${odI('amount','Amount paid (Rs.)',{type:'number',im:'decimal'})}${odI('pay_date','Payment date',{type:'date'})}${odS('mode','Mode',[['UPI','UPI'],['Cash','Cash'],['Bank transfer','Bank transfer']],1)}${(OD.f.mode||'UPI')=='Cash'?odI('utr','Reference (optional)'):odI('utr',(OD.f.mode||'UPI')=='UPI'?'UPI transaction ID (UTR) - required':'Bank reference (optional)')}${odI('phone','Agent phone (for WhatsApp)',{im:'tel',max:15})}${odI('note','Note (optional)',{wide:1,max:150})}</div>`;
 /* statement */
 if(pk)return '<small>Choose the agent, then press Create. The students, service charge, amount paid and balance come from the app.</small>';
 return `<div class="g">${odI('agent_name','Agent name')}${odI('phone','Agent phone (optional)',{im:'tel',max:15})}</div>${odStRows()}`}
async function odLoadCols(){if(OD.colLoading)return;OD.colLoading=1;try{OD.cols=await odCall('odoc_colleges')||[]}catch(e){OD.cols=[]}OD.colLoading=0;odDraw()}
async function odPresets(id){if(!id)return;try{OD.presets=await odCall('odoc_fee_presets',{p_college:id})||[]}catch(e){OD.presets=[]}odDraw()}
function odPresetBox(){const P=OD.presets,cid=OD.f.college_id||((OD.cols||[]).find(c=>c.name==OD.f.college)||{}).id;
 if(!P){return cid?`<div class="c"><small>Fee table: type the rows below, or </small><button class="s" onclick="odPresets('${esc(cid)}')">load the fee presets of this college</button></div>`:'<div class="c"><small>Fee table: type the rows below by hand. (Pick the college from the list above to load its fee presets.)</small></div>'}
 if(!P.length)return '<div class="c"><small>No fee preset for this college. Type the fee rows below.</small></div>';
 const mine=P.find(p=>p.course==OD.f.course);
 return `<div class="c"><b>Fee preset (College fees tab)</b><label for="od_pc">Course</label><select id="od_pc"><option value="">Choose a course</option>${P.map((p,i)=>`<option value="${i}"${p.course==OD.f.course?' selected':''}>${esc(p.course)}</option>`).join('')}</select>
  <label style="display:block;margin:6px 0"><input type="checkbox" id="od_ph"> Include hostel fee (where the preset has it)</label><button class="s" onclick="odApplyPreset()">Fill the fee table</button>${mine?'':''}</div>`}
function odApplyPreset(){const i=document.getElementById('od_pc').value;if(i==='')return;const p=OD.presets[+i],h=document.getElementById('od_ph').checked;OD.f.course=p.course;if(!OD.f.duration)OD.f.duration=p.years+' year'+(p.years>1?'s':'');
 OD.rows=[];(p.fees||[]).forEach((a,j)=>OD.rows.push({l:'Year '+(j+1)+' tuition fee',a:a}));if(h&&p.hostel)for(let j=0;j<p.years;j++)OD.rows.push({l:'Year '+(j+1)+' hostel fee',a:p.hostel});if(p.one_time)OD.rows.push({l:'Admission / one-time fee (first year only)',a:p.one_time});odDraw()}
function odRowsBox(){const R=OD.rows;return `<div class="c"><b>Fee table (you can change any row for this letter)</b>${R.map((r,i)=>`<div class="g"><div><input value="${esc(r.l)}" maxlength="70" aria-label="Fee name" oninput="OD.rows[${i}].l=this.value"></div><div><input value="${esc(r.a)}" inputmode="decimal" aria-label="Amount" oninput="OD.rows[${i}].a=this.value;odTot()"> <button class="s" onclick="OD.rows.splice(${i},1);odDraw()" aria-label="Remove">✕</button></div></div>`).join('')}
  <button class="s" onclick="OD.rows.push({l:'',a:''});odDraw()"${R.length>=14?' disabled':''}>+ Add a row</button> <b id="od_tot" style="float:right">${odM(R.reduce((a,r)=>a+(odNum(r.a)||0),0))}</b></div>`}
function odTot(){const e=document.getElementById('od_tot');if(e)e.textContent=odM(OD.rows.reduce((a,r)=>a+(odNum(r.a)||0),0))}
function odStRows(){const R=OD.rows;return `<div class="c"><b>Students</b>${R.map((r,i)=>`<div class="g"><div><input value="${esc(r.student_name||'')}" placeholder="Student" maxlength="80" oninput="OD.rows[${i}].student_name=this.value"></div><div><input value="${esc(r.college||'')}" placeholder="College / course" maxlength="120" oninput="OD.rows[${i}].college=this.value"></div><div><input value="${esc(r.committed==null?'':r.committed)}" placeholder="Service charge" inputmode="decimal" oninput="OD.rows[${i}].committed=this.value"></div><div><input value="${esc(r.paid==null?'':r.paid)}" placeholder="Paid" inputmode="decimal" oninput="OD.rows[${i}].paid=this.value"> <button class="s" onclick="OD.rows.splice(${i},1);odDraw()" aria-label="Remove">✕</button></div></div>`).join('')}<button class="s" onclick="OD.rows.push({});odDraw()">+ Add a student</button></div>`}

/* create */
async function odCreate(quiet){if(OD.busy)return;const k=OD.k,f=OD.f,er=document.getElementById('od_e'),fail=t=>{if(er)er.textContent=t;else toast(t)};if(er)er.textContent='';
 const g=x=>String(f[x]==null?'':f[x]).trim(),today=istToday();let data,pStu=null,pAdm=null,pAg=null,pRef=null,pick=OD.mode=='app'?OD.pick:null;
 if(k=='admission'){if(!g('student_name'))return fail('Enter the student name.');if(!g('college')||!g('course'))return fail('Enter the college and the course.');
  const rows=OD.rows.filter(r=>String(r.l||'').trim()||String(r.a||'').trim());if(!rows.length)return fail('Add at least one fee row.');
  for(const r of rows){if(!String(r.l||'').trim())return fail('Every fee row needs a name.');if(odNum(r.a)==null)return fail('Check the amount in the row "'+r.l+'".')}
  if(rows.length>14)return fail('Use at most 14 fee rows.');
  data={student_name:g('student_name'),rel:g('rel')||'S/o',father:g('father'),college:g('college'),course:g('course'),ay:g('ay')||odFy(),duration:g('duration'),phone:g('phone'),rows:rows.map(r=>({l:String(r.l).trim().slice(0,70),a:odNum(r.a)})),services:OD_SVC.map(s=>s[0]).filter(s=>OD.svc[s])};
  if(pick){pStu=pick.student_id;pAdm=pick.admission_id;pAg=null}}
 else if(k=='receipt'){const a=odNum(f.amount);if(!g('student_name'))return fail('Enter the student name.');if(!g('college'))return fail('Enter the college.');if(!g('fee_for'))return fail('Enter what the fee is for.');if(!(a>0))return fail('Enter the amount (more than 0).');if(!g('pay_date'))return fail('Choose the payment date.');
  const mode=g('mode')||'UPI';if(mode=='UPI'&&!g('utr'))return fail('The UPI transaction ID (UTR) is required for a UPI payment.');
  data={student_name:g('student_name'),father:g('father'),college:g('college'),course:g('course'),fee_for:g('fee_for'),amount:a,pay_date:g('pay_date'),mode,utr:g('utr'),paid_to:g('paid_to')||'college',phone:g('phone'),note:g('note')};
  if(pick){pStu=pick.student_id;pAdm=pick.admission_id;pRef=pick.payment_id}}
 else if(k=='agent_voucher'){const a=odNum(f.amount);if(!g('agent_name'))return fail('Enter the agent name.');if(!g('student_name'))return fail('Enter the student name.');if(!(a>0))return fail('Enter the amount (more than 0).');if(!g('pay_date'))return fail('Choose the payment date.');
  const mode=g('mode')||'UPI';if(mode=='UPI'&&!g('utr'))return fail('The UPI transaction ID (UTR) is required for a UPI payment.');
  data={agent_name:g('agent_name'),student_name:g('student_name'),course:g('course'),college:g('college'),amount:a,pay_date:g('pay_date'),mode,utr:g('utr'),phone:g('phone'),note:g('note')};
  if(pick){pAg=pick.agent_id;pRef=pick.payment_id}}
 else{if(OD.mode=='app'){if(!OD.ag)return fail('Choose the agent.');try{OD.busy=1;const s=await odCall('odoc_agent_statement',{p_agent:OD.ag});OD.busy=0;if(!s||!s.agent_name)return fail('Agent not found.');data={agent_name:s.agent_name,agent_phone:s.agent_phone||'',phone:s.agent_phone||'',rows:s.rows||[]};pAg=OD.ag}catch(e){OD.busy=0;return fail(odErr(e))}}
  else{if(!g('agent_name'))return fail('Enter the agent name.');const rows=OD.rows.filter(r=>String(r.student_name||'').trim());if(!rows.length)return fail('Add at least one student.');
   for(const r of rows){if(odNum(r.committed||0)==null||odNum(r.paid||0)==null)return fail('Check the amounts of '+r.student_name+'.')}
   data={agent_name:g('agent_name'),agent_phone:g('phone'),phone:g('phone'),rows:rows.map(r=>{const m=odNum(r.committed||0),p=odNum(r.paid||0);return{student_name:String(r.student_name).trim(),college:String(r.college||'').trim(),course:'',committed:m,paid:p,pending:m-p}})}}}
 data.date=today;data.hdr=await odHdr();OD.busy=1;
 try{const r=await odCall('odoc_create',{p_kind:k,p_data:data,p_student:pStu,p_admission:pAdm,p_agent:pAg,p_ref:pRef});OD.busy=0;
  OD.docs[r.id]={id:r.id,kind:k,data:r.data};OD.last={id:r.id,data:r.data};OD.msg=r.existing?'This payment already has a document. Showing the same one (no new number).':'';
  OD.hits=null;OD.f={};OD.rows=[];OD.svc={};OD.pick=null;OD.presets=null;toast(r.existing?'Opened ✔':'Created ✔');await odPage();scrollTo(0,0)}
 catch(e){OD.busy=0;fail(odErr(e));if(quiet)odDraw()}}

/* ---------------- agent: my vouchers and statement (read-only) ---------------- */
async function odMine(){let L=[];try{L=await odCall('odoc_list',{p_kind:null,p_q:null,p_limit:100})||[]}catch(e){if(e.need){page(need(94),tabsFor(),TAB);return}toast(odErr(e))}
 L.forEach(x=>{OD.docs[x.id]={id:x.id,kind:x.kind,data:x.data}});
 page(`<h3>My vouchers and statement</h3><div class="c"><b>My statement</b><div><small>All your students: service charge, amount paid by Dr Guide and balance pending.</small></div><button class="a" onclick="odMyStatement()">Download my statement (PDF)</button></div>
  <h3>Payment vouchers</h3>${L.length?L.map(x=>odHRow(x)).join(''):'<div class="c"><small>No voucher yet. A voucher appears here each time Dr Guide pays you.</small></div>'}`,tabsFor(),TAB)}
async function odMyStatement(){try{const s=await odCall('odoc_agent_statement',{p_agent:null});if(!s||!s.agent_name){toast('No statement yet.');return}
  const id='my_'+Date.now();OD.docs[id]={id,kind:'agent_statement',data:{agent_name:s.agent_name,agent_phone:s.agent_phone||'',rows:s.rows||[],date:istToday(),doc_no:''}};await odDl(id)}catch(e){toast(odErr(e))}}
