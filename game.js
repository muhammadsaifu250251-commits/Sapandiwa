const $=id=>document.getElementById(id),C=$('c'),X=C.getContext('2d'),W=900,H=500,G=20,GY=300,MAXLEN=170,FORM_URL='',LOADK=1;
const M=[{n:'ไม้',p:6,al:.0002,lim:.07,c:'#b7791f',w:5},{n:'เหล็ก',p:14,al:.00008,lim:.12,c:'#64748b',w:5},{n:'สายเคเบิล',p:8,al:.0001,lim:.1,c:'#0d9488',w:2,cab:1},{n:'ถนน',p:5,al:.00025,lim:.08,c:'#52525b',w:9,road:1}];
const LV=[
{n:'1 ร่องตื้น',L:260,R:560,B:22000,w:360},
{n:'2 หุบเขากว้าง',L:200,R:700,B:32000,w:400},
{n:'3 งบจำกัด',L:200,R:700,B:27000,w:400},
{n:'4 เสาตอม่อ',L:160,R:760,P:[460],B:36500,w:485},
{n:'5 รถบรรทุก',L:200,R:700,B:32000,w:400,T:1},
{n:'6 ช่วงยาวไร้เสา',L:150,R:750,B:38500,w:335,T:1},
{n:'7 ข้ามช่วงยาว',L:140,R:780,P:[460],B:37000,w:500,T:1},
{n:'8 ประหยัดสุดๆ',L:220,R:680,B:26000,w:415},
{n:'9 เสาเดี่ยวช่วงกว้าง',L:80,R:820,P:[450],B:48500,w:450,T:1},
{n:'10 บอสสุดท้าย',L:100,R:800,P:[420],B:43000,w:455,T:1},
{n:'11 ช่วงกว้างไร้เสา',L:100,R:800,B:45000,w:305,T:1},
{n:'12 เสาเดี่ยวช่วงยาว',L:100,R:800,P:[450],B:38000,w:520,T:1},
{n:'13 รถหนักพิเศษ',L:200,R:700,B:32000,w:440,T:1},
{n:'14 ประหยัดมาก',L:160,R:760,P:[460],B:29000,w:485,T:1},
{n:'15 ด่านสุดท้ายจริงๆ',L:100,R:800,P:[300,600],B:41000,w:460,T:1},
{n:'โหมดอิสระ',L:160,R:760,B:Infinity,w:3,free:1}];
let lastBreak=null,lm=1,firstBreak=null,warned=0,slowT=0,peakAll=0,ld=false,HR=16,paused=false,hintI=0,lv=0,mat=0,nodes=[],beams=[],mode='build',testing=false,saved=null,car=null,drag=null,ptr=null,done=false,slow=false,acc=0,parts=[],snd=true,AC,S=[];
try{S=JSON.parse(localStorage.getItem('span')||'[]')}catch(e){}
const bf=b=>Math.max(.4,Math.min(1,Math.pow(120/b.r,1.5)));
const store=()=>{try{localStorage.setItem('span',JSON.stringify(S))}catch(e){}};
const Z=()=>{const l=LV[lv];return[[0,l.L],[l.R,W],...(l.P||[]).map(p=>[p-20,p+20])]};
const onGround=x=>Z().some(z=>x>=z[0]&&x<=z[1]);
const inCliff=(x,y)=>y>=GY&&onGround(x);
const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cost=()=>beams.reduce((s,b)=>s+Math.round(b.r)*M[b.m].p,0);
const left=()=>LV[lv].B-cost();
const fmt=n=>n===Infinity?'∞':n.toLocaleString('th-TH');
function msg(t,c){$('msg').textContent=t;$('msg').className=c||''}
function beep(f,d,t,v){if(!snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'square';o.frequency.value=f;g.gain.value=v||.04;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
function fillSel(){$('lv').innerHTML='';LV.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent='ด่าน '+l.n+' '+'★'.repeat(S[i]||0);$('lv').appendChild(o)});$('lv').value=lv;$('stars').textContent='★ '+S.reduce((a,b)=>a+(b||0),0)+'/'+3*(LV.length-1)}
M.forEach((m,i)=>{const b=document.createElement('button');b.id='m'+i;b.innerHTML='<span class="sw" style="background:'+m.c+'"></span>'+m.n+' ฿'+m.p+' ('+(i+1)+')';b.onclick=()=>{mat=i;mode='build';ui()};$('mats').appendChild(b)});
function ui(){if(!testing&&!ld)try{localStorage.setItem('spand'+lv,JSON.stringify({n:nodes.map(n=>[n.x,n.y]),b:beams.map(b=>[b.a,b.b,b.m])}))}catch(e){}$('bud').textContent=fmt(left());M.forEach((m,i)=>$('m'+i).classList.toggle('on',mode==='build'&&mat===i));$('bErase').classList.toggle('on',mode==='erase');$('bTest').textContent=testing?'หยุด (Space)':'ทดสอบ (Space)';$('bSlow').textContent='ช้า: '+(slow?'เปิด':'ปิด');$('bSnd').textContent='เสียง: '+(snd?'เปิด':'ปิด')}
function load(i,fresh){ld=true;lv=i;saved=null;stop(true);nodes=[];beams=[];
 if(!fresh)try{const d=JSON.parse(localStorage.getItem('spand'+i));if(d){nodes=d.n.map(([x,y])=>({x,y,px:x,py:y,f:inCliff(x,y)}));beams=d.b.map(([a,b,m])=>({a,b,m,r:len(nodes[a],nodes[b]),dead:false}))}}catch(e){nodes=[];beams=[]}
 ld=false;lastBreak=null;$('bNext').hidden=true;fillSel();msg(LV[i].free?'โหมดอิสระ: ไม่จำกัดงบ':'ต่อสะพานจากฝั่งซ้ายไปฝั่งขวา วางถนนให้รถวิ่ง');ui()}
