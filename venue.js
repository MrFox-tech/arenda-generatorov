// Концертная площадка и трассы питания. Единицы сцены условные.
function createVenue(T,scene,root,stage,invalidate,reduced){
 const hall=new T.Group()
 scene.add(hall)
 const vec=(...a)=>new T.Vector3(...a)
 const lit=(color,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity)})
 const metal=new T.MeshStandardMaterial({color:0x454954,roughness:.48,metalness:.63})
 const dark=new T.MeshStandardMaterial({color:0x0e1116,roughness:.63,envMapIntensity:.22})
 const trim=new T.MeshStandardMaterial({color:0x777e84,metalness:.54})
 const cube=new T.BoxGeometry()
 const barGeo=new T.CylinderGeometry(1,1,1,6)
 const Y=vec(0,1,0)
 function place(geo,mat,x,y,z,parent=hall){
  const o=new T.Mesh(geo,mat)
  o.position.set(x,y,z);parent.add(o);return o
 }
 function box(mat,x,y,z,w,h,d,parent){
  const o=place(cube,mat,x,y,z,parent);o.scale.set(w,h,d);return o
 }
 function rod(a,b,r,mat=trim){
  const v=b.clone().sub(a),mid=a.clone().lerp(b,.5)
  const o=place(barGeo,mat,...mid)
  o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(Y,v.normalize())
 }
 function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  return map
 }
 const flareMap=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [t,a] of [[0,1],[.09,.86],[.21,.45],[.5,.15],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function halo(x,y,z,color,w,h=w){
  const m=new T.SpriteMaterial({map:flareMap,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);hall.add(o)
  return o
 }
 const deck=new T.Group()
 const matFloor=texture(512,512,c=>{
  const g=c.createRadialGradient(256,256,2,256,256,255)
  ;['#292f3d','#232839','#1f2331','#141a2b','#101420'].forEach((col,i)=>g.addColorStop(i/4,col))
  c.fillStyle=g;c.fillRect(0,0,512,512)
  c.strokeStyle='#ffffff0a'
  for(let i=0;i<512;i+=24){c.beginPath();c.moveTo(i,0);c.lineTo(i,512);c.moveTo(0,i);c.lineTo(512,i);c.stroke()}
  c.globalCompositeOperation='destination-in'
  const a=c.createRadialGradient(256,256,105,256,256,251)
  a.addColorStop(0,'black');a.addColorStop(1,'transparent');c.fillStyle=a;c.fillRect(0,0,512,512)
 })
 const floor=place(new T.PlaneGeometry(25,26),new T.MeshBasicMaterial({map:matFloor,transparent:true,depthWrite:false}),0,-.045,1)
 floor.rotation.x=-Math.PI/2;floor.renderOrder=-2
 deck.position.set(1.38,0,-3.02);deck.rotation.y=-.22
 hall.add(deck)
 const truss=(x,y,z,dx,dy,count)=>{
  const point=(i,j)=>vec(x+dx*i/count+(dy?j:0),y+dy*i/count+(dx?j:0),z)
  for(const k of [-.105,.105])rod(point(0,k),point(count,k),.029)
  for(let i=0;i<count;i++)rod(point(i,i%2?.1:-.1),point(i+1,i%2?-.1:.1),.019)
 }
 const violet=lit(0x1979ee),ice=lit(0xbdeaff),gold=lit(0xffcb50)
 const lamps=[],beams=[],lights=[]
 const beamMap=texture(64,256,c=>{
  const grad=c.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'rgba(255,255,255,.82)');grad.addColorStop(.28,'rgba(255,255,255,.25)');grad.addColorStop(1,'rgba(255,255,255,0)')
  c.fillStyle=grad;c.fillRect(0,0,64,256)
 })
 const cone=new T.CylinderGeometry(.042,.72,1,28,1,true)
 cone.translate(0,-.5,0)
 const prev=hall.children.length
 box(dark,0,.24,0,7.56,.48,2.95)
 box(metal,0,.49,0,7.65,.095,3.04)
 box(violet,0,.47,1.53,7.55,.034,.024)
 for(let j=0;j<3;j++){
  box(dark,0,.08+j*.15,2-j*.19,1.93,.155,.38)
  box(ice,0,.15+j*.15,2.19-j*.19,1.93,.018,.02)
 }
 for(const sign of [-1,1]){
  const x=sign*3.47
  for(const z of [-1.23,1.06])truss(x,.53,z,0,3.68,13)
  for(let k=0;k<4;k++){
   const y=3.64-k*.316
   box(dark,sign*2.99,y,1.09,.56,.295,.46)
   box(metal,sign*2.99,y,1.33,.48,.22,.025)
  }
  for(const xx of [2.83,3.34]){
   box(dark,sign*xx,.9,1.21,.49,.72,.58)
   for(const y of [.76,1.06])place(new T.CylinderGeometry(.132,.132,.02,24),metal,sign*xx,y,1.51).rotation.x=Math.PI/2
  }
  for(let j=0;j<4;j++){
   const x=sign*(2.08+j*.29)
   box(violet,x,2.14,-.94,.075,2.6-j*.21,.09)
   box(ice,x,2.14,-.88,.022,2.58-j*.21,.02)
  }
 }
 box(dark,0,4.35,-.1,7.56,.10,2.82)
 for(let j=-6;j<=6;j++)box(metal,j*.57,4.411,-.1,.017,.024,2.82)
 box(metal,0,4.413,1.3,7.56,.024,.044)
 box(metal,0,4.413,-1.5,7.56,.024,.044)
 box(violet,0,4.342,1.32,7.52,.021,.033)
 for(let j=-6;j<=6;j++)box(ice,j*.55,4.12,1.32,.19,.039,.037)
 truss(-3.64,4.15,1.18,7.28,0,28)
 truss(-3.64,4.15,-1.23,7.28,0,28)
 box(dark,0,2.26,-.98,3.96,2.59,.18)
 const display=texture(576,360,()=>{})
 display.generateMipmaps=false;display.minFilter=T.LinearFilter
 const screen=place(new T.PlaneGeometry(3.84,2.4),new T.MeshBasicMaterial({map:display}),0,2.26,-.866)
 const pen=display.image.getContext('2d')
 function pattern(t,level){
  pen.fillStyle='#080916';pen.fillRect(0,0,576,360)
  if(level<.03)return
  const g=pen.createLinearGradient(0,0,576,0)
  ;['#1661ff','#22dbff','#fffde3','#ffa72a','#ffe8a6'].forEach((col,i)=>g.addColorStop(i/4,col))
  pen.strokeStyle=g
  for(let j=0;j<20;j++){
   pen.globalAlpha=.95
   const dy=Math.sin(t*2.35+j*.115)*80
   pen.beginPath();pen.moveTo(-2,200+dy*.54)
   pen.bezierCurveTo(167,-92+9*j+dy,380,462-10*j+dy,578,138-dy)
   pen.lineWidth=2.5;pen.stroke()
  }
  pen.globalAlpha=1
 }
 for(let i=0;i<9;i++){
  const x=(i-4)*.68,color=[0x287eff,0x53caff,0xffbb60][i%3]
  box(dark,x,3.89,1.05,.265,.26,.30)
  const bulb=place(new T.SphereGeometry(.084,12,8),i%3===2?gold:ice,x,3.795,1.205)
  const flare=halo(x,3.79,1.27,color,1.24)
  const beam=place(cone,new T.MeshBasicMaterial({map:beamMap,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color}),x,3.79,1.23)
  lamps.push({bulb,flare});beams.push(beam)
 }
 box(dark,0,.89,.23,2.12,.73,.71)
 box(violet,0,1.24,.6,2.14,.045,.02)
 for(let j=0;j<21;j++)box(j%3?ice:gold,(j-10)*.092,.9,.601,.038,.06+.38*Math.abs(Math.sin(j*.73)),.025)
 for(let i=-3;i<=3;i++){
  const x=i*.75
  box(dark,x,.61,1.32,.235,.18,.26)
  lights.push(halo(x,.736,1.45,i%2?0x46bbff:0xffae51,.89))
  box(i%2?ice:gold,x,.724,1.35,.17,.029,.16)
 }
 lights.push(halo(0,1.78,-1.55,0x2053bc,12,9))
 for(const o of hall.children.slice(prev))deck.add(o)
 const pool=halo(1.25,.04,-.6,0x2353ae,10,2.6)
 // One draw for the audience, leaving an aisle for the two power lines.
 const people=[],pose=new T.Object3D()
 let seed=547
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 function shape(x,y,z,w,h,d,angle=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.z=angle
  pose.updateMatrix();people.push(pose.matrix.clone())
 }
 for(let row=0;row<3;row++){
  for(let j=0;j<16;j++){
   const x=-2.6+j*.31+rnd()*.085
   const z=2.48+row*.43+rnd()*.11
   const h=.83+rnd()*.22
   shape(x,.93*h,z,.071,.089,.079)
   shape(x,.65*h,z,.134,.225*h,.095)
   for(const sign of [-1,1]){
    shape(x+sign*.058,.25*h,z,.052,.28*h,.057)
    const raised=rnd()<.13
    shape(x+sign*.15,(raised?.905:.616)*h,z,.038,.19*h,.04,sign*(raised?-.36:.18))
   }
  }
 }
 const crowd=new T.InstancedMesh(new T.SphereGeometry(1,8,7),new T.MeshStandardMaterial({color:0x101622,metalness:.18,roughness:.5,envMapIntensity:.22}),people.length)
 people.forEach((v,i)=>crowd.setMatrixAt(i,v));deck.add(crowd)
 for(const x of [-1.4,1.3]){
  box(metal,x,.56,3.8,2.64,.028,.028,deck)
  box(metal,x,.10,3.8,2.64,.025,.025,deck)
  for(let j=0;j<14;j++)box(metal,x-1.26+j*.19,.33,3.8,.013,.46,.013,deck)
 }
 const trails=[]
 function cable(points,delay){
  const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
  place(new T.TubeGeometry(path,100,.089,10,false),dark,0,0,0)
  const jacket=place(new T.TubeGeometry(path,100,.091,10,false),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{pulse:{value:0},power:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;uniform float pulse,power;void main(){float h=abs(v.x-pulse);float k=1.-smoothstep(.0,.13,h);float tail=1.-smoothstep(pulse-.03,pulse+.01,v.x);float line=pow(abs(sin(v.y*6.283)),12.);float wave=exp(-max(0.,pulse-v.x)*5.);gl_FragColor=vec4(vec3(1.,.46,.025)*tail*(.09+.62*line+.54*wave)+vec3(1.,.9,.45)*k,1.);}'
  }),0,0,0)
  const tip=halo(0,0,0,0xffb21c,1.56)
  tip.material.depthTest=false
  const socket=path.getPoint(0)
  const tangent=path.getTangent(0)
  for(const [delta,mat,r,len] of [[0,metal,.155,.29],[.14,gold,.128,.045],[.21,dark,.124,.11]]){
   const plug=place(new T.CylinderGeometry(r,r,len,16),mat,...socket.clone().addScaledVector(tangent,delta))
   plug.quaternion.setFromUnitVectors(Y,tangent)
  }
  trails.push({path,tip,jacket,delay})
 }
 cable([[-.89,.58,4.86],[-.7,.15,5.25],[.52,.1,5.64],[3.22,.1,5.25],[4.29,.1,4.18],[3.94,.1,2.89],[2.57,.1,1.89],[2.33,.12,.43],[3,.25,-1.63]],0)
 cable([[-1.21,.58,4.71],[-1.04,.13,5.62],[.68,.105,6.12],[3.76,.10,5.63],[5.16,.11,4.01],[5.13,.10,2.12],[4.13,.11,.99],[4.23,.23,-1.35]],.28)
 const button=stage.querySelector('#startShow')
 const status=stage.querySelector('.show-status')
 let start=0,visible=false,paused=false,done=false
 const materials=[violet,ice,gold].map(m=>[m,m.color.clone()])
 function launch(){
  start=performance.now();done=false;paused=false
  button.setAttribute('aria-pressed','true')
  invalidate()
 }
 button.onclick=()=>{
  if((!done || reduced) && !paused && start){paused=true;done=true;button.setAttribute("aria-pressed","false")}
  else launch()
  invalidate()
 }
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible){if(!start)launch();else invalidate()}
 })
 observer.observe(stage)
 function update(now){
  const t=reduced?6:!start?0:Math.min((now-start)/1000,6)
  const time=paused?0:t
  root.position.y+=Math.sin(time*108)*.016*(1-T.MathUtils.smoothstep(time,.12,.65))
  const level=T.MathUtils.smoothstep(time,1.52,2.02)
  const power=T.MathUtils.smoothstep(time,1.83,2.36)
  const state=time<.15?'Запуск генератора':time<1.78?'Подача питания':'Сцена работает'
  const message=paused?'Питание выключено':state
  if(status.textContent!==message)status.textContent=message
  if(time>=6||reduced)done=true
  const title=reduced?(paused?'Подать питание':'Выключить'):done?(paused?'Подать питание':'Повторить запуск'):'Остановить'
  if(button.lastElementChild.textContent!==title)button.lastElementChild.textContent=title
  stage.classList.toggle('running',level>.6)
  for(const {path,tip,jacket,delay} of trails){
   const u=(time-.24-delay)/1.32
   jacket.material.uniforms.pulse.value=u
   jacket.material.uniforms.power.value=level
   tip.visible=u>0&&u<1
   if(tip.visible)tip.position.copy(path.getPointAt(u))
  }
  for(const [m,c] of materials)m.color.copy(c).multiplyScalar(.024+level)
  for(let i=0;i<beams.length;i++){
   const b=beams[i],v=T.MathUtils.smoothstep(time,1.58+.095*Math.abs(i-4),2.22+.095*Math.abs(i-4))
   const dir=vec(1.86*Math.sin(i*1.88+time*1.26),-3.46,2.55+.87*Math.cos(i+time))
   b.visible=v>0;b.scale.y=dir.length()
   b.quaternion.setFromUnitVectors(vec(0,-1,0),dir.normalize())
   b.material.opacity=v*.42
   lamps[i].flare.material.opacity=v
  }
  for(const light of lights)light.material.opacity=power*.81
  pool.material.opacity=level*.58
  pattern(time,power);display.needsUpdate=true
  screen.material.color.setScalar(.13+.87*power)
  return visible&&!done&&!reduced&&!document.hidden
 }
 return {hall,update,launch}
}
