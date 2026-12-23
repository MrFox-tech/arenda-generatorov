const $=s=>document.querySelector(s)
const icons={
up:'M5 19 19 5M6 5h13v13',arrow:'M3 12h18m-7-7 7 7-7 7',
pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M8 7h8M8 12h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2m3.8 0h.2',
truck:'M1 6h13v12H9M4 18H2v-5m12-4h5l4 5v4h-1m-5 0h-3M1 10h6m-5 3h3M9 18a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0m13 0a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',
tool:'M21 5a6 6 0 0 1-7 8L6 21a2.6 2.6 0 0 1-3.6-3.6L11 9a6 6 0 0 1 8-7l-4 4 3 3Z',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
support:'M3 14v-3a9 9 0 1 1 18 0v5q0 5-6 5h-3M3 11h4v7H5q-2 0-2-2ZM21 11h-4v7h3',
menu:'M2 5h20M2 12h20M2 19h20',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
rotate:'M3 12c0-6 18-6 18 0 0 5-12 6-16 3m0 0 4-2m-4 2 2 4M12 3v3m0 12v3'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const menu=$('#menu')
document.addEventListener('click',e=>{
 const show=menu.contains(e.target)&&!$('nav').classList.contains('show')
 $('nav').classList.toggle('show',show)
 menu.setAttribute('aria-expanded',show)
})
// Тарифы в HTML доступны без JavaScript и используются в обоих расчётах.
const fleet=Array.from(document.querySelectorAll('#grid .card'),card=>{
 const {kw,code,hour,delivery}=card.dataset
 return {card,kw:Number(kw),code,name:kw+' кВт'+(code?' · DCA '+code:''),
  price:Number(card.querySelector('data').value),hour:Number(hour),delivery:Number(delivery),period:Number(hour)?'смена':'6 часов'}
})
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽'
const ranges=[['Все модели',0,440],['До 20 кВт',0,20],['30–64 кВт',30,64],['80–160 кВт',80,160],['От 216 кВт',216,440]]
let filter=0,limit=6
const events=[]
function track(action){events.push({action,time:Date.now()})}
const query=$('#query')
function matchingModels(){
 const [,min,max]=ranges[filter]
 const term=query.value.toLowerCase().replace(/дизельн[а-яё]*|генератор[а-яё]*|аренд[а-яё]*|станци[а-яё]*|дгу/g,'')
  .replace(/[дd][сc][аa]/g,'dca').replace(/[кk]вт|[кk]w/g,'k').replace(/[^а-яёa-z0-9]/g,'')
 return fleet.filter(m=>{
  if(m.kw<min||m.kw>max)return false
  if(!term)return true
  const code=m.code.toLowerCase()
  if(/^\d+k?$/.test(term))return m.kw===Number(term.replace('k',''))
  if(term.startsWith('dca'))return !!code&&code.startsWith(term.slice(3))
  return !!code&&[code,m.kw+'kdca'+code,m.kw+'dca'+code].includes(term)
 })
}
function catalog(){
 const list=matchingModels()
 $('#filters').innerHTML=ranges.map(([label],i)=>`<button aria-pressed="${i===filter}" class="${i===filter?'active':''}">${label}</button>`).join('')
 const visible=new Set(list.slice(0,limit))
 for(const m of fleet)m.card.hidden=!visible.has(m)
 $('#empty').hidden=!!list.length
 $('#matches').textContent='Показано '+visible.size+' из '+list.length
 $('#more').hidden=list.length<=limit
 if(!list.length)track('empty')
}
$('#filters').onclick=e=>{if(e.target.tagName==='BUTTON'){filter=[...e.currentTarget.children].indexOf(e.target);limit=6;catalog();$('#filters .active').focus({preventScroll:true})}}
query.oninput=()=>{limit=6;catalog()}
$('#more').onclick=()=>{limit+=6;catalog()}
catalog()
const dialog=$('dialog'),content=$('#content')
function show(html, product=false){
 dialog.classList.toggle('product-view',product)
 content.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.setAttribute("aria-label",content.querySelector("h3").textContent)
 $('.close').focus({preventScroll:true})
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
}
$('#grid').onclick=e=>{
 if(e.target.id==='reset'){query.value='';filter=0;limit=6;catalog();return}
 const card=e.target.closest('.card')
 if(!card)return
 const m=fleet.find(item=>item.kw===+card.dataset.kw)
 productCard(m)
}
// Дополнительные опции. Цены хранятся локально.
const accessories={
 fuel:['Дизельное топливо',75,'л'],
 lead:['Удлинитель',270],
 fire:['Огнетушитель',900],
 cable:['Силовой кабель',170],
 box:['Распредкоробка',4300],
 cover:['Кабельный трап',600],
 fence:['Барьер безопасности',500]
}
function available(m){
 return [...(m.hour?['cable','box']:['fuel','lead','fire']),'cover','fence']
}
function addOnTotal(m,qty){
 return available(m).reduce((sum,k)=>sum+(qty[k]||0)*accessories[k][1],0)
}
function renderExtras(host,m,qty,changed){
 const keys=available(m)
 host.innerHTML=`<details class="addons"><summary>Дополнительные опции <span></span></summary>
 ${keys.map(k=>{
  const [name,price,unit]=accessories[k]
  return `<div class="addon" data-key="${k}">
   ${unit?'<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M16 3C11 10 6 16 6 20a10 10 0 0 0 20 0c0-4-5-10-10-17zM10 19q0 6 6 6"/></svg>':`<img loading="lazy" src="assets/extras/${price}.jpg" width="44" height="44" alt="">`}
   <div>${name}<small>${money(price)}${unit?' / л':''}</small></div>
   <div class="count"><button type="button" aria-label="Уменьшить — ${name}" data-n="-1">−</button>
   <input type="text" inputmode="numeric" aria-label="${name}, количество${unit?', л':''}" maxlength="4" value="${qty[k]||0}">
   <button type="button" aria-label="Добавить — ${name}" data-n="1">+</button></div></div>`
 }).join('')}</details>`
 const total=host.querySelector('summary span')
 function refresh(){
  const price=addOnTotal(m,qty)
  total.textContent=price?'+'+money(price):keys.length
 }
 host.querySelectorAll('.addon').forEach(row=>{
  const k=row.dataset.key,field=row.querySelector('input')
  const sync=()=>{
   row.querySelector('[data-n="-1"]').disabled=!qty[k]
   row.querySelector('[data-n="1"]').disabled=qty[k]===9999
   row.classList.toggle('picked',!!qty[k])
   refresh()
  }
  function apply(n){
   qty[k]=Math.max(0,Math.min(9999,n))
   field.value=qty[k]
   sync();changed()
  }
  field.oninput=e=>{
   e.stopPropagation()
   field.value=field.value.replace(/[^0-9]/g,'').slice(0,4)
   qty[k]=Number(field.value)
   sync();changed()
  }
  field.onfocus=()=>field.select()
  field.onblur=()=>field.value=qty[k]||0
  row.querySelectorAll('button').forEach(btn=>btn.onclick=()=>apply((qty[k]||0)+Number(btn.dataset.n)))
  sync()
 })
}
const operatorFee=6500
function rentalCost(model,hours,shipping,staff,qty={}){
 return model.price+hours*model.hour+(shipping?2*model.delivery:0)+(staff?operatorFee:0)+addOnTotal(model,qty)
}
function productCard(m){
 track('model')
 content.oninput=null
 const models=matchingModels(), index=models.indexOf(m)
 const code=m.name.split(' · ')[1]
 const period=m.hour?'за смену':'за 6 часов'
 const navigate=models.length>1
 show(`<div class="equipment">
 <div class="product-photo">
  <button type="button" class="magnify" aria-label="Увеличить фото" aria-pressed="false">
   <img class="product" src="assets/${m.kw}.jpg" width="600" height="600" alt="Генератор ${m.name}">
   <span>${icon('search')}</span>
  </button>
  ${navigate?`<div class="browse"><button data-step="-1" aria-label="Предыдущий генератор">${icon('arrow')}</button>
  <span>${String(index+1).padStart(2,'0')} <em>/ ${String(models.length).padStart(2,'0')}</em></span>
  <button data-step="1" aria-label="Следующий генератор">${icon('arrow')}</button></div>`:''}
 </div>
 <div class="product-info">
  <div class="caption">Аренда генератора</div>
  <h3>${m.kw} кВт${code?` <span>${code}</span>`:''}</h3>
  <div class="base-price"><b>${money(m.price)}</b> ${period}</div>
  ${m.hour?`<div class="runtime"><label for="runtime">Машиночасы<small>${money(m.hour)} за час</small></label>
   <div><button data-diff="-1" aria-label="На час меньше">−</button><output id="runtime">6</output><button data-diff="1" aria-label="На час больше">+</button></div></div>`:''}
  <label class="extra"><input type="checkbox" id="roundTrip"><span>Доставка и вывоз<small>Москва и до 10 км за МКАД<br>${money(m.delivery)} в одну сторону</small></span><b>+ ${money(2*m.delivery)}</b></label>
  <label class="extra"><input type="checkbox" id="technician"><span>Оператор на смену</span><b>+ ${money(operatorFee)}</b></label>
  <div id="cardExtras"></div><div class="estimate"><span>Итого</span><output id="cardAmount" aria-live="polite"></output></div>
  <small>Предварительная стоимость с выбранными опциями.</small>
  <!-- <button class="btn yellow" id="price">Перейти к расчёту <i>${icon('arrow')}</i></button> -->
 </div></div>`,true)
 const qty={}
 let hours=m.hour?6:0
 const ship=$('#roundTrip'),staff=$('#technician')
 const recalc=()=>{
  $('#cardAmount').textContent=money(rentalCost(m,hours,ship.checked,staff.checked,qty))
  if(m.hour){
   $('#runtime').textContent=hours
   content.querySelector('[data-diff="-1"]').disabled=hours<=1
   content.querySelector('[data-diff="1"]').disabled=hours>=24
  }
 }
 for(const button of content.querySelectorAll('[data-diff]'))button.onclick=()=>{
  hours=Math.min(24,Math.max(1,hours+Number(button.dataset.diff)))
  recalc()
 }
 renderExtras($('#cardExtras'),m,qty,recalc)
 ship.onchange=staff.onchange=recalc
 recalc()
 for(const button of content.querySelectorAll('[data-step]'))button.onclick=()=>{
  const step=Number(button.dataset.step)
  productCard(models[(index+step+models.length)%models.length])
  content.querySelector('[data-step="'+step+'"]').focus({preventScroll:true})
 }
 const zoom=$('.magnify')
 zoom.onclick=()=>{
  const large=zoom.classList.toggle('enlarged')
  zoom.setAttribute('aria-pressed',String(large))
  zoom.setAttribute('aria-label',large?'Уменьшить фото':'Увеличить фото')
 }
 $('#price')?.addEventListener('click',()=>calculator(m,{hours,ship:ship.checked,staff:staff.checked,qty}))
}
const reserve=1.25
function sizeFor(loads){
 const total=loads.reduce((sum,n)=>sum+Number(n),0)*reserve
 return {total,auto:fleet.find(m=>m.kw>=total)}
}
const tasks=[...document.querySelectorAll('.use-cases details')]
function displayExample(item){
 const loads=item.dataset.loads.split(',').map(Number)
 const labels=item.dataset.labels.split(',')
 const hours=Number(item.dataset.duration)
 const {total,auto}=sizeFor(loads)
 $('#loadLines').replaceChildren(...labels.map((label,i)=>{
  const row=document.createElement('div')
  const value=document.createElement('b')
  value.textContent=loads[i]+' кВт'
  row.append(label,value)
  return row
 }))
 $('#sizingMath').textContent=loads.reduce((a,b)=>a+b,0)+' кВт + 25% запаса = '+total+' кВт'
 $('#rating').textContent=auto.kw+' кВт'
 $('#examplePrice').textContent=money(rentalCost(auto,hours,false,false))
 $('#breakdown').textContent=money(auto.price)+' за смену + '+hours+' ч × '+money(auto.hour)
 $('#editEstimate')?.addEventListener('click',()=>{
  track('example_calc')
  calculator(auto,{hours,loads,labels})
 })
}
for(const task of tasks){
 task.addEventListener('toggle',()=>{
  if(!task.open)return
  for(const other of tasks)if(other!==task)other.open=false
  displayExample(task)
 })
 task.querySelector('summary').addEventListener('click',e=>{if(task.open)e.preventDefault()})
}
displayExample(tasks[0])
function calculator(initial=fleet[6],options={}){
 track('calc')
 show(`<h3>Расчёт аренды</h3>
 <details id="helper"><summary>Не знаете мощность?</summary>
 <small>Введите одновременную нагрузку в кВт. Для предварительного подбора добавим 25% запаса.</small>
 <div class="loads">${(options.labels||['Группа 1','Группа 2','Другое']).map(x=>`<label>${x}<input type="number" step="any" min="0" placeholder="0" inputmode="decimal"></label>`).join('')}</div>
 <small>Укажите потребляемую мощность по группам оборудования. Итоговый подбор подтвердит инженер.</small><b id="hint"></b></details>
 <label>Генератор<select id="unit" name="unit">${fleet.map(m=>`<option value="${m.kw}" ${m===initial?'selected':''}>${m.name}</option>`).join('')}</select></label>
 <label id="time">Машиночасы за смену<input type="number" min="1" max="24" value="6" id="hours"></label>
 <label><input id="ship" type="checkbox">Доставка до 10 км за МКАД и вывоз</label>
 <label><input id="staff" type="checkbox">Оператор на смену</label>
 <div id="calcExtras"></div><div class="total" id="sum" aria-live="polite"></div>
 <small>Расчёт предварительный. Условия смены и комплектацию подтвердит менеджер.</small>
 <button class="btn yellow" id="next">Подготовить заявку</button>`)
 $('#hours').value=options.hours||6
 $('#ship').checked=!!options.ship
 $('#staff').checked=!!options.staff
 const qty={...options.qty}
 let chosen,quote
 function update(e){
  const loads=[...document.querySelectorAll('.loads input')]
  const {total,auto}=sizeFor(loads.map(n=>n.value))
  if(e?.target.id==='unit'){
   loads.forEach(n=>n.value='')
   $('#hint').textContent=''
  }else if(e?.target.closest('.loads')){
   if(auto&&total>0)$('#unit').value=auto.kw
   $('#hint').textContent=loads.some(n=>!n.validity.valid)?'Проверьте нагрузку':!auto?'Нужен индивидуальный подбор':total?'С запасом '+Number(total.toFixed(2))+' кВт → '+auto.kw+' кВт':''
  }
  const model=fleet.find(m=>m.kw===+$('#unit').value)
  if(model!==chosen){
   chosen=model
   for(const k of Object.keys(qty))if(!available(model).includes(k))delete qty[k]
   renderExtras($('#calcExtras'),model,qty,update)
  }
  $('#time').hidden=!chosen.hour
  const invalid=e?.target.id!=='unit'&&(!auto||loads.some(n=>!n.validity.valid))
  const hours=$('#hours')
  const error=invalid?'Уточните нагрузку или выберите модель вручную':chosen.hour&&!hours.validity.valid?'Введите целое число часов от 1 до 24':''
  $('#next').disabled=!!error
  if(error){$('#sum').textContent=error;return}
  const amount=rentalCost(chosen,Number(hours.value),$('#ship').checked,$('#staff').checked,qty)
  let lines=['Аренда · '+chosen.period+' — '+money(chosen.price)]
  function add(name,n){lines.push(name+' — '+money(n))}
  if(chosen.hour)add(hours.value+' ч × '+money(chosen.hour),chosen.hour*Number(hours.value))
  if($('#ship').checked)add('Доставка и вывоз',2*chosen.delivery)
  if($('#staff').checked)add('Оператор',operatorFee)
  for(const k of available(chosen)){
   const [label,rate,unit]=accessories[k]
   if(qty[k])add(label+' × '+qty[k]+(unit?' '+unit:''),rate*qty[k])
  }
  quote=lines.join('\n')+'\nИтого ≈ '+money(amount)
  $('#sum').textContent=quote
 }
 $('#hours').required=true
 content.oninput=update
 if(options.loads){
  $('#helper').open=true
  content.querySelectorAll('.loads input').forEach((el,i)=>el.value=options.loads[i])
  update({target:$('.loads input')})
 }else update()
 $('#next').onclick=()=>{
  const saved=[...content.childNodes]
  order(chosen.name+'\n'+quote,()=>{
   content.replaceChildren(...saved)
   dialog.setAttribute('aria-label','Расчёт аренды')
   content.oninput=update
   dialog.scrollTop=0
  })
 }
}
let captchaLoader,disposeRequest
function loadCaptcha(){
 if(window.smartCaptcha)return Promise.resolve()
 if(!captchaLoader)captchaLoader=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://smartcaptcha.yandexcloud.net/captcha.js'
  script.onload=()=>window.smartCaptcha?resolve():reject()
  script.onerror=reject
  document.head.append(script)
 }).catch(error=>{captchaLoader=null;throw error})
 return captchaLoader
}
function order(quote='',back){
 track('request_open')
 content.oninput=null
 const call='<a href="tel:+74959844604">+7 (495) 984-46-04</a>'
 const online=['arenda-generatorov.ru','www.arenda-generatorov.ru'].includes(location.hostname)
 const share=typeof navigator.share==='function'
 show('<h3>Заявка на аренду</h3>'+(quote?'<div class="total"></div><button id="back">← Изменить расчёт</button>':'')+
  '<form class="rental-request" method="post" action="rental.php">'+
  '<label>Ваше имя<input name="name" autocomplete="name" required maxlength="70"></label>'+
  '<label>Телефон<input type="tel" inputmode="tel" autocomplete="tel" name="phone" placeholder="+7 (___) ___-__-__" required maxlength="24"></label>'+
  '<label>Дата, адрес и пожелания<textarea name="comment" rows="3" maxlength="700"></textarea></label>'+
  '<input type="hidden" name="name2" value="">'+
  (online?'<label class="approval"><input name="consent" type="checkbox" value="1" required><span>Даю согласие на <a target="_blank" rel="noopener">обработку персональных данных</a></span></label><div class="captcha-box"></div>':'')+
  '<div role="status" aria-live="polite"></div><button class="btn yellow" type="submit" disabled></button></form>')
 const form=content.querySelector('form'),{phone,name}=form.elements
 const status=form.querySelector('[role=status]'),submit=form.querySelector('button')
 const idle=online?'Отправить заявку':share?'Поделиться заявкой':'Скопировать заявку'
 let widget,token='',busy=false
 submit.textContent=idle
 disposeRequest=()=>{
  if(widget!==undefined)window.smartCaptcha.destroy(widget)
  disposeRequest=null
 }
 if(quote)content.querySelector('.total').textContent=quote
 if(back)$('#back').onclick=()=>{disposeRequest();back()}
 if(!online)form.addEventListener('input',()=>{status.textContent=''})
 name.oninput=()=>name.setCustomValidity('')
 phone.oninput=e=>{
  phone.setCustomValidity('')
  const raw=phone.value
  if(e.inputType?.startsWith('delete')||phone.selectionStart!==raw.length||/[^\d\s()+-]/.test(raw))return
  let d=raw.replace(/\D/g,'')
  if(raw.startsWith('+')&&!raw.startsWith('+7'))return
  if(d.length===11&&!/^[78]/.test(d))return
  if(d.length!==10||raw.startsWith('+7'))d=d.replace(/^[78]/,'')
  if(d.length>10)return
  phone.value=d?'+7 ('+d.slice(0,3)+(d.length>3?') '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8):''):raw
 }
 function unavailable(){
  status.innerHTML='Отправка недоступна. Позвоните по номеру '+call+'.'
 }
 if(!online)submit.disabled=false
 else fetch('rental.php',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(async config=>{
  if(!config.sitekey||!config.consent)throw Error()
  form.querySelector('.approval a').href=config.consent
  await loadCaptcha()
  if(!form.isConnected)return
  widget=window.smartCaptcha.render(form.querySelector('.captcha-box'),{sitekey:config.sitekey,callback:value=>{token=value;status.textContent=''}})
  submit.disabled=false
 }).catch(unavailable)
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||submit.disabled)return
  const digits=phone.value.replace(/\D/g,'').replace(/^8(?=\d{10}$)/,'7')
  name.setCustomValidity(name.value.trim()?'':'Введите имя')
  phone.setCustomValidity(/^7\d{10}$/.test(digits)&&!/[^\d\s()+-]/.test(phone.value)?'':'Введите номер в формате +7 (___) ___-__-__')
  if(!form.reportValidity())return
  if(!online){
   const text=['Заявка на аренду генератора',quote,name.value.trim(),phone.value,form.elements.comment.value.trim()].filter(Boolean).join('\n')
   status.textContent=''
   busy=submit.disabled=true
   try{
    if(share)await navigator.share({title:'Заявка на аренду',text})
    else{
     await navigator.clipboard.writeText(text)
     status.textContent='Заявка скопирована. Вставьте её в сообщение менеджеру.'
    }
   }catch(error){
    if(error.name!=='AbortError'){
     status.textContent='Скопируйте текст заявки вручную.'
     const summary=document.createElement('textarea')
     summary.readOnly=true
     summary.value=text
     summary.setAttribute('aria-label','Текст заявки')
     status.append(summary)
     summary.select()
    }
   }finally{busy=submit.disabled=false}
   return
  }
  if(!token){status.textContent='Подтвердите, что вы не робот.';return}
  const body=new URLSearchParams(new FormData(form))
  body.set('phone','+'+digits)
  body.set('smart-token',token)
  body.set('quote',quote)
  busy=submit.disabled=true
  submit.textContent='Отправляем…'
  status.textContent=''
  try{
   const response=await fetch('rental.php',{method:'POST',body,signal:AbortSignal.timeout(22000)})
   const result=await response.json()
   if(!form.isConnected)return
   if(response.ok&&result.status==='accepted'){
    track('request_accepted')
    disposeRequest()
    show('<h3>Заявка принята</h3><p>Свяжемся с вами по указанному телефону, чтобы уточнить детали аренды.</p>')
    return
   }
   if(result.status==='invalid'||result.status==='captcha'){
    status.textContent='Проверьте данные и пройдите проверку ещё раз.'
    token=''
    window.smartCaptcha.reset(widget)
    busy=submit.disabled=false
    submit.textContent=idle
    return
   }
   throw Error()
  }catch{
   status.innerHTML='Не удалось подтвердить приём заявки. Уточните по телефону '+call+'.'
   submit.textContent='Отправка не подтверждена'
  }
 }
}
dialog.onclose=()=>{disposeRequest?.();content.oninput=null;content.replaceChildren()}
document.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{
 calculator()
 if(b.hasAttribute('data-sizing'))$('#helper').open=true
})
document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>order())