function pos(e){const r=C.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
const snap=p=>({x:Math.round(p.x/G)*G,y:Math.round(p.y/G)*G});
function nodeAt(p){let k=-1,d=HR;nodes.forEach((n,i)=>{const e=Math.hypot(n.x-p.x,n.y-p.y);if(e<d){d=e;k=i}});return k}
function pickPt(p){const i=nodeAt(p);if(i>=0)return{i,x:nodes[i].x,y:nodes[i].y};const s=snap(p);if(s.y<GY-200||s.y>H-20||s.x<10||s.x>W-10)return null;const j=nodeAt(s);return j>=0?{i:j,x:nodes[j].x,y:nodes[j].y}:{i:-1,x:s.x,y:s.y}}
function getNode(pt){if(pt.i>=0)return pt.i;nodes.push({x:pt.x,y:pt.y,px:pt.x,py:pt.y,f:inCliff(pt.x,pt.y)});return nodes.length-1}
C.addEventListener('pointerdown',e=>{if(testing)return;HR=e.pointerType==='mouse'?16:28;C.setPointerCapture(e.pointerId);const p=pos(e);ptr=p;if(mode==='erase'){erase(p);return}const pt=pickPt(p);if(pt)drag=pt});
C.addEventListener('pointermove',e=>{ptr=pos(e)});C.addEventListener('pointercancel',()=>{drag=null});
C.addEventListener('pointerup',e=>{if(!drag)return;const pt=pickPt(pos(e)),a=drag;drag=null;if(!pt||(a.x===pt.x&&a.y===pt.y))return;
 const L=Math.hypot(a.x-pt.x,a.y-pt.y);
 if(L>MAXLEN){msg('คานยาวเกินไป (ยาวสุด '+MAXLEN/G+' ช่อง) ลองแบ่งเป็นช่วงสั้นๆ','lose');return}
 if(Math.round(L)*M[mat].p>left()){msg('งบไม่พอ','lose');return}
 const ia=getNode(a),ib=getNode(pt);
 if(beams.some(b=>(b.a===ia&&b.b===ib)||(b.a===ib&&b.b===ia))){prune();return}
 beams.push({a:ia,b:ib,r:len(nodes[ia],nodes[ib]),m:mat,dead:false});msg('');ui()});
function erase(p){let k=-1,d=10;beams.forEach((b,i)=>{const A=nodes[b.a],B=nodes[b.b];const t=Math.max(0,Math.min(1,((p.x-A.x)*(B.x-A.x)+(p.y-A.y)*(B.y-A.y))/(b.r*b.r)));const e=Math.hypot(p.x-(A.x+t*(B.x-A.x)),p.y-(A.y+t*(B.y-A.y)));if(e<d){d=e;k=i}});if(k>=0){beams.splice(k,1);prune();ui()}}
function prune(){const used=new Set();beams.forEach(b=>{used.add(b.a);used.add(b.b)});const map={},nn=[];nodes.forEach((n,i)=>{if(used.has(i)){map[i]=nn.length;nn.push(n)}});beams.forEach(b=>{b.a=map[b.a];b.b=map[b.b]});nodes=nn}
const undo=()=>{if(testing||!beams.length)return;beams.pop();prune();ui()};
const toggle=()=>{beep(1,.01,'sine',.001);testing?stop():start()};
$('bErase').onclick=()=>{mode='erase';ui()};$('bUndo').onclick=undo;
$('bClear').onclick=()=>{if(testing)return;nodes=[];beams=[];ui()};
$('lv').onchange=e=>load(+e.target.value);$('bTest').onclick=toggle;$('bNext').onclick=()=>load(lv+1);
$('bSlow').onclick=()=>{slow=!slow;ui()};$('bSnd').onclick=()=>{snd=!snd;ui()};
$('bShare').onclick=()=>prompt('คัดลอกรหัสนี้ส่งให้เพื่อน',btoa(unescape(encodeURIComponent(JSON.stringify({l:lv,n:nodes.map(n=>[n.x,n.y]),b:beams.map(b=>[b.a,b.b,b.m])})))));
$('bImp').onclick=()=>{const c=prompt('วางรหัสสะพาน');if(!c)return;try{const d=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));load(+d.l);nodes=d.n.map(([x,y])=>({x,y,px:x,py:y,f:inCliff(x,y)}));beams=d.b.map(([a,b,m])=>({a,b,m,r:len(nodes[a],nodes[b]),dead:false}));ui()}catch(e){load(lv);msg('รหัสไม่ถูกต้อง','lose')}};
$('bTip').onclick=()=>{$('tip').hidden=true;try{localStorage.setItem('spantip','1')}catch(e){}};
try{if(localStorage.getItem('spantip'))$('tip').hidden=true}catch(e){}
addEventListener('keydown',e=>{if(/select|input/i.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(k>='1'&&k<='4'){mat=+k-1;mode='build';ui()}else if(k==='e'){mode='erase';ui()}else if(k==='z')undo();else if(k===' '){e.preventDefault();toggle()}});
function start(){if(!beams.some(b=>M[b.m].road)){msg('ต้องวางถนนก่อน รถถึงจะวิ่งได้','lose');return}
 saved=JSON.stringify({nodes,beams});testing=true;done=false;peakAll=0;firstBreak=null;parts=[];car={x:40,y:GY,vy:0,fall:false};nodes.forEach(n=>{n.px=n.x;n.py=n.y});$('bNext').hidden=true;msg('กำลังทดสอบ… ส้ม/แดง = ถูกดึง, น้ำเงิน = ถูกอัด');ui()}
function stop(q){if(firstBreak)lastBreak=firstBreak;firstBreak=null;slowT=0;$('rep').hidden=true;paused=false;$('bPause').textContent='พัก';$('peak').hidden=true;if(saved){const s=JSON.parse(saved);nodes=s.nodes;beams=s.beams;saved=null}testing=false;car=null;parts=[];if(!q)msg('');ui()}
function findBeam(x,py){let best=null,bd=1e9;
 for(const b of beams){if(b.dead||!M[b.m].road)continue;const A=nodes[b.a],B=nodes[b.b],[p,q]=A.x<B.x?[A,B]:[B,A],dx=q.x-p.x;
  if(dx<2||x<p.x||x>q.x||Math.abs((q.y-p.y)/dx)>.8)continue;
  const t=(x-p.x)/dx,y=p.y+(q.y-p.y)*t;if(y<py-30)continue;const d=Math.abs(y-py);if(d<bd){bd=d;best={b,y,ta:A.x<B.x?t:1-t}}}
 return best}
function boom(b){beep(110,.2,'sawtooth');const A=nodes[b.a],B=nodes[b.b];for(let i=0;i<7;i++)parts.push({x:(A.x+B.x)/2,y:(A.y+B.y)/2,vx:Math.random()*4-2,vy:-Math.random()*3,l:45,c:M[b.m].c})}
function step(){const l=LV[lv];warned--;if(slowT>0)slowT--;
 for(const n of nodes)if(!n.f){const vx=(n.x-n.px)*.995,vy=(n.y-n.py)*.995;n.px=n.x;n.py=n.y;n.x+=vx;n.y+=vy+.25}
 if(!car.fall){car.x+=1.3;let y=null;
  if(onGround(car.x))y=GY;
  else{const f=findBeam(car.x,car.y);if(f){y=f.y;const A=nodes[f.b.a],B=nodes[f.b.b];if(!A.f)A.y+=l.w*lm*LOADK*(1-f.ta);if(!B.f)B.y+=l.w*lm*LOADK*f.ta}}
  if(y===null){car.fall=true;car.vy=0}else car.y=y}
 else{car.vy+=.3;car.y+=car.vy;car.x+=.8}
 for(const b of beams)b.lam=0;
 for(let k=0;k<40;k++)for(const b of beams){if(b.dead)continue;const A=nodes[b.a],B=nodes[b.b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1e-6,C=d-b.r,m=M[b.m];
  if(m.cab&&C<=0)continue;const wa=A.f?0:1,wb=B.f?0:1,w=wa+wb;if(!w)continue;
  const al=m.al*b.r,dl=(-C-al*b.lam)/(w+al);b.lam+=dl;const nx=dx/d,ny=dy/d;
  A.x-=nx*dl*wa;A.y-=ny*dl*wa;B.x+=nx*dl*wb;B.y+=ny*dl*wb}
 let pk=0;for(const b of beams){if(b.dead)continue;const m=M[b.m];b.s=-b.lam*m.al;const lim=m.lim*(b.s<0?bf(b):1);if(b.s>m.lim||b.s<-lim){b.dead=true;if(!firstBreak){const A=nodes[b.a],B=nodes[b.b];firstBreak={x:(A.x+B.x)/2,y:(A.y+B.y)/2,m:M[b.m].n,why:b.s>0?'ถูกดึงเกินขีดจำกัด':'ถูกอัดเกินขีดจำกัด'};slowT=40}boom(b)}else{const q=Math.abs(b.s)/(b.s<0?lim:m.lim);pk=Math.max(pk,q);if(q>.85&&warned<=0){beep(220+q*100,.12,'triangle',.03);warned=25}}}
 $('peak').hidden=false;$('pk').textContent=Math.round(pk*100);peakAll=Math.max(peakAll,pk);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.l--});parts=parts.filter(p=>p.l>0);
 if(!done){
  if(car.x>=l.R+30&&!car.fall){done=true;beep(660,.25,'triangle',.08);report();const r=cost()/l.B;
   if(l.free)msg('ข้ามสำเร็จ! ใช้ ฿'+fmt(cost()),'win');
   else{const st=r<=.85?3:r<=.95?2:1;S[lv]=Math.max(S[lv]||0,st);store();fillSel();msg('ข้ามสำเร็จ! '+'★'.repeat(st)+' ใช้ ฿'+fmt(cost())+' (ได้ 3 ดาวเมื่อใช้ไม่เกิน 85% ของงบ)','win');$('bNext').hidden=lv>=LV.length-1}}
  else if(car.y>H+20){done=true;beep(90,.5,'sawtooth');msg(firstBreak?'รถตก — คาน'+firstBreak.m+'ตรงกากบาทหักก่อน ('+firstBreak.why+') เสริมตรงนั้นแล้วลองใหม่':'รถตก — สะพานไม่ต่อเนื่อง หรือถนนไม่ถึงกัน ลองต่อถนนให้ครบ','lose')}}}
function draw(){const l=LV[lv],css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim(),dk=matchMedia('(prefers-color-scheme: dark)').matches;
 X.fillStyle=v('--sky');X.fillRect(0,0,W,H);X.fillStyle=dk?'#22343b':'#c7d6d4';X.beginPath();X.moveTo(0,GY);X.lineTo(120,170);X.lineTo(250,GY-40);X.lineTo(420,150);X.lineTo(580,GY-30);X.lineTo(740,130);X.lineTo(900,GY);X.fill();X.fillStyle=dk?'#e6e1d388':'#f6f2e7';X.beginPath();X.arc(800,70,28,0,7);X.fill();
 if(!testing){X.strokeStyle=v('--grid');X.lineWidth=1;X.beginPath();for(let x=0;x<=W;x+=G){X.moveTo(x,0);X.lineTo(x,H)}for(let y=0;y<=H;y+=G){X.moveTo(0,y);X.lineTo(W,y)}X.stroke()}
 X.fillStyle=v('--water');X.fillRect(0,H-30,W,30);
 for(const z of Z()){X.fillStyle=v('--rock');X.fillRect(z[0],GY,z[1]-z[0],H-GY);X.fillStyle=v('--rock2');X.fillRect(z[0],GY,z[1]-z[0],6)}
 X.lineCap='round';
 for(const b of beams){const A=nodes[b.a],B=nodes[b.b],m=M[b.m];
  if(b.dead){if(!testing)continue;X.strokeStyle='#9ca3af55';X.lineWidth=2;X.setLineDash([4,6])}
  else if(testing){const r=Math.min(1,Math.abs(b.s||0)/m.lim),t=(b.s||0)>=0;X.lineWidth=m.w;X.strokeStyle=t?'hsl('+(45-45*r)+','+(15+75*r)+'%,'+(dk?62:42)+'%)':'hsl(215,'+(15+75*r)+'%,'+(dk?62:42)+'%)'}
  else{X.strokeStyle=m.c;X.lineWidth=m.w}
  if(m.cab&&!b.dead)X.setLineDash([2,3]);
  X.beginPath();X.moveTo(A.x,A.y);X.lineTo(B.x,B.y);X.stroke();X.setLineDash([])}
 for(const n of nodes){X.fillStyle=n.f?v('--acc'):v('--node');X.strokeStyle=v('--ink');X.lineWidth=2;X.beginPath();X.arc(n.x,n.y,n.f?5:6,0,7);X.fill();X.stroke()}
 for(const p of parts){X.fillStyle=p.c;X.fillRect(p.x,p.y,4,4)}
 if(firstBreak&&testing){const f=firstBreak;X.strokeStyle='#dc2626';X.lineWidth=3;X.beginPath();X.moveTo(f.x-9,f.y-9);X.lineTo(f.x+9,f.y+9);X.moveTo(f.x+9,f.y-9);X.lineTo(f.x-9,f.y+9);X.stroke();X.fillStyle='#dc2626';X.font='bold 13px sans-serif';X.fillText('หักก่อนที่นี่',f.x+12,f.y-10)}
 if(drag&&ptr){const e=pickPt(ptr);if(e){X.strokeStyle=M[mat].c;X.lineWidth=3;X.setLineDash([6,5]);X.beginPath();X.moveTo(drag.x,drag.y);X.lineTo(e.x,e.y);X.stroke();X.setLineDash([]);X.fillStyle=v('--ink');X.font='13px sans-serif';X.fillText('฿'+fmt(Math.round(Math.hypot(e.x-drag.x,e.y-drag.y))*M[mat].p),e.x+10,e.y-10)}}
 if(car){X.save();X.translate(car.x,car.y);const s=l.T?1.5:1;X.scale(s,s);X.fillStyle=l.T?'#2563eb':'#ea580c';X.fillRect(-18,-22,36,13);X.fillRect(l.T?4:-8,-30,l.T?14:18,9);X.fillStyle=v('--ink');for(const wx of[-10,10]){X.beginPath();X.arc(wx,-6,6,0,7);X.fill()}X.restore()}}
function loop(){if(testing&&!paused){acc+=slow||slowT>0?.3:2;while(acc>=1&&testing){step();acc--}}draw();requestAnimationFrame(loop)}
const TIPS=['สามเหลี่ยมแข็งแรงที่สุด ลองต่อคานเป็นสามเหลี่ยมเรียงเป็นแถว (truss)','วางถนนก่อน แล้วค่อยเสริมโครงด้านล่างหรือด้านบน','สายเคเบิลรับแรงดึงอย่างเดียว เหมาะดึงจากจุดยึดสูงๆ','คานสีน้ำเงินเข้มถูกอัดมาก ใช้เหล็กแทนไม้ตรงนั้น','คานสีแดงเข้มถูกดึงมาก เพิ่มคานคู่ขนานหรือเปลี่ยนเป็นเหล็ก','ใช้เสาตอม่อแบ่งสะพานเป็นช่วงสั้นๆ จะประหยัดกว่า','โครงสูงช่วยลดแรงในคานบนและล่าง ลองเทียบโครงสูง 5 ช่องกับ 8 ช่อง','ใช้ปุ่ม “สะท้อน” ทำครึ่งสะพานแล้วสะท้อน จะได้โครงสมมาตรเร็วขึ้น'];
function gapsOK(){const z=Z().sort((a,b)=>a[0]-b[0]),rd=beams.filter(b=>M[b.m].road).map(b=>{const A=nodes[b.a],B=nodes[b.b];return[Math.min(A.x,B.x),Math.max(A.x,B.x)]}).sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<z.length-1;i++){let c=z[i][1];for(const r of rd)if(r[0]<=c+3&&r[1]>c)c=r[1];if(c<z[i+1][0]-3)return i+1}return 0}
function hint(){const l=LV[lv],rd=beams.filter(b=>M[b.m].road).length,tp=TIPS.slice();
 if(l.P)tp.push('เสาตอม่อคือจุดยึดกลางสะพาน ทำให้แต่ละช่วงสั้นลง แต่ต้องวางถนนต่อทุกช่วง');
 if(l.T)tp.push('รถบรรทุกหนักกว่ามาก ลองทำโครงให้สูงกว่าด่านก่อนๆ');
 if(l.B<=30000)tp.push('งบจำกัด ใช้เหล็กเฉพาะคานที่เป็นสีแดงหรือน้ำเงินเข้ม ที่เหลือใช้ไม้');
 if(!beams.length)return 'เริ่มจากเลือกวัสดุ “ถนน” แล้วลากต่อจากขอบหน้าผาซ้ายไปทีละช่วง';
 if(!rd)return 'ยังไม่มีถนน รถวิ่งได้เฉพาะบนคานชนิด “ถนน”';
 const g=gapsOK();if(g)return 'ถนนช่วงที่ '+g+' ยังไม่ต่อถึงกัน ดูว่ามีช่องว่างระหว่างปลายถนนกับหน้าผาหรือเสาไหม';
 if(lastBreak)return lastBreak.m==='ถนน'?'ทดสอบครั้งก่อน ถนนหักก่อน ลองเพิ่มสามเหลี่ยมเหนือถนนเพื่อช่วยแบ่งแรง':'ทดสอบครั้งก่อน คาน'+lastBreak.m+'หักก่อน ('+lastBreak.why+') ลองเปลี่ยนเป็นเหล็ก เพิ่มคานขนาน หรือทำโครงให้สูงขึ้น';
 if(beams.length-rd<3)return 'มีแต่ถนน จะหย่อนลงเมื่อรถวิ่ง ลองต่อคานเป็นสามเหลี่ยมเหนือถนน ยิ่งโครงสูงแรงในคานยิ่งลด';
 if(left()<l.B*.1)return 'งบเหลือน้อยกว่า 10% ลองลบคานที่ไม่จำเป็น หรือใช้ไม้ในจุดที่รับแรงน้อย';
 return tp[hintI++%tp.length]}
