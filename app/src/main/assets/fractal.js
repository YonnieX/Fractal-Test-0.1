(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d',{alpha:false});
const S={kind:'mandelbrot',palette:'aurora',iter:90,zoom:1,freq:1.4,contour:.35,glow:.2,sym:0,speed:.25,mutation:.3,warp:0,motion:true,drift:false,cx:-.5,cy:0,phase:0};
const palettes={aurora:[[3,8,25],[0,75,100],[0,210,175],[180,255,210],[30,70,120]],cosmic:[[5,2,22],[53,15,110],[130,35,190],[255,75,180],[255,190,240]],ember:[[15,4,15],[95,15,25],[210,45,30],[255,145,45],[255,235,150]],ocean:[[2,12,35],[5,55,100],[0,140,190],[100,225,240],[210,255,255]],acid:[[2,15,8],[25,80,15],[120,200,20],[210,255,70],[250,255,190]],mono:[[0,0,0],[45,45,45],[110,110,110],[205,205,205],[255,255,255]],candy:[[22,5,48],[100,25,130],[235,65,155],[70,220,245],[235,190,255]],fire:[[15,2,0],[120,15,0],[240,55,0],[255,170,20],[255,250,180]]};
let W=260,H=230,raf=0,last=0,dirty=true,drag=null,pointers=new Map(),pinch=0;
function resize(){const r=canvas.getBoundingClientRect();const scale=Math.min(1,300/Math.max(r.width,r.height));W=Math.max(120,Math.floor(r.width*scale));H=Math.max(120,Math.floor(r.height*scale));canvas.width=W;canvas.height=H;dirty=true}
function color(t){const p=palettes[S.palette],u=((t%1)+1)%1*4,i=Math.min(3,Math.floor(u)),f=u-i;return p[i].map((v,k)=>v+(p[i+1][k]-v)*f)}
function draw(){
 const im=ctx.createImageData(W,H),d=im.data,aspect=W/H,scale=2.55/S.zoom,max=S.iter,phase=S.phase;
 const stride=S.glow>.7?2:1;
 for(let y=0;y<H;y+=stride)for(let x=0;x<W;x+=stride){
  let nx=(x/W-.5)*scale*aspect+S.cx,ny=(y/H-.5)*scale;
  if(S.sym){let a=Math.atan2(ny,nx),r=Math.hypot(nx,ny),seg=2*Math.PI/S.sym;a=Math.abs(((a+seg/2)%seg)-seg/2);nx=r*Math.cos(a);ny=r*Math.sin(a)}
  if(S.warp){let q=Math.sin(ny*7+phase)*Math.cos(nx*5-phase);nx+=q*S.warp*.22;ny+=Math.sin(nx*8+phase)*S.warp*.17}
  let zx=0,zy=0,cx=nx,cy=ny,px=0,py=0;
  if(S.kind==='julia'){zx=nx;zy=ny;cx=-.78+Math.cos(phase*.31)*S.mutation*.35;cy=.18+Math.sin(phase*.27)*S.mutation*.35}
  if(S.kind==='phoenix'){zx=nx;zy=ny;cx=-.55;cy=.52}
  let n=0,rr=0;
  for(;n<max;n++){
   if(S.kind==='burning'){zx=Math.abs(zx);zy=Math.abs(zy)}
   if(S.kind==='tricorn')zy=-zy;
   let xx=zx*zx-zy*zy+cx,yy=2*zx*zy+cy;
   if(S.kind==='phoenix'){xx+=px*.22;yy+=py*.22;px=zx;py=zy}
   if(S.kind==='orbit'){xx+=Math.sin(zy*3+phase)*.12;yy+=Math.cos(zx*3-phase)*.12}
   zx=xx;zy=yy;rr=zx*zx+zy*zy;if(rr>256)break;
  }
  let smooth=n>=max?0:n+1-Math.log2(Math.max(.0001,Math.log2(Math.sqrt(rr))));
  let t=n>=max?0:Math.max(0,Math.min(1,(smooth/max)*S.freq+Math.sin(smooth*.13)*S.contour*.045));
  let rgb=n>=max?[2,3,10]:color(t);
  let glow=1+S.glow*.28;
  for(let yy=y;yy<Math.min(H,y+stride);yy++)for(let xx=x;xx<Math.min(W,x+stride);xx++){let k=(yy*W+xx)*4;d[k]=Math.min(255,rgb[0]*glow);d[k+1]=Math.min(255,rgb[1]*glow);d[k+2]=Math.min(255,rgb[2]*glow);d[k+3]=255}
 }
 ctx.putImageData(im,0,0);dirty=false;
}
function frame(t){if(S.motion&&t-last>Math.max(65,140-S.speed*45)){last=t;S.phase+=.012+S.speed*.022;if(S.drift){S.cx+=Math.sin(S.phase*.19)*.0007;S.cy+=Math.cos(S.phase*.16)*.0005}dirty=true}if(dirty)draw();raf=requestAnimationFrame(frame)}
function update(key,id,format){const el=$(id),out=$(id+'Out');const f=()=>{let v=+el.value;if(key==='zoom')S.zoom=Math.pow(1.075,v);else S[key]=v;out.textContent=format?format(v):v;dirty=true};el.addEventListener('input',f);f()}
update('iter','iterations',v=>v);update('zoom','zoom',v=>S.zoom.toFixed(1)+'×');update('freq','frequency',v=>v.toFixed(1));update('contour','contour',v=>v.toFixed(2));update('glow','glow',v=>v.toFixed(2));update('sym','symmetry',v=>v?v+'-fold':'Off');update('speed','speed',v=>v.toFixed(2));update('mutation','mutation',v=>v.toFixed(2));update('warp','warp',v=>v.toFixed(2));
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{S.kind=b.dataset.kind;S.cx=S.kind==='julia'?0:-.5;S.cy=0;document.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('selected',x===b));$('patternName').textContent=S.kind.toUpperCase();dirty=true}));
document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{S.palette=b.dataset.palette;document.querySelectorAll('[data-palette]').forEach(x=>x.classList.toggle('selected',x===b));dirty=true}));
$('play').onclick=()=>{S.motion=!S.motion;$('play').textContent=S.motion?'Ⅱ  PAUSE':'▶  PLAY';$('play').classList.toggle('primary',S.motion)};
$('drift').onclick=()=>{S.drift=!S.drift;$('drift').textContent='AUTO DRIFT · '+(S.drift?'ON':'OFF')};
$('reset').onclick=()=>{S.cx=S.kind==='julia'?0:-.5;S.cy=0;S.zoom=1;$('zoom').value=0;$('zoomOut').textContent='1.0×';dirty=true};
$('focus').onclick=()=>{const el=document.querySelector('.visual');if(!document.fullscreenElement)el.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.()};
$('surprise').onclick=()=>{const kinds=['mandelbrot','julia','burning','tricorn','phoenix','orbit'],pals=Object.keys(palettes);S.kind=kinds[Math.random()*kinds.length|0];S.palette=pals[Math.random()*pals.length|0];S.phase+=Math.random()*9;S.cx=-.5+(Math.random()-.5)*.5;S.cy=(Math.random()-.5)*.5;document.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('selected',x.dataset.kind===S.kind));document.querySelectorAll('[data-palette]').forEach(x=>x.classList.toggle('selected',x.dataset.palette===S.palette));$('patternName').textContent=S.kind.toUpperCase();dirty=true};
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY});drag={x:e.offsetX,y:e.offsetY,cx:S.cx,cy:S.cy}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY});if(pointers.size===1&&drag){const sc=2.55/S.zoom;S.cx=drag.cx-(e.offsetX-drag.x)/canvas.clientWidth*sc;S.cy=drag.cy+(e.offsetY-drag.y)/canvas.clientHeight*sc;dirty=true}else if(pointers.size===2){let a=[...pointers.values()],dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch)S.zoom=Math.max(1,Math.min(80,S.zoom*dist/pinch));pinch=dist;dirty=true}});
function end(e){pointers.delete(e.pointerId);if(!pointers.size){drag=null;pinch=0}}canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
canvas.addEventListener('wheel',e=>{e.preventDefault();S.zoom=Math.max(1,Math.min(80,S.zoom*Math.exp(-e.deltaY*.001)));dirty=true},{passive:false});
if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
resize();raf=requestAnimationFrame(frame);
})();