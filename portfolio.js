const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],html=document.documentElement,motion=q('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=html.classList.contains('still'),chapter=0,frameId=0,last=0,time=0;
const scenes=[];
function setMotion(){
 html.classList.toggle('still',paused);
 motion.setAttribute('aria-label',paused?'Play motion':'Pause motion');
 dispatchEvent(new Event('motion'));refresh()
}
motion.onclick=()=>{
 if(paused)all('.letter,.intro p,.bottom,header,.arrive,.arrive .info,.arrive .stage,.lead>*,.panel .stage,.side').forEach(el=>el.style.animation='none');
 paused=!paused;try{localStorage.setItem('ld-pause',paused?'yes':'no')}catch{}setMotion()
};
reduce.addEventListener('change',()=>{paused=reduce.matches;setMotion()});
addEventListener('pageshow',()=>{try{paused=reduce.matches||localStorage.getItem('ld-pause')==='yes'}catch{}setMotion()});
const heading=q('h1'),title=heading.textContent;heading.setAttribute('aria-label',title);
heading.replaceChildren(...[...title].map((c,i)=>{if(c===' ')return document.createTextNode(c);const span=document.createElement('span');span.className='letter';span.setAttribute('aria-hidden','true');span.style.setProperty('--i',i);span.textContent=c;return span}));
if('IntersectionObserver' in window){
 const obs=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('arrive');obs.unobserve(e.target)}},{rootMargin:'0px 0px 40px'});
 all('.reveal').forEach(el=>obs.observe(el))
}