$('bHint').onclick=()=>msg('คำใบ้: '+hint());
$('bPause').onclick=()=>{if(!testing)return;paused=!paused;$('bPause').textContent=paused?'ต่อ':'พัก'};
$('bShot').onclick=()=>{draw();const a=document.createElement('a');a.href=C.toDataURL('image/png');a.download='span-bridge.png';a.click()};
$('rst').onclick=e=>{e.preventDefault();if(confirm('ล้างดาวและสะพานที่บันทึกไว้ทั้งหมด?')){S=[];try{Object.keys(localStorage).filter(k=>k.indexOf('span')===0).forEach(k=>localStorage.removeItem(k))}catch(x){}load(lv,true)}};
function report(){const l=LV[lv],c=cost(),dead=beams.filter(b=>b.dead).length,sf=peakAll>0?1/peakAll:Infinity,cnt=[0,0,0,0];beams.forEach(b=>cnt[b.m]++);
 const g=sf<1.15?'เฉียดฉิว ใกล้หักมาก':sf<1.5?'พอใช้ ยังเผื่อได้อีกนิด':'ปลอดภัยดี';
 $('rep').innerHTML='<b>รายงานวิศวกรรม ด่าน '+l.n+'</b><br>ต้นทุน ฿'+fmt(c)+(l.free?'':' จากงบ ฿'+fmt(l.B)+' ('+Math.round(c/l.B*100)+'%)')+'<br>น้ำหนักรถที่ใช้ทดสอบ ×'+lm+'<br>จำนวนคาน '+beams.length+' ('+M.map((m,i)=>m.n+' '+cnt[i]).join(', ')+')<br>คานที่รับแรงมากที่สุดอยู่ที่ '+Math.round(peakAll*100)+'% ของขีดจำกัด<br>ค่าเผื่อความปลอดภัย ≈ '+(sf===Infinity?'—':sf.toFixed(2)+'×')+' ('+g+')'+(dead?'<br>คานที่หักระหว่างทดสอบ '+dead+' อัน':'');$('rep').hidden=false}
