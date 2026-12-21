// The two splines are in the same source coordinates as the festival photograph.
(() => {
 // 25 Blender poses, ordered from off to on in a 5 × 5 atlas.
 const grip=new Image()
 grip.src='assets/disconnect.webp'
 function createDisconnect(button){
  const surface=button.querySelector('canvas')
  const g=surface.getContext('2d')
  surface.width=240
  surface.height=292
  // The cutout follows the four inner edges of the original metal flange.
  const recess=new Path2D('M18 38 Q18 26 30 28 L199 51 Q212 53 212 64 L212 255 Q212 272 199 272 L29 263 Q18 263 18 251 Z')
  const rim=g.createLinearGradient(0,30,0,276)
  rim.addColorStop(0,'#100d0b')
  rim.addColorStop(.83,'#14110f')
  rim.addColorStop(1,'#30271e')
  let previous=-1
  return level=>{
   const frame=Math.round(24*level)
   if(frame===previous)return
   previous=frame
   const w=surface.width,h=surface.height
   g.clearRect(0,0,w,h)
   g.save()
   g.fillStyle='#100e0d'
   g.fill(recess)
   g.clip(recess)
   g.drawImage(grip,(frame%5)*w,Math.floor(frame/5)*h,w,h,-7,-3,251,302)
   g.strokeStyle=rim
   g.lineWidth=3
   g.shadowColor='#080504b0';g.shadowBlur=3
   g.stroke(recess)
   g.restore()
  }
 }
 const art=document.querySelector('.festival-art')
 const canvas=art.querySelector('.energy')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const photo=art.querySelector('.unpowered')
 const live=art.querySelector('.powered')
 const lamps=art.querySelector('.lamps')
 const lever=art.querySelector('#starter')
 const poseArtwork=createDisconnect(lever)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const W=canvas.width,H=canvas.height
 const routes=[
  'M1015 528 C1044 570 1049 662 1130 685 C1206 711 1347 709 1478 669 C1574 643 1667 627 1686 587 C1701 550 1653 542 1661 519 C1673 494 1766 498 1763 482 Q1762 471 1710 462',
  'M1068 527 C1092 573 1102 653 1189 674 C1279 700 1449 663 1556 632 C1622 613 1650 589 1651 564 C1651 539 1616 530 1635 514 C1655 498 1751 490 1742 481 Q1738 472 1699 464'
 ].map(d=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d)
  const length=path.getTotalLength()
  return Array.from({length:360},(_,i)=>path.getPointAtLength(i/359*length))
 })
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 const amber='255,146,19',blue='50,160,255'
 function glow(x,y,w,h,rgb,power){
  if(power<.002)return
  ctx.save()
  ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  for(const [t,a] of [[0,1],[.14,.71],[.45,.24],[1,0]])g.addColorStop(t,'rgba('+rgb+','+a*power+')')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 // A travelling current drives the light. The cable is the centre line;
 // rapidly changing short filaments branch out along the local normal.
 const rand=n=>{
  const v=Math.sin(n*127.1+311.7)*43758.5453
  return v-Math.floor(v)
 }
 function noise(x,seed){
  const k=Math.floor(x),w=x-k
  return (rand(k+seed)*(1-w)+rand(k+seed+1)*w)*2-1
 }
 function paintArc(shape,width,power,core){
  for(const [size,color,opacity] of [[11,'0,62,254',.1],[5,'18,128,255',.24],[2.25,'28,170,255',.56],[1,'201,247,255',core]]){
   ctx.strokeStyle='rgba('+color+','+Math.min(1,opacity*power)+')'
   ctx.lineWidth=size*width
   ctx.stroke(shape)
  }
 }
 function charge(path,u,time,channel){
  if(u<=0||time>=4.42)return
  const head=u*(path.length-1)
  const stop=Math.min(path.length-1,Math.floor(head))
  const z=Math.min(1,Math.max(0,(path[stop].y-450)/175))
  const size=.49+.51*z
  const seed=400*channel+Math.floor(time*13)*53
  const strength=ease(0,.045,u)*(1-ease(3.1,4.42,time))
  const front=(1-ease(.98,1.05,u))*strength
  const wave=1+.1*Math.sin(time*23+channel)
  ctx.save()
  ctx.lineCap=ctx.lineJoin='round'
  // Underlying cold reflection on the wet road.
  const base=new Path2D()
  base.moveTo(path[0].x,path[0].y)
  for(let i=1;i<=stop;i++)base.lineTo(path[i].x,path[i].y)
  paintArc(base,1.8,strength*.54,.76)
  for(let j=0;j<stop;j+=10){
   const {x,y}=path[j]
   const q=.24+.76*Math.exp(-Math.abs(head-j)*.02)
   glow(x,y,54,30,'13,88,255',.29*q*strength)
  }
  // Two independent streams, with larger forks near the moving front.
  for(let lane=0;lane<2;lane++){
   const key=seed+lane*83
   const first=Math.max(0,stop-(lane?94:184))
   const fork=new Path2D()
   const hot=new Path2D()
   let prev
   for(let j=first;j<=stop;j++){
    const p=path[j],next=path[Math.min(359,j+1)],last=path[Math.max(0,j-1)]
    const dx=next.x-last.x,dy=next.y-last.y,len=Math.hypot(dx,dy)||1
    const nx=-dy/len,ny=dx/len
    const distance=stop-j
    const fade=ease(0,6,j)*ease(0,4,distance)*ease(0,16,j-first)
    const flare=.3+.7*ease(0,65,68-distance)
    const bend=(noise(j*.083,key)*17+noise(j*.265,key+19)*9+noise(j*.72,key+41)*4)
    const offset=fade*flare*size*(bend+(lane?6:-4))
    const x=p.x+nx*offset,y=p.y+ny*offset
    if(!prev)fork.moveTo(x,y)
    else fork.lineTo(x,y)
    if(prev&&distance<55&&noise(j*.12,key+55)>-.35){
     hot.moveTo(prev.x,prev.y);hot.lineTo(x,y)
    }
    prev={x,y}
    if(j%13===0 && distance<76 && rand(j+key)>.27){
     const sign=rand(j+key+33)>.5?1:-1
     const steps=5+Math.floor(10*rand(j+key+7))
     const branch=new Path2D()
     branch.moveTo(x,y)
     let bx=x,by=y
     for(let k=1;k<=steps;k++){
      const outward=sign*size*(2+rand(j+k*6+key)*2)
      const drift=size*(noise(k*.61,key+j)*10-1.6)
      bx+=nx*outward+dx/len*drift;by+=ny*outward+dy/len*drift
      branch.lineTo(bx,by)
      if(k===4){
       branch.lineTo(bx+sign*7,by-4);branch.lineTo(bx+sign*10,by-9);branch.moveTo(bx,by)
      }
     }
     paintArc(branch,1.12*size,front*.87,.96)
     glow(bx,by,5,5,'101,207,255',front*.79)
    }
   }
   const intensity=wave*strength*(.26+.73*front)*(lane?.77:1)
   paintArc(fork,2.1*size,intensity,.99)
   paintArc(hot,3.7*size,front*.78,1)
  }
  const p=path[stop],r=path[Math.min(359,stop+1)]
  const x=p.x+(r.x-p.x)*(head-stop),y=p.y+(r.y-p.y)*(head-stop)
  glow(x,y+21,128*size,70*size,'0,69,255',.59*front)
  glow(x,y,81*size,49*size,'0,161,255',.87*front)
  glow(x,y,29*size,20*size,'61,233,255',front)
  glow(x,y,11*size,7*size,'241,255,255',front)
  ctx.restore()
 }
 function draw(t){
  ctx.clearRect(0,0,W,H)
  const power=ease(2.84,3.37,t)
  live.style.opacity=power
  ctx.save()
  ctx.globalCompositeOperation='lighter'

  for(let i=0;i<2;i++){
   const age=t-.64-i*.21
   const u=age/1.94
   glow(1016+i*52,525,59,46,blue,ease(-.16,.06,age)*(1-ease(.045,.31,age))*.9)
   charge(routes[i],u,t,i)
  }
  glow(1725,464,100,51,blue,ease(2.58,2.79,t)*(1-ease(2.82,3.14,t))*.78)
  const burst=ease(2.87,3.28,t)*(1-ease(3.32,3.93,t))
  glow(1770,293,222,127,'105,173,255',burst*.4)
  for(const [i,[x,y]] of [[1628,218],[1662,211],[1699,207],[1726,203],[1771,195],[1812,192],[1861,180]].entries()){
   const c=i%2?blue:amber
   const f=ease(2.84+i*.038,3.15+i*.038,t)*(1-ease(4.09,4.95,t))
   if(f<=0)continue
   const pos=x+Math.sin((t-2.95)*2.1+i*1.52)*98
   const g=ctx.createLinearGradient(x,y,pos,359)
   g.addColorStop(0,'rgba('+c+','+.74*f+')')
   g.addColorStop(1,'rgba('+c+',0)')
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(pos-31,359);ctx.lineTo(pos+31,359);ctx.lineTo(x+3,y);ctx.fill()
   glow(x,y,68,64,c,.81*f)
   glow(pos,347,55,33,c,.46*f)
   glow(pos,579,28,139,c,.26*f)
  }
  ctx.restore()
 }
 let frame=0,elapsed=0,prev=0,inView=false,playing=false,ready=false

 let idle=true,hovering=false,drag=null
 let level=0,travel=44,transition=0,resetTimer=0

 function align(){
  const r=photo.getBoundingClientRect(),a=art.getBoundingClientRect()
  const sx=r.width/W,sy=r.height/H
  lever.style.left=(r.left-a.left+1008*sx)+'px'
  lever.style.top=(r.top-a.top+317*sy)+'px'
  lever.style.setProperty('--sw',120*sx+'px')
  lever.style.setProperty('--sh',146*sy+'px')
  travel=Math.max(26,62*sy)
 }
 function pose(value){
  level=clamp(value)
  poseArtwork(level)
  lever.classList.toggle('caught',level>.75)
 }
 new ResizeObserver(align).observe(photo)
 function settle(to,complete){
  clearTimeout(resetTimer)
  cancelAnimationFrame(transition)
  const from=level,at=performance.now()
  function move(now){
   const f=reduced.matches?1:clamp((now-at)/(to?240:320))
   // Ease through the midpoint and let the switch seat against its stop.
   const t=f<.82?ease(0,.82,f):1-.045*Math.sin((f-.82)/.18*Math.PI)
   pose(from+(to-from)*t)
   if(f<1)transition=requestAnimationFrame(move)
   else {transition=0;complete()}
  }
  move(at)
 }
 function schedule(){
  clearTimeout(resetTimer)
  if(!ready||playing||drag||transition||!inView||document.hidden)return
  if(!idle)resetTimer=setTimeout(standby,2200)
  else if(!reduced.matches&&!lever.matches(':focus-visible')&&!hovering)resetTimer=setTimeout(()=>settle(1,connect),6200)
 }
 function standby(){
  clearTimeout(resetTimer)
  cancelAnimationFrame(frame);frame=0;playing=false
  idle=true;live.style.opacity=0;lamps.style.opacity=0
  ctx.clearRect(0,0,W,H)
  lever.setAttribute('aria-pressed','false')
  lever.setAttribute('aria-label','Поднять рубильник и включить свет')
  lever.classList.remove('engaged')
  settle(0,schedule)
 }
 function connect(){
  if(!idle)return
  idle=false;lamps.style.opacity=1
  lever.setAttribute('aria-pressed','true')
  lever.setAttribute('aria-label','Опустить рубильник и выключить свет')
  lever.classList.add('engaged')
  if(reduced.matches)finish()
  else play()
 }
 lever.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;if(idle)clearTimeout(resetTimer)}}
 lever.onpointerleave=()=>{hovering=false;schedule()}
 lever.onfocus=()=>{if(idle)clearTimeout(resetTimer)}
 lever.onblur=schedule
 function stopDrag(){
  drag=null;lever.classList.remove('dragging')
 }
 lever.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  clearTimeout(resetTimer)
  cancelAnimationFrame(transition);transition=0
  lever.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:level}
  lever.classList.add('dragging')
 }
 lever.onpointermove=e=>{
  if(drag&&e.pointerId===drag.id)pose(drag.initial-(e.clientY-drag.y)/travel)
 }
 lever.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const tap=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6
  stopDrag()
  if(idle){
   if(tap||level>=.62)settle(1,connect)
   else settle(0,schedule)
  }else if(tap||level<.38)standby()
  else settle(1,schedule)
 }
 function abort(){
  if(drag){stopDrag();settle(idle?0:1,schedule)}
 }
 lever.onlostpointercapture=abort
 lever.onclick=e=>{
  if(e.detail===0&&!drag){if(idle)settle(1,connect);else standby()}
 }
 lever.onkeydown=e=>{
  if(e.key==='Escape')abort()
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault()
   if(e.repeat||drag)return
   if(e.key==='ArrowUp'&&idle)settle(1,connect)
   if(e.key==='ArrowDown'&&!idle)standby()
  }
 }
 function finish(){
  cancelAnimationFrame(frame);frame=0;playing=false
  ctx.clearRect(0,0,W,H)
  live.style.opacity=1
  schedule()
 }
 function tick(now){
  frame=0
  if(!playing||!inView||document.hidden)return
  elapsed+=prev?Math.min((now-prev)/1000,.09):0
  prev=now
  if(elapsed>=5){finish();return}
  draw(elapsed);frame=requestAnimationFrame(tick)
 }
 function resume(){
  prev=0
  if(playing&&inView&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)
 }
 function play(){
  clearTimeout(resetTimer)
  elapsed=0;playing=true
  draw(0);resume()
 }
 function refresh(){
  if(!inView||document.hidden){
   cancelAnimationFrame(frame);frame=0;clearTimeout(resetTimer)
  }else if(playing)resume()
  else schedule()
 }
 new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;refresh()
 }).observe(art)
 document.addEventListener('visibilitychange',refresh)
 reduced.addEventListener('change',()=>{
  if(reduced.matches){if(playing)finish();else schedule()}
 })
 function init(){
  if(ready||!photo.naturalWidth||!live.naturalWidth||!grip.naturalWidth)return
  ready=true;lever.hidden=false
  align();pose(0)
  if(!reduced.matches)settle(1,connect)
 }
 for(const img of [photo,live,grip])img.addEventListener('load',init,{once:true})
 if(!grip.naturalWidth)grip.addEventListener('error',()=>{live.style.opacity=1;lamps.style.opacity=1})
 init()
})()