const choices=all('.choices button'),answers=all('.answer'),pins=all('.pin');
function choose(n){
 if(!answers[n])return;
 chapter=n+1;
 choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 pins.forEach((pin,i)=>{pin.classList.toggle('active',n===i);if(i===n)pin.setAttribute('aria-current','true');else pin.removeAttribute('aria-current')});
 answers.forEach((a,i)=>a.hidden=i!==n);
 for(const s of scenes)s.enter=time;refresh()
}
choices.forEach((b,n)=>b.onclick=()=>choose(n));
pins.forEach((b,n)=>b.onclick=e=>{e.preventDefault();choose(n)});
if(choices.length)choose(Math.max(0,answers.findIndex(a=>'#'+a.id===location.hash)));
if(q('.scene'))mountain(q('.scene'));
const PI=Math.PI,TAU=PI*2,{sin,cos}=Math;
function draw(s,t){
 const {ctx:g,w,h,kind}=s;if(!w||!h)return;
 const sc=Math.min(w/600,h/478);
 g.setTransform(sc,0,0,sc,w*.5,h*.5);g.clearRect(-w/sc,-h/sc,2*w/sc,2*h/sc);
 const label=(str,x,y,size,c='#fff',align='center',font='Arial',bold=400)=>{g.font=bold+' '+size+'px '+font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y)};
 const point=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
 const stroke=(c,width)=>{g.lineWidth=width;g.strokeStyle=c;g.stroke()};
 const glow=(x,y,r,color)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');point(x,y,r,gr)};
 const box=(x,y,w,h,r,c,edge)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();if(edge)stroke(edge,1.5)};
 const mix=(x,y,k)=>x+(y-x)*k,span=w/(2*sc),high=h/(2*sc);
 const change=paused?1:Math.min(1,(time-s.enter)*1.8),ease=1-(1-change)**3;
 g.save();
 if(kind==='relay'){
  const ix=-52,iy=0;
  for(let n=0;n<230;n++){
   const x=sin(n*4217.4)*span,y=cos(n*951.54)*high;
   point(x,y,.65+(n%5)*.18,'rgba(176,215,255,'+(.24+.2*sin(t*.9+n))+')')
  }
  g.globalCompositeOperation='lighter';
  glow(ix,iy,183,'#22469b88');
  // A rough signal narrows to a single point and branches into three shots.
  for(let n=0;n<43;n++){
   const a=n/42;
   g.beginPath();
   for(let j=0;j<=88;j++){
    const k=j/88,x=mix(-span-5,ix,k);
    const y=Math.pow(1-k,.72)*(110*sin(6.9*k-t*1.5+a*2.9)+65*sin(8*k+t+a*1.9)+(a-.5)*126);
    if(!j)g.moveTo(x,y);else g.lineTo(x,y);
   }
   stroke('hsla('+(182+88*a)+',96%,69%,.31)',1.1)
  }
  const rowNames=['Sleeve','Chest','Button-up'];
  for(let n=0;n<3;n++){
   const y=(n-1)*93,active=chapter>1?chapter===n+2:Math.floor(t*.72)%3===n;
   g.beginPath();g.moveTo(ix,iy);g.bezierCurveTo(36,iy,4,y,90,y);stroke(active?'#a4efff':'#6c99de88',active?2.6:1.2);
   const k=(t*.62+1-n*.18)%1,m=1-k;
   const x=ix*m*m*m+108*k*m*m+12*k*k*m+90*k*k*k,py=y*(3*k*k*m+k*k*k);
   glow(x,py,13,'#7ecaff');point(x,py,2.5,'#ffffff');
  }
  for(let i=0;i<30;i++){
   g.save();g.translate(ix,iy);g.rotate(t*.29+.1047*i);
   g.beginPath();g.ellipse(0,0,65+8*sin(t+i*.13),31+9*sin(.9*t-i*.17),0,0,TAU);
   stroke('hsla('+(188+i*2.6)+',98%,71%,.56)',1.25);g.restore()
  }
  glow(ix,0,54,'#63c4ff');point(ix,0,10,'white');
  g.globalCompositeOperation='source-over';
  for(let i=0;i<3;i++){
   const y=(i-1)*93,active=chapter>1?chapter===i+2:Math.floor(t*.72)%3===i;
   let emphasis=active?(chapter>1?ease:.5+.5*sin((t*.72%1)*PI)):0;
   g.save();g.translate(80-7*emphasis,y);box(0,-32,185,64,14,active?'#163866':'#0d2041',active?'#9aefff':'#435d86');
   label('0'+(i+1),19,1,17,'#9adfff','left','monospace');label(rowNames[i],55,1,22,'#f4f8ff','left');g.restore()
  }
  if(chapter){g.globalAlpha=ease;label(chapter===1?'“Show the sleeve padding.”':['','','Start at the arm','Move across the chest','Layer the shirt'][chapter],0,187,25,'#e8f6ff','center','Georgia');g.globalAlpha=1}
 }else if(kind==='vault-sync'){
  // Two independent writing paths feed the same stack of notes.
  const ink='#103a42';
  for(let x=-Math.ceil(span/28);x<=span/28;x++)for(let y=-Math.ceil(high/28);y<=high/28;y++)point(x*28,y*28,1.05,'#35696333');
  for(let i=0;i<2;i++){
   const sign=i?1:-1,x=sign*145,active=chapter===0||chapter===i+1;
   const k=(t*.55+.5*i)%1;
   g.beginPath();g.moveTo(x,-136);g.bezierCurveTo(x,-50,0,-120,0,-23);stroke('#528c92',1.8);
   let my=-136*(1-k)**3-150*k*(1-k)**2-360*k*k*(1-k)-23*k**3,mx=x*(1-3*k*k+2*k*k*k);
   point(mx,my,active?6:4,i?'#108974':'#cd632b');point(mx,my,2.2,'white');
   g.save();g.translate(x,-157+3*sin(t*1.45+i));box(-95,-30,190,60,30,active?'#ffffff':'#eef8f8','#85afb4');
   point(-64,0,7,i?'#108974':'#cd632b');label(i?'ChatGPT':'Claude',10,1,24,ink);g.restore()
  }
  g.save();g.scale(1,.31);glow(0,455,220,'#00445a77');g.restore();
  for(let i=0;i<3;i++){
   const offset=sin(t*1.55+i*.89)*8,up=chapter===3?(1-ease)*14:0;
   g.save();g.translate(0,105-i*46+offset-i*up);g.transform(1,.425,-1,.425,0,0);
   const gr=g.createLinearGradient(-90,-90,85,85);gr.addColorStop(0,['#5e949d','#8abec3','#ffffff'][i]);gr.addColorStop(1,['#215969','#508a96','#d0edee'][i]);
   box(-93,-85,186,186,18,'#326774');box(-93,-93,186,186,18,gr,'#ffffffde');
   if(i===2){for(let j=0;j<5;j++){
    const extent=[66,138,128,133,82][j];
    const prog=paused?1:Math.max(0,Math.min(1,((t*.25)%1)*9-j*.65+.6));
    box(-67,-61+j*26,extent,9,4,'#a1c6c8');
    if(prog>.01)box(-67,-61+j*26,extent*prog,9,4,j===0?'#144653':j<3?'#bc754f':'#379c94')
   }}
   g.restore()
  }
  label(['Daily log','Store update','Video notes','Morning handoff'][chapter],0,204+8*(1-ease),25,ink,'center','Georgia')
 }else{
  // Connected points rotate on a torus knot, behind the upcoming wordmark.
  const dots=[];
  for(let i=0;i<175;i++){
   const a=i/175*TAU,theta=2*a+t*.25,r=142+44*cos(3*a+t*.6);
   for(let j=0;j<14;j++){
    const b=j/14*TAU+a*4+t*.77,R=r+29*cos(b),z=46*sin(3*a+t*.6)+30*sin(b);
    const x=R*cos(theta),y=R*sin(theta),rot=.62+.21*sin(t*.46),depth=y*sin(rot)+z*cos(rot),k=700/(700-depth);
    dots.push([x*k,(y*cos(rot)-z*sin(rot))*k,depth,k,b])
   }
  }
  dots.sort((a,b)=>a[2]-b[2]);for(const [x,y,z,k,b] of dots)point(x,y,k*1.8,'hsla('+(226+42*cos(b)+.16*z)+',98%,'+(73+.08*z)+'%,'+(.65+z*.0016)+')');
  label('PG',0,0,62,'white','center','Georgia')
 }
 g.restore()
}
function refresh(){
 if(frameId)cancelAnimationFrame(frameId);frameId=0;
 if(document.hidden||!scenes.some(s=>s.visible))return;
 if(paused){for(const s of scenes)if(s.visible)draw(s,1.78);return}
 last=performance.now();frameId=requestAnimationFrame(tick)
}
function tick(now){frameId=requestAnimationFrame(tick);if(now-last<30)return;time+=Math.min(.06,(now-last)*.001);last=now;
 for(const s of scenes)if(s.visible)draw(s,time)
}
for(const canvas of all('canvas[data-kind]')){
 const s={canvas,ctx:canvas.getContext('2d'),kind:canvas.dataset.kind,enter:-2,visible:true};scenes.push(s);
 const size=()=>{const d=Math.min(2,devicePixelRatio);const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;if(!w||!h||w>6000||h>6000)return;s.w=canvas.width=Math.min(2000,Math.round(w*d));s.h=canvas.height=Math.min(2000,Math.round(h*d));draw(s,paused?1.78:time)};
 size();new ResizeObserver(size).observe(canvas);
 new IntersectionObserver(([e])=>{s.visible=e.isIntersecting;refresh()},{rootMargin:'100px'}).observe(canvas)
}
document.addEventListener('visibilitychange',refresh);setMotion();