const QZ=[['แรงใดทำให้คานถูกบีบ?',['แรงดึง','แรงอัด','แรงลม'],1],['รูปทรงใดเปลี่ยนรูปยากที่สุดเมื่อความยาวด้านคงที่?',['สามเหลี่ยม','สี่เหลี่ยม','ห้าเหลี่ยม'],0],['Safety factor เท่ากับ 1.0 หมายความว่า?',['ปลอดภัยมาก','ไม่มีแรงเลย','เฉียดจะหัก'],2],['สายเคเบิลรับแรงแบบใดได้ดี?',['แรงดึง','แรงอัด','ทั้งสองอย่าง'],0],['สะพานทาโคมาแนโรว์สพังเพราะอะไร?',['น้ำท่วม','รถหนักเกิน','ลมทำให้สั่นรุนแรง'],2],['โครงถักสูงขึ้น แรงในคานบนและล่างจะเป็นอย่างไร?',['มากขึ้น','น้อยลง','เท่าเดิม'],1],['Safety factor 2.0 หมายถึงคานรับแรงกี่ % ของขีดจำกัด?',['200%','50%','20%'],1],['สะพานมิลเลนเนียมแกว่งเพราะอะไร?',['คนเดินเข้าจังหวะเดียวกัน','พายุ','เหล็กขึ้นสนิม'],0]];
let qi=0,qs=0;
function quiz(){const q=QZ[qi],box=$('quiz');if(!q){box.innerHTML='<p><b>คะแนน '+qs+'/'+QZ.length+'</b> <button id="qr">ทำใหม่</button></p>';$('qr').onclick=()=>{qi=0;qs=0;quiz()};return}
 box.innerHTML='<p>ข้อ '+(qi+1)+'/'+QZ.length+': '+q[0]+'</p>';
 q[1].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(i===q[2])qs++;box.innerHTML='<p>'+(i===q[2]?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ: '+q[1][q[2]])+'</p>';const n=document.createElement('button');n.textContent='ต่อไป';n.onclick=()=>{qi++;quiz()};box.appendChild(n)};box.appendChild(b)})}
$('bLearn').onclick=()=>{qi=0;qs=0;quiz();$('learn').hidden=false};
const LMS=[1,1.5,2,.7];$('bLoad').textContent='น้ำหนัก ×1';$('bLoad').onclick=()=>{if(testing)return;lm=LMS[(LMS.indexOf(lm)+1)%3];$('bLoad').textContent='น้ำหนัก ×'+lm};
$('bMirror').onclick=()=>{if(testing||!beams.length)return;const l=LV[lv],ax=(l.L+l.R)/2;let add=0;
 for(const b of beams.slice()){const A=nodes[b.a],B=nodes[b.b],x1=2*ax-A.x,x2=2*ax-B.x;if(x1<0||x1>W||x2<0||x2>W)continue;
  const ia=nodeAt({x:x1,y:A.y}),ib=nodeAt({x:x2,y:B.y});
  if(ia>=0&&ib>=0&&beams.some(q=>(q.a===ia&&q.b===ib)||(q.a===ib&&q.b===ia)))continue;
  if(Math.round(Math.hypot(x1-x2,A.y-B.y))*M[b.m].p>left())break;
  const na=ia>=0?ia:getNode({i:-1,x:x1,y:A.y}),nb=ib>=0?ib:getNode({i:-1,x:x2,y:B.y});if(na===nb)continue;
  beams.push({a:na,b:nb,r:len(nodes[na],nodes[nb]),m:b.m,dead:false});add++}
 msg(add?'สะท้อนเพิ่ม '+add+' คาน':'ไม่มีคานให้สะท้อนเพิ่ม (หรืองบไม่พอ)');ui()};
$('abt').onclick=e=>{e.preventDefault();$('about').hidden=false};$('bCloseAbout').onclick=()=>{$('about').hidden=true};
if(FORM_URL){$('fbk').hidden=false;$('fb').href=FORM_URL}$('bCloseLearn').onclick=()=>{$('learn').hidden=true};
try{if(!localStorage.getItem('spanv12')){const d=localStorage.getItem('spand10');if(d){localStorage.setItem('spand15',d);localStorage.removeItem('spand10')}localStorage.setItem('spanv12','1')}}catch(e){}
load(0);loop();