(() => {
const T=window.THREE, canvas=document.querySelector('#model'), stage=canvas.parentElement
let renderer
try {
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
} catch {
 stage.innerHTML='<img style="width:100%;height:100%;object-fit:cover;object-position:right;mask-image:linear-gradient(90deg,transparent,#000 22%)" src="assets/hero.webp" alt="Дизельная станция у сцены">'
 return
}
const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,3,-3,.1,80)
camera.position.set(0,3.8,15)
camera.lookAt(0,0,0)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const root=new T.Group()
scene.add(root,new T.HemisphereLight(0xf2f6ff,0x868c99,1.12))
function light(x,y,z,p){
 const l=new T.DirectionalLight(0xfff9ef,p)
 l.position.set(x,y,z);scene.add(l);return l
}
const key=light(-5,8,6,1.95)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6})
key.shadow.mapSize.set(1024,1024)
key.shadow.normalBias=.018
light(4,4,-5,2.65)
light(5,1,1,.52)
const yellow=0xffb400,black=0x171b1f,steel=0x707982,gray=0x363e43,bright=0xb6b9b9
const groups=[]
function group(index,dx,dy,dz){
 const g=new T.Group()
 g.userData={index,delta:new T.Vector3(dx,dy,dz)}
 root.add(g);groups.push(g);return g
}
const roof=group(0,0,1.65,0),front=group(0,0,.1,3.6),back=group(0,0,.1,-3.6)
const right=group(0,2.5,0,0),left=group(0,-2.5,0,0)
const motor=group(1,0,.19,0),alternator=group(2,-.77,.19,0),radiator=group(3,.8,.2,0),base=group(4,0,-.8,0)
const shapes=new Map(),materials=new Map()
function mesh(parent,geo,color,x,y,z){
 if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.45,metalness:color===yellow?.08:.32}))
 const obj=new T.Mesh(geo,materials.get(color))
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
}
function box(g,c,x,y,z,w,h,d,r=.015){
 const k=[w,h,d,r].join()
 if(!shapes.has(k)){
  const geo=new T.BoxGeometry(w,h,d,r?4:1,r?4:1,r?4:1)
  if(r){
   r=Math.min(w/3,h/3,d/3,r)
   const pos=geo.attributes.position,n=geo.attributes.normal
   const max=new T.Vector3(w/2-r,h/2-r,d/2-r),min=max.clone().negate()
   for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i)
    const core=v.clone().clamp(min,max),dir=v.sub(core).normalize()
    core.addScaledVector(dir,r)
    pos.setXYZ(i,...core);n.setXYZ(i,...dir)
   }
  }
  shapes.set(k,geo)
 }
 return mesh(g,shapes.get(k),c,x,y,z)
}
function cyl(g,c,x,y,z,r,len,axis='z'){
 const k='c'+[r,len]
 if(!shapes.has(k))shapes.set(k,new T.CylinderGeometry(r,r,len,32))
 const obj=mesh(g,shapes.get(k),c,x,y,z)
 if(axis==='z')obj.rotation.x=Math.PI/2
 if(axis==='x')obj.rotation.z=Math.PI/2
 return obj
}
function pipe(g,c,r,points){
 mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,10,false),c,0,0,0)
}
box(base,black,0,-1.02,0,5.48,.57,2.22,.06)
for(const s of [-1,1]){
 box(base,gray,0,-1.28,s*1.1,5.55,.09,.11)
 box(base,black,0,-.78,s*1.11,5.52,.1,.07)
 for(const x of [-2.5,-1.55,-.58,.58,1.55,2.5]){
  box(base,gray,x,-1.02,s*1.114,.09,.38,.04)
  cyl(base,bright,x,-.92,s*1.15,.027,.02)
 }
 for(const x of [-1.04,1.04]){
  box(base,steel,x,-1.05,s*1.122,.52,.2,.04)
  box(base,0x070809,x,-1.05,s*1.15,.47,.155,.03)
 }
}
box(roof,yellow,0,1.25,0,5.53,.145,2.31,.048)
box(roof,black,0,1.165,0,5.4,.035,2.19)
for(const x of [-1.95,1.95]){
 box(roof,yellow,x,1.35,0,.42,.09,.28)
 const hook=mesh(roof,new T.TorusGeometry(.117,.043,12,32),yellow,x,1.417,0)
}
cyl(roof,black,1.15,1.36,-.45,.17,.1,'y')
for(const [g,s] of [[front,1],[back,-1]]){
 box(g,black,0,.21,s*1.042,5.31,1.91,.068)
 for(const [x,w] of [[-2.018,1.29],[-.65,1.4],[.765,1.38],[2.074,1.2]]){
  box(g,yellow,x,.21,s*1.101,w,1.91,.086,.016)
  if(Math.abs(x)<1){
   const a=x+(x>0?-.47:.47)
   box(g,black,a,.17,s*1.155,.146,.26,.055,.024)
   box(g,steel,a,.18,s*1.187,.04,.16,.017)
   for(const y of [-.51,.92])box(g,gray,x+(x>0?.66:-.67),y,s*1.154,.06,.17,.04)
  }
  for(const y of [-.66,1.08])cyl(g,steel,x-.51,y,s*1.15,.019,.018)
 }
 box(g,black,2.08,.24,s*1.15,.87,1.49,.045)
 for(let j=0;j<14;j++)box(g,gray,2.08,-.42+j*.101,s*1.19,.84,.042,.084,.005).rotation.x=.32*s
 box(g,gray,-2,.45,s*1.15,.93,.82,.055,.04)
 box(g,black,-2,.45,s*1.19,.827,.722,.05,.04)
 box(g,0x61868d,-2.04,.55,s*1.224,.47,.218,.024)
 for(let j=0;j<6;j++)cyl(g,[bright,steel,bright,bright,0x15bb74,0xed2814][j],-2.27+j*.104,.268,s*1.224,.032,.03)
 cyl(g,black,-2.24,-.202,s*1.16,.114,.057)
 cyl(g,0xdc2312,-2.24,-.202,s*1.22,.081,.11)
 for(let j=0;j<3;j++)box(g,black,-2.33+j*.31,-.56,s*1.151,.225,.113,.035)
}
for(const [g,s] of [[left,-1],[right,1]]){
 box(g,yellow,2.686*s,.21,0,.105,1.915,2.277)
 box(g,black,2.749*s,.22,0,.05,1.59,1.895)
 for(let j=0;j<15;j++)box(g,gray,2.79*s,-.49+j*.1,0,.116,.045,1.83,.005).rotation.z=-.34*s
 for(const z of [-1,1])for(const y of [-.63,1.064])cyl(g,steel,2.75*s,y,z,.026,.03,'x')
}
// Diesel block, manifold, filters and hoses
box(motor,gray,.37,-.1,0,1.94,1.05,1.12,.09)
box(motor,steel,.37,.49,0,1.98,.25,1.17,.06)
for(let j=0;j<6;j++){
 const x=-.43+j*.315
 box(motor,0x205d61,x,.713,0,.298,.215,1,.045)
 cyl(motor,steel,x,.32,.6,.064,.24)
 pipe(motor,bright,.044,[[x,.3,.66],[x,.4,.79],[x,.05,.78],[x+.09,.03,.77]])
}
cyl(motor,black,.47,.02,.78,.095,1.87,'x')
for(const x of [-.33,.02,.37])cyl(motor,0xe39c0b,x,-.32,.674,.143,.47,'y')
cyl(motor,gray,.54,.88,-.54,.207,1.56,'x')
pipe(motor,black,.091,[[1,.64,.18],[1.32,.87,.31],[1.66,.86,.27],[1.98,.58,.21]])
cyl(motor,steel,1.41,.03,0,.42,.196,'x')
for(const [x,r,d,c] of [[-1.42,.68,1.48,steel],[-.75,.71,.12,gray],[-2.15,.63,.17,black],[-2.29,.49,.15,steel],[-.57,.3,.26,black]])cyl(alternator,c,x,0,0,r,d,'x')
for(let j=0;j<28;j++){
 const a=j*Math.PI/14
 box(alternator,gray,-1.43,.68*Math.cos(a),.68*Math.sin(a),1.16,.1,.044).rotation.x=a
}
box(alternator,gray,-1.47,.76,0,.94,.35,.85,.05)
box(radiator,black,2.15,.145,0,.26,1.77,1.85)
for(let j=0;j<24;j++)box(radiator,steel,2.3,.145,-.8+j*.07,.04,1.53,.029,0)
cyl(radiator,gray,1.91,.145,0,.2,.27,'x')
for(let j=0;j<8;j++){
 const a=j*Math.PI/4
 box(radiator,steel,1.9,.145+.438*Math.cos(a),.438*Math.sin(a),.09,.591,.206).rotation.x=a
}
// Enclosure trim, recessed door seals, fixings and radiator frame.
const graphite=0x202327, satin=0x969da4, copper=0xc47b3d
function hex(g,x,y,z,r=.022){
 const part=mesh(g,new T.CylinderGeometry(r,r,.017,6),satin,x,y,z)
 part.rotation.x=Math.PI/2
}
for(const [g,s] of [[front,1],[back,-1]]){
 const z=s*1.152
 box(g,graphite,0,1.157,z,5.345,.052,.025,.004)
 box(g,graphite,0,-.725,z,5.345,.04,.025,.004)
 for(const x of [-1.358,.052,1.453])box(g,0x151619,x,.217,z,.019,1.87,.018,.002)
 for(const x of [-.65,.765]){
  for(const a of [-1,1]){
   box(g,0xca8104,x+a*.624,.204,z,.014,1.7,.009,.002)
   box(g,0xca8104,x,.204+a*.85,z,1.25,.014,.009,.002)
  }
  for(const y of [-.51,.92]){
   const h=x+(x>0?.66:-.67)
   cyl(g,graphite,h,y,z+s*.023,.029,.21,'y')
   for(const k of [-1,1])cyl(g,satin,h,y+k*.08,z+s*.023,.03,.017,'y')
  }
 }
 for(const x of [-2.4,-1.6])for(const y of [.11,.79])hex(g,x,y,s*1.218)
 box(g,0xffcf26,-2.24,-.202,s*1.193,.29,.29,.018,.04)
 for(let j=0;j<4;j++)cyl(g,0x89e4ba,-1.725,.46+j*.064,s*1.227,.012,.018)
 for(let j=0;j<9;j++)box(g,graphite,-1.72,-.39+j*.048,z,.4,.024,.021,.005)
 for(const x of [1.59,2.57])for(const y of [-.54,1.02])hex(g,x,y,1.173*s,.026)
 for(let i=0;i<7;i++)box(g,graphite,1.73+i*.118,-.62,z,.066,.094,.012,.001).rotation.z=-.49
 for(const x of [-2.48,-1.55,-.52,.52,1.55,2.48])hex(base,x,-1.215,s*1.134,.026)
 for(const x of [-2.55,2.55])box(base,0x111317,x,-1.325,s*.9,.4,.05,.33)
}
for(const x of [-1.95,1.95])for(const t of [-1,1])cyl(roof,steel,x+t*.16,1.403,.085,.029,.035,'y')
for(let i=0;i<6;i++){
 const x=-.43+i*.315
 for(const z of [-.36,.36])cyl(motor,satin,x,.825,z,.042,.032,'y')
 pipe(motor,copper,.021,[[x,.82,0],[x,.94,.06],[x,.95,.48],[x,.8,.67],[x,.43,.67]])
 for(let j=0;j<3;j++)box(motor,0x103538,x,.72,.502-j*.001,.18,.018,.017).position.y+=j*.037-.036
 hex(motor,x,.52,.591,.033)
}
for(const x of [-.33,.02,.37]){
 for(const y of [-.13,-.49])cyl(motor,graphite,x,y,.674,.147,.037,'y')
 cyl(motor,steel,x,-.083,.674,.156,.051,'y')
}
for(let j=0;j<12;j++){
 const a=j*Math.PI/6
 cyl(alternator,satin,-.665,.615*Math.sin(a),.615*Math.cos(a),.036,.068,'x')
}
for(let j=0;j<28;j++)box(radiator,graphite,2.324,-.56+j*.052,0,.011,.014,1.65,0)
for(const [x,z] of [[1.05,.64],[.83,.72]]){
 pipe(motor,0x13181a,.041,[[x,.19,.59],[x,.31,z+.1],[x+.28,.57,z+.14],[1.68,.56,z],[1.93,.44,z]])
}
const shadow=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.2}))
shadow.rotation.x=-Math.PI/2
scene.add(shadow)
const pad=document.createElement('canvas');pad.width=pad.height=256
const ctx=pad.getContext('2d'),fade=ctx.createRadialGradient(128,128,0,128,128,128)
fade.addColorStop(0,'#0009');fade.addColorStop(.62,'#0005');fade.addColorStop(1,'#0000')
ctx.fillStyle=fade;ctx.fillRect(0,0,256,256)
const contact=new T.Mesh(new T.PlaneGeometry(7.1,3.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false}))
contact.rotation.x=-Math.PI/2;root.add(contact)
// Softboxes reflected by the enamel and the dark metal base.
const studio=document.createElement('canvas')
studio.width=1024;studio.height=512
const sky=studio.getContext('2d')
const horizon=sky.createLinearGradient(0,0,0,512)
;[[0,'#2c3036'],[.46,'#111419'],[.53,'#797c83'],[1,'#646771']].forEach(([p,c])=>horizon.addColorStop(p,c))
sky.fillStyle=horizon;sky.fillRect(0,0,1024,512)
sky.fillStyle='#fffcf4';sky.fillRect(55,100,244,64);sky.fillRect(442,58,402,90)
sky.fillStyle='#b8c5d5';sky.fillRect(705,168,45,103);sky.fillRect(264,198,28,82)
const env=new T.CanvasTexture(studio)
env.mapping=T.EquirectangularReflectionMapping
env.colorSpace=T.SRGBColorSpace
scene.environment=env
for(const [color,mat] of materials){
 mat.envMapIntensity=color===yellow?.52:.76
 mat.roughness=color===yellow?.34:.41
 mat.metalness=color===yellow?.19:.54
 if(color===yellow)mat.color.setHex(0xffb80b)
}
// Decals are drawn at print resolution and attached to the rotating door.
function printPlate(x,y,z,w,h,paint){
 const art=document.createElement('canvas')
 art.width=768;art.height=Math.round(768*h/w)
 const pen=art.getContext('2d')
 pen.scale(art.width/600,art.width/600)
 paint(pen)
 const map=new T.CanvasTexture(art)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 plate.position.set(x,y,z);front.add(plate)
}
printPlate(-.65,.73,1.164,1.06,.38,p=>{
 p.fillStyle='#171918';p.font='1000 91px Arial';p.fillText('ГЕНПРОКАТ',0,94,596)
 p.fillRect(2,121,592,6);p.font='bold 49px Arial';p.fillText('DIESEL   /   POWER',3,187)
})
printPlate(.77,-.32,1.164,.61,.41,p=>{
 p.fillStyle='#161a1c'
 for(let i=0;i<3;i++){p.beginPath();p.moveTo(100+i*147,32);p.lineTo(193+i*147,32);p.lineTo(267+i*147,190);p.lineTo(174+i*147,190);p.fill()}
 p.font='bold 130px Arial';p.fillText('POWER',63,342,488)
})
printPlate(-2.04,.55,1.239,.46,.214,p=>{
 p.fillStyle='#102625';p.fillRect(0,0,600,280)
 p.fillStyle='#9ffdda';p.font='bold 142px monospace';p.fillText('400 V',46,162)
 p.font='bold 67px monospace';p.fillText('50 Hz',48,244)
})
printPlate(-2,.735,1.221,.58,.083,p=>{p.fillStyle='#ddd';p.font='bold 59px Arial';p.fillText('GENSET CONTROL',8,65,580)})
printPlate(-2.24,-.41,1.17,.23,.075,p=>{p.fillStyle='#101316';p.font='bold 188px Arial';p.fillText('STOP',12,160)})
const walls=[front,back,left,right]
const coatings=new Map()
for(const wall of walls)wall.children.forEach(part=>{
 if(!coatings.has(part.material))coatings.set(part.material,part.material.clone())
 part.material=coatings.get(part.material)
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let open=false,t=0,yaw=-.63,target=yaw,drag,frame,selected=-1
const parts=document.querySelector('#parts'),explain=document.querySelector('#explain')
const captions=['Кожух закрывает узлы и снижает шум.','Дизельный двигатель вращает вал.','Альтернатор превращает вращение в электричество.','Радиатор отводит тепло от двигателя.','Рама служит опорой для всех узлов.']
canvas.tabIndex=-1
const venue=createVenue(T,scene,root,stage,invalidate,reduced)
const inspect=document.querySelector('#inspect')
let show=true
inspect.onclick=()=>{
 show=!show
 stage.classList.toggle('inspect',!show)
 inspect.setAttribute('aria-pressed',String(!show))
 canvas.tabIndex=show?-1:0
 inspect.lastElementChild.textContent=show?'Осмотреть ДГУ':'К сцене'
 canvas.setAttribute('aria-label',show?'Генератор питает свет и экран концертной сцены':'Интерактивная модель генератора. Вращение стрелками')
 if(show){if(open)document.querySelector('#explode').click();t=0;venue.launch()}
 else {yaw=target=-.63}
 invalidate()
}
let previous=0
function draw(now){

 if(!canvas.clientWidth||!canvas.clientHeight){frame=null;return}
 const dt=Math.min(65,now-previous);previous=now
 frame=null
 t+=(Number(open)-t)*(reduced?1:1-Math.exp(-dt/190))
 yaw+=(target-yaw)*(reduced?1:1-Math.exp(-dt/110))
 const aspect=canvas.clientWidth/canvas.clientHeight
 venue.hall.visible=show
 const span=show?Math.max(13.45,11.4*aspect):Math.max(6.93+3.68*t,(4.24+3.45*t)*aspect)
 Object.assign(camera,{left:-span/2,right:span/2,top:span/aspect/2,bottom:-span/aspect/2})
 camera.position.set(0,show?9.12:3.8,15)
 camera.lookAt(0,show?1.8:0,0)
 camera.updateProjectionMatrix()
 root.rotation.y=show?-.42:yaw
 if(show)root.position.set(-2.5,1.35,2.95)
 else root.position.set(0,.12-.38*t,0)
 for(const g of groups){
  g.position.copy(g.userData.delta).multiplyScalar(t)
  if(walls.includes(g)){
   g.visible=t<.63
   g.position.multiplyScalar(.47)
  }
  if(selected===g.userData.index)g.position.y+=.21*t
 }
 for(const mat of coatings.values()){
  mat.opacity=Math.max(0,1-t/.63)
  mat.transparent=Boolean(mat.map)||t>.005
 }
 shadow.position.y=show?0:-1.225-t*.8
 contact.position.y=show?-1.325:shadow.position.y-.11
 const live=show&&venue.update(now)
 renderer.render(scene,camera)
 if(live||Math.abs(Number(open)-t)>.001||Math.abs(target-yaw)>.001)invalidate()
}
function invalidate(){if(!frame)frame=requestAnimationFrame(draw)}
new ResizeObserver(()=>{if(!canvas.clientWidth||!canvas.clientHeight)return;renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);invalidate()}).observe(canvas)
canvas.onpointerdown=e=>{if(show)return;drag=[e.clientX,target];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){target=drag[1]+(e.clientX-drag[0])*.012;invalidate()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{if(show)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowLeft'?-.4:.4;invalidate()}}
document.querySelector('#homeView').onclick=()=>{
 if(open)document.querySelector('#explode').click()
 target=-.63+Math.round((yaw+.63)/(Math.PI*2))*Math.PI*2
 invalidate()
}
document.querySelector('#rotate').onclick=()=>{target+=Math.PI/2;invalidate()}
document.querySelector('#explode').onclick=e=>{
 open=!open;e.currentTarget.setAttribute('aria-expanded',String(open));target=-.63;selected=-1
 stage.classList.toggle('open',open)
 parts.hidden=!open;explain.hidden=true
 e.currentTarget.querySelector('span').textContent=open?'Собрать обратно':'Разобрать'
 for(const b of parts.children)b.classList.remove('chosen')
 invalidate()
}
Array.from(parts.children).forEach((b,i)=>b.onclick=()=>{
 selected=i
 Array.from(parts.children).forEach(el=>el.classList.toggle('chosen',el===b))
 explain.hidden=false;explain.textContent=captions[i]
 target=[-.55,-.34,.42,-1.2,-.55][i];invalidate()
})
})()