function mountain(scene){const canvas=scene.querySelector("canvas"),ctx=canvas.getContext("2d");let visible=true;// Feathered strips of layered noise drift along the tree line, at different speeds.
let frame=0,then=0,t=0,H=1,ox=0,oy=0,S=1;
function vapor(){
 const layer=document.createElement('canvas');layer.width=768;layer.height=112;
 const g=layer.getContext('2d'),buf=g.createImageData(768,112),data=buf.data;
 const grid=Float32Array.from({length:256*128},()=>Math.random());
 function noise(x,y,period){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
  const left=i%period,right=(i+1)%period,near=256*j;
  return (grid[near+left]*(1-u)+grid[near+right]*u)*(1-v)+(grid[near+256+left]*(1-u)+grid[near+256+right]*u)*v
 }
 for(let x=0;x<768;x++){
  const mid=51+26*(noise(x/96,8,8)-.5);
  for(let y=0;y<112;y++){
   const i=(y*768+x)*4;
   let d=0;
   for(let f=1;f<33;f*=2)d+=noise(f*x/96,f*y/48,8*f)/Math.pow(f,.76);
   data[i]=205;data[i+1]=226;data[i+2]=246;data[i+3]=Math.max(0,d-.62)*125*Math.exp(-(((y-mid)/23)**2));
  }
 }
 return layer
}
let fog;
function resize(){
 const W=scene.clientWidth;H=scene.clientHeight;
 canvas.width=Math.min(1080,W);canvas.height=Math.round(H*canvas.width/W);
 S=Math.max(canvas.width/1942,canvas.height/809);
 ox=(canvas.width-1942*S)*(innerWidth<=800?.73:.50);
 oy=(canvas.height-809*S)*.26;
}
function mist(){
 if(!ctx)return;
 if(!fog)fog=vapor();
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(S,0,0,S,ox,oy);
 function layer(y,width,height,speed,alpha,phase){
  const off=((t*speed+phase)%width+width)%width;
  ctx.globalAlpha=alpha;
  for(let x=off-width;x<1942;x+=width)ctx.drawImage(fog,x,y+4*Math.sin(t*.32+phase),width,height)
 }
 layer(505,1100,245,11,.27,150);
 layer(603,840,175,-16,.37,475);
 layer(667,1340,205,23,.26,265);
 ctx.globalAlpha=1
}
function loop(now){
 if(!visible||document.hidden||paused)return;
 frame=requestAnimationFrame(loop);
 if(now-then<32)return;
 t+=Math.min(.06,(now-then)/1000);then=now;
 const progress=Math.min(1,Math.max(0,scrollY/H)),zoom=1+.05*Math.exp(-t*.6)+.013*(1-Math.cos(t*.32))+progress*.09;
 scene.style.transform='translate3d(0,'+progress*1.8+'%,0) scale('+zoom+')';
 mist()
}
function run(){
 cancelAnimationFrame(frame);
 if(visible&&!document.hidden&&!paused){then=performance.now();frame=requestAnimationFrame(loop)}
}
resize();addEventListener('resize',resize,{passive:true});
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(q('.hero'));
document.addEventListener('visibilitychange',run);addEventListener("pageshow",run);addEventListener("motion",run);run()}

if(q('.fixed')){
 const bar=q('.fixed'),menu=q('details'),summary=q('summary'),panels=all('.screen'),sections=[q('.hero'),...panels,q('.ending')];
 document.addEventListener('click',e=>{if(!summary.contains(e.target))menu.open=false});
 menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus()}});
 let waiting=false;
 function layout(){
  waiting=false;
  const H=innerHeight,mid=bar.offsetHeight*.5;
  let current=0;
  sections.forEach((el,i)=>{
   const r=el.getBoundingClientRect();
   if(r.top<=mid)current=i;
   if(!i||i===sections.length-1||r.top>H+10||r.bottom< -10)return;
   const y=Math.min(1,Math.max(-1,r.top/H));
   const distance=paused?0:Math.abs(y);
   el.style.setProperty('--drift',(paused?0:-y*H*.23)+'px');
   el.style.setProperty('--shrink',1-distance*.12);
   el.style.setProperty('--alpha',Math.min(1,Math.max(.1,1.6-distance*1.65)));
  });
  bar.classList.toggle('night',[0,2,4].includes(current));bar.classList.toggle('frost',current===5);
  all('.picker a').forEach((a,i)=>a.classList.toggle('active',i+1===current))
 }
 function queue(){if(!waiting){waiting=true;requestAnimationFrame(layout)}}
 ['scroll','resize','pageshow','motion'].forEach(ev=>addEventListener(ev,queue,{passive:true}));layout()
}
