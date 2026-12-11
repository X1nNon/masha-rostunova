const $ = (s,root=document) => root.querySelector(s)
const $$ = (s,root=document) => [...root.querySelectorAll(s)]
const icon = name => '<svg class="ic" aria-hidden="true"><use href="assets/icons.svg#'+name+'"/></svg>'
const photo = id => 'assets/img/'+id+'.webp'
const two = n => String(n).padStart(2,'0')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const route = works.filter(w=>w.pin)
const map = $('#map'), world = $('#world'), pins = $('#pins'), story = $('.story'), viewer = $('#viewer')
const terrain = $('#terrain')
const gallery = $('.gallery'), menu = $('#menu'), burger = $('.burger')
const tg = id => 'https://t.me/masha_rostunova/'+id
const data = {map:map,gallery,artist:$('#artist'),studio:$('#studio')}
let view = 'map', selected = -1, filter='all', fromGallery=false, sequence=route, current
let camera={x:0,y:0,z:1}, target={...camera}, tween, pointer, lock=0, returnedFocus
const clamp = (n,min,max) => Math.max(min, Math.min(max,n))
const narrow = () => matchMedia('(max-width:740px), (max-aspect-ratio: 4/5) and (max-width:1100px)').matches
function marker(w,i) {
  const [x,y,r]=w.pin
  return '<button type="button" class="stop" data-id="'+w.id+'" aria-label="'+w.place+'. '+w.title+'" style="left:'+x/10+'%;top:'+y/10+'%;--i:'+i+';--angle:'+r+'deg"><span class="print"><img src="'+photo(w.id)+'" alt="" draggable="false"><span class="hand">'+w.place+'</span></span><span class="dot"></span></button>'
}
pins.innerHTML=route.map(marker).join('')
function pose(c) {
  camera=c
  world.style.transform='translate3d('+c.x+'px,'+c.y+'px,0) scale('+c.z+')'
  terrain.style.transform=world.style.transform
  world.style.setProperty('--inv',1/c.z)
}
function fly(to,ms=1020) {
  cancelAnimationFrame(tween)
  target=to
  if(reduced.matches || !ms){pose(to);return}
  const origin=camera, start=performance.now()
  function frame(now){
    const t=clamp((now-start)/ms,0,1)
    const a=t<.5?4*t*t*t:1-(-2*t+2)**3/2
    const p={}; for(const k of ['x','y','z']) p[k]=origin[k]+(to[k]-origin[k])*a
    pose(p)
    if(t<1)tween=requestAnimationFrame(frame)
  }
  tween=requestAnimationFrame(frame)
}
function stationary(){return {x:0,y:0,z:1}}
function focusCamera(item,ms){
  if(!item?.pin){fly(stationary(),ms);return}
  const [x,y]=item.pin, z=narrow()?1.65:1.82
  fly({x:innerWidth*(narrow() ? .5:.68)-world.offsetLeft-x/1000*world.offsetWidth*z,
    y:innerHeight*(narrow() ? .28:.51)-world.offsetTop-y/1000*world.offsetHeight*z,z},ms)
}
function freeMode(){
  document.body.classList.add('free')
  $('.intro').inert=true
  $('#home').hidden=false
  $('#home').innerHTML=icon('arrow-left')+'К началу'
  resetLabel()
}
function resetLabel(){
  $('#reset').setAttribute('aria-label',narrow()&&!document.body.classList.contains('free')?'Рассмотреть карту':'Вернуть карту в исходное положение')
}
function limited({x,y,z}){
  const l=world.offsetLeft,t=world.offsetTop,w=world.offsetWidth*z,h=world.offsetHeight*z
  return {x:clamp(x,Math.min(0,innerWidth*.64-w-l),innerWidth*.5-l-w*.24),y:clamp(y,Math.min(0,innerHeight*.64-h-t),Math.max(0,innerHeight*.35-t)),z}
}
function zoom(step){
  const {x,y,z}=target, next=clamp(z*step,.8,3.15)
  const cx=innerWidth*(narrow() ? .5:.58)-world.offsetLeft, cy=innerHeight*.54-world.offsetTop
  freeMode()
  fly(limited({x:cx-(cx-x)*next/z,y:cy-(cy-y)*next/z,z:next}),440)
}
function toggleMenu(open){
  menu.classList.toggle('visible',open)
  burger.setAttribute('aria-expanded',open)
  burger.innerHTML=icon(open?'x':'list')
}
function changeView(name){
  stopJourney()
  toggleMenu(false)
  view=name
  const read=name==='story', layer=!read&&name!=='map'
  document.body.classList.toggle('reading',read)
  document.body.classList.toggle('layer-open',layer)
  document.body.classList.remove('free')
  resetLabel()
  story.hidden=!read
  $('.intro').inert=name!=='map'
  map.inert=name!=='map'
  $('#home').hidden=!read
  for(const k of ['gallery','artist','studio']) data[k].hidden=k!==name
  $$('.mast [data-go]').forEach(el=>{
    const active=(read?(fromGallery?'gallery':'map'):name)===el.dataset.go
    if(active) el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
  })
}
function address(hash,replace=false){
  if(location.hash!=='#'+hash) history[replace?'replaceState':'pushState']({},'','#'+hash)
}
function show(name,push=true) {
  const goBack=view==='story'&&name==='gallery'&&fromGallery
  const pos=galleryPosition
  changeView(name)
  if(name==='map'){
    fly(stationary(),780)
    selected=-1;fromGallery=false;sequence=route
  }else if(name==='gallery'){
    if(!goBack||!$('.tile')){drawGallery();gallery.scrollTop=0}
    else gallery.scrollTop=pos
  }else data[name].scrollTop=0
  if(push)address(name)
}
function filtered(){
  return works.filter(w=>filter==='all'||(filter==='route'?w.pin:w.available))
}
function drawGallery(){
  $$('.filter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter))
  $('.collection').innerHTML=filtered().map((w,i)=>'<button class="tile" data-work="'+w.id+'" style="--i:'+i+'"><img alt="" loading="lazy" src="'+photo(w.id)+'"><strong>'+w.title+'</strong><small>'+(w.date?w.date+' · ':'')+w.size+' см</small></button>').join('')
}
function external(url,label){return '<a href="'+url+'" rel="noopener" target="_blank">'+label+icon('arrow-up-right')+'</a>'}
function openWork(w,viaGallery=false,push=true) {
  const oldView=view
  if(oldView==='gallery')galleryPosition=gallery.scrollTop
  if(view!=='story') returnedFocus=document.activeElement
  const origin=oldView==='map'&&w.pin?$('.stop[data-id="'+w.id+'"] img').getBoundingClientRect():null
  fromGallery=viaGallery
  sequence=fromGallery?filtered():route
  if(!sequence.includes(w)){filter='all';sequence=works;fromGallery=true}
  current=w;selected=sequence.indexOf(w)
  lock=performance.now()+(reduced.matches?130:850)
  changeView('story')
  $('#home').innerHTML=icon('arrow-left')+(fromGallery?'В галерею':'Вся карта')
  const photoBox=w.photo?'<button class="photo print" data-look="place" aria-label="Увеличить фото. '+w.label+'"><img alt="" src="'+photo(w.photo)+'"><span>'+w.label+'</span></button>':''
  const art='<button class="art print" data-look="art" aria-label="Рассмотреть картину"><img alt="'+w.title+'" src="'+photo(w.id)+'"><span class="expand">'+icon('arrows-out-simple')+'</span></button>'
  const credit=external(tg(w.post),'Рассказ Маши')
  const msg='https://vk.me/masha_rostunova?text='+encodeURIComponent('Здравствуйте, Маша! Подскажите, пожалуйста, можно ли посмотреть картину "'+w.title+'" в мастерской?')
  const links=external(msg,w.available?'Уточнить наличие':'Спросить о картине')+credit+(w.audio?external(tg(w.audio),'Аудиогид'):'')
  const html='<div class="words '+(w.title.length>29?'long':'')+'"><div class="loc">'+icon('map-pin')+w.place+'</div><h2 tabindex="-1">'+w.title+'</h2><div class="measure">Холст, масло &nbsp;·&nbsp; '+w.size+'&nbsp;см'+(w.date?' &nbsp;·&nbsp; '+w.date:'')+'</div>'+w.text.map(s=>'<p>'+s+'</p>').join('')+'<div class="links">'+links+'</div></div><div class="exhibit">'+art+photoBox+'</div>'
  $('.spread').innerHTML=html
  $('.spread').scrollTop=0
  $('.index').textContent=two(selected+1)+' / '+two(sequence.length)
  $('#next').innerHTML=(selected===sequence.length-1?(fromGallery?'Галерея':'Вся карта'):'Дальше')+icon(selected===sequence.length-1?'arrow-counter-clockwise':'arrow-right')
  focusCamera(w)
  const card=$('.art'), im=$('img',card)
  const animateArt=()=>{
    if(!card.isConnected||reduced.matches)return
    const dest=card.getBoundingClientRect()
    const dx=origin?origin.x+origin.width/2-dest.x-dest.width/2:Math.min(110,innerWidth*.18)
    const dy=origin?origin.y+origin.height/2-dest.y-dest.height/2:22
    card.animate([{translate:dx+'px '+dy+'px',scale:origin?origin.width/dest.width:.86,opacity:origin ? .8 : 0,rotate:'-6deg'},{translate:'0 0',scale:1,opacity:1,rotate:'0deg'}],{duration:820,easing:'cubic-bezier(.2,.75,.16,1)'})
  }
  if(im.complete)animateArt();else im.addEventListener('load',animateArt,{once:true})
  if(push)address((fromGallery?'gallery/':'walk/')+w.id,oldView==='story')
  if(document.body.matches(':focus-within')&&document.activeElement.matches(':focus-visible'))$('.words h2').focus({preventScroll:true})
}
function back(){
  const old=returnedFocus
  show(fromGallery?'gallery':'map')
  if(old?.isConnected&&!old.closest('[hidden]'))old.focus({preventScroll:true})
}
// Interpolate over the same Bézier curve that is drawn between the prints.
const path=$('#track'), length=path.getTotalLength()
const distances=route.map(({pin:[x,y]})=>{
  let best=Infinity,at=0
  for(let distance=0;distance<=length;distance+=2){
    const p=path.getPointAtLength(distance),d=Math.hypot(p.x-x,p.y-y)
    if(d<best){best=d;at=distance}
  }
  return at
})
let journey, galleryPosition=0
function stopJourney(){
  if(!journey)return
  cancelAnimationFrame(journey)
  journey=null
  document.body.classList.remove('travelling')
  $$('.ink-trail,.traveller,.waypoint').forEach(el=>el.remove())
  $$('.point').forEach(el=>el.classList.remove('point'))
}
function travel(to){
  const from=distances[selected],end=distances[to]
  const origin=camera, start=performance.now(),duration=1180
  cancelAnimationFrame(tween)
  document.body.classList.add('travelling')
  for(const n of [selected,to]) pins.children[n].classList.add('point')
  const trail=path.cloneNode(false)
  trail.removeAttribute('id');trail.classList.add('ink-trail')
  $('.route').append(trail)
  const point=document.createElement('div');point.className='traveller';world.append(point)
  const note=document.createElement('div')
  note.className='waypoint'
  note.innerHTML='<span>'+two(to+1)+' / '+two(route.length)+'</span>'+route[to].place
  map.append(note)
  function step(now){
    const t=clamp((now-start)/duration,0,1)
    const ease=v=>.5-.5*Math.cos(Math.PI*clamp(v,0,1))
    const d=from+(end-from)*ease((t-.18)/.78)
    const p=path.getPointAtLength(d),a=ease(t/.42)
    point.style.left=p.x/10+'%';point.style.top=p.y/10+'%'
    trail.style.strokeDasharray='0 '+Math.min(from,d)+' '+Math.abs(d-from)+' '+length
    const z=origin.z+((narrow()?1.29:1.17)-origin.z)*a
    const x=innerWidth*(narrow() ? .48:.62)-world.offsetLeft-p.x*world.offsetWidth*z/1000
    const y=innerHeight*(narrow() ? .5:.56)-world.offsetTop-p.y*world.offsetHeight*z/1000
    pose({x:origin.x+(x-origin.x)*a,y:origin.y+(y-origin.y)*a,z})
    if(t<1)journey=requestAnimationFrame(step)
    else openWork(route[to])
  }
  journey=requestAnimationFrame(step)
}
function advance(dir){
  if(journey)return
  if(view==='map'){
    if(dir===1)openWork(route[0])
    return
  }
  if(view!=='story')return
  const next=selected+dir
  if(next<0||next>=sequence.length){back();lock=performance.now()+650;return}
  if(!fromGallery&&!reduced.matches)travel(next)
  else openWork(sequence[next],fromGallery)
}
function restore(){
  if(viewer.open)viewer.close()
  const [page,id]=location.hash.slice(1).split('/')
  const item=works.find(w=>w.id===id)
  if(item&&(page==='gallery'||page==='walk'))openWork(item,page==='gallery',false)
  else show(Object.hasOwn(data,page)?page:'map',false)
}
function look(mode){
  const w=current, both=mode==='both'
  const img=(id,alt)=>'<img src="'+photo(id)+'" alt="'+alt+'">'
  $('.slides').innerHTML=(mode!=='place'?img(w.id,w.title):'')+(mode!=='art'?img(w.photo,w.label):'')
  const place=places[w.photo]
  let cap='«'+w.title+'» · Маша Ростунова'
  if(mode!=='art'){
    const cc=place&&place[2]==='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by-sa/4.0/'
    const who=place?'<a target="_blank" rel="noopener" href="'+commons+place[1]+'">'+place[0]+'</a>, <a target="_blank" rel="noopener" href="'+cc+'">'+place[2]+'</a>':'Маша Ростунова'
    cap=(both?cap+'<br>':'')+w.label+' · '+who
  }
  $('.caption').innerHTML=cap
  $('.switches').innerHTML=w.photo?[['art','Картина'],['place',w.detail?'Фактура':'Фото'],['both','Рядом']].map(([key,text])=>'<button data-look="'+key+'" aria-pressed="'+(key===mode)+'">'+text+'</button>').join(''):''
  if(!viewer.open)viewer.showModal()
}
document.addEventListener('click',e=>{
  const el=e.target.closest('a,button')
  if(!el){if(!menu.contains(e.target))toggleMenu(false);return}
  if(el.dataset.go){e.preventDefault();show(el.dataset.go);return}
  if(el.dataset.id){if(performance.now()>blockClick)openWork(works.find(w=>w.id===el.dataset.id));return}
  if(el.dataset.work){openWork(works.find(w=>w.id===el.dataset.work),true);return}
  if(el.dataset.filter){filter=el.dataset.filter;drawGallery();return}
  if(el.dataset.look){look(el.dataset.look);return}
  if(el===burger){toggleMenu(!menu.classList.contains('visible'));return}
  if(el.matches('.close'))viewer.close()
  switch(el.id){
    case 'start':openWork(route[0]);break
    case 'prev':advance(-1);break
    case 'next':advance(1);break
    case 'home':view==='story'?back():show('map');break
    case 'zoomIn':zoom(1.3);break
    case 'zoomOut':zoom(1/1.3);break
    case 'reset':
      if(narrow()&&!document.body.classList.contains('free')){
        freeMode()
        fly({x:innerWidth*.5-world.offsetLeft-world.offsetWidth*.512*1.48,y:innerHeight*.52-world.offsetTop-world.offsetHeight*.50*1.48,z:1.48},700)
      }else show('map')
      break
    case 'audio':sound();break
  }
})
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.matches('.slides'))viewer.close()})
window.addEventListener('popstate',restore)
window.addEventListener('resize',()=>{
  resetLabel()
  if(view==='story')focusCamera(current,0)
  else if(view==='map'&&document.body.classList.contains('free'))fly(limited(camera),0)
})
document.addEventListener('keydown',e=>{
  if(viewer.open){
    if(current.photo&&['ArrowLeft','ArrowRight'].includes(e.key)){
      const btns=$$('.switches button'),i=btns.findIndex(b=>b.getAttribute('aria-pressed')==='true')
      look(btns[(i+(e.key==='ArrowRight'?1:2))%3].dataset.look)
    }
    return
  }
  if(e.key==='Escape'){
    if(menu.classList.contains('visible')){toggleMenu(false);burger.focus()}
    else if(view==='story')back();else show('map')
    return
  }
  if(!['map','story'].includes(view)||e.ctrlKey||e.metaKey||e.altKey)return
  if(view==='map'&&['+','=','-'].includes(e.key)){zoom(e.key==='-'?1/1.3:1.3);return}
  if(e.target.closest('.words')&&['ArrowUp','ArrowDown'].includes(e.key)&&$('.words').scrollHeight>$('.words').clientHeight)return
  if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
    e.preventDefault();advance(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1)
  }
})
// A single flick of a touchpad should never skip two stops.
let total=0, lastWheel=0, blockClick=0
window.addEventListener('wheel',e=>{
  if(viewer.open||!['map','story'].includes(view)||e.ctrlKey||menu.classList.contains('visible'))return
  const now=performance.now(),dy=e.deltaY*(e.deltaMode===1?20:1),inside=narrow() ? e.target.closest('.spread') : e.target.closest('.words,.spread')
  if(inside&&inside.scrollHeight>inside.clientHeight+2&&((dy>0&&inside.scrollTop+inside.clientHeight<inside.scrollHeight-2)||(dy<0&&inside.scrollTop>2)))return
  if(view==='map'&&document.body.classList.contains('free')){
    if(Math.abs(dy)>1&&now-lastWheel>100)zoom(dy>0?1/1.15:1.15)
    lastWheel=now;return
  }
  const gap=now-lastWheel;lastWheel=now
  if(now<lock||Math.abs(dy)<2)return
  if(gap>170||total*dy<0)total=0
  total+=dy
  if(Math.abs(total)>=38){advance(Math.sign(total));total=0}
},{passive:true})
map.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  pointer={x:e.clientX,y:e.clientY,t:performance.now(),c:camera,touch:e.pointerType==='touch',free:document.body.classList.contains('free')}
})
map.addEventListener('pointermove',e=>{
  if(!pointer||!e.isPrimary)return
  const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y
  if(!pointer.drag&&Math.hypot(dx,dy)<9)return
  if(!pointer.drag&&pointer.touch&&!pointer.free&&Math.abs(dy)>Math.abs(dx)*1.25)return
  if(!pointer.drag){map.setPointerCapture(e.pointerId);map.classList.add('dragging');pointer.drag=true;freeMode()}
  const {x,y,z}=pointer.c
  fly(limited({x:x+dx,y:y+dy,z}),0)
})
function release(e){
  if(!pointer)return
  const dy=pointer.y-e.clientY
  if(pointer.drag){blockClick=performance.now()+240;map.classList.remove('dragging')}
  else if(e.type==='pointerup'&&pointer.touch&&!pointer.free&&dy>42){blockClick=performance.now()+500;advance(1)}
  pointer=null
}
map.addEventListener('pointerup',release)
map.addEventListener('pointercancel',release)
let swipe
story.addEventListener('touchstart',e=>{
  if(e.touches.length===1)swipe={x:e.touches[0].clientX,y:e.touches[0].clientY,top:$('.spread').scrollTop}
},{passive:true})
story.addEventListener('touchend',e=>{
  if(!swipe||viewer.open)return
  const dx=swipe.x-e.changedTouches[0].clientX,dy=swipe.y-e.changedTouches[0].clientY
  const spread=$('.spread')
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)advance(Math.sign(dx))
  else if(Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)*1.6&&Math.abs(spread.scrollTop-swipe.top)<3)advance(Math.sign(dy))
  swipe=null
},{passive:true})
// Original ambient loop. No network calls or sound until the visitor opts in.
let audio, output, enabled=false
function sound(){
  if(!audio){
    audio=new AudioContext()
    output=audio.createGain();output.gain.value=0;output.connect(audio.destination)
    const len=audio.sampleRate*8,noise=audio.createBuffer(1,len,audio.sampleRate),channel=noise.getChannelData(0)
    for(let i=0;i<len;i++)channel[i]=Math.random()*2-1
    const surf=audio.createBufferSource(), filter=audio.createBiquadFilter()
    surf.buffer=noise;surf.loop=true;filter.type='lowpass';filter.frequency.value=550
    surf.connect(filter).connect(output);surf.start()
    function swell(param,depth,rate){
      const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=rate;gain.gain.value=depth
      osc.connect(gain).connect(param);osc.start()
    }
    swell(filter.frequency,350,.083)
    ;[146.83,220,293.66,369.99,440,554.36].forEach((f,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain()
      osc.frequency.value=f;gain.gain.value=.017/(i+1)**.5
      swell(gain.gain,gain.gain.value,.038+i*.013)
      osc.connect(gain).connect(output);osc.start()
    })
  }
  enabled=!enabled
  if(enabled)audio.resume()
  output.gain.setTargetAtTime(enabled ? .38 : 0,audio.currentTime,.25)
  $('#audioText').textContent=enabled?'Звук включён':'Звук выключен'
  $('#audio').setAttribute('aria-pressed',enabled)
  $('#audio').title=enabled?'Выключить звук':'Включить звук'
}
document.addEventListener('visibilitychange',()=>{if(audio&&enabled)document.hidden?audio.suspend():audio.resume()})
restore()
