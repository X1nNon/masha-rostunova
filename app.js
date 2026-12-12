const $ = (s,root=document) => root.querySelector(s)
const $$ = (s,root=document) => [...root.querySelectorAll(s)]
const icon = name => '<svg class="ic" aria-hidden="true"><use href="assets/icons.svg#'+name+'"/></svg>'
const photo = id => 'assets/img/'+id+'.webp'
const two = n => String(n).padStart(2,'0')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const route = works.filter(w=>w.pin)
const album = chapters.flatMap(section=>section.ids.map(id=>works.find(w=>w.id===id)))
const partnerOf = w => w.partner && works.find(item=>item.id===w.partner)
const onMap = w => w.pin || partnerOf(w)?.pin
const map = $('#map'), world = $('#world'), pins = $('#pins'), story = $('.story'), viewer = $('#viewer')
const terrain = $('#terrain')
const gallery = $('.gallery'), menu = $('#menu'), burger = $('.burger')
const tg = id => 'https://t.me/masha_rostunova/'+id
const data = {map:map,gallery,artist:$('#artist'),studio:$('#studio')}
const loupe = createLoupe(viewer,look,detailAddress)
let view = 'map', selected = -1, filter='all', fromGallery=false, sequence=route, current
let camera={x:0,y:0,z:1}, tween, lock=0, returnedFocus
const clamp = (n,min,max) => Math.max(min, Math.min(max,n))
const narrow = () => matchMedia('(max-width:740px), (max-aspect-ratio: 4/5) and (max-width:1100px)').matches
function marker(w,i) {
  const [x,y,r]=w.pin
  const extra=w.partner?'<img class="second-print" src="'+photo(w.partner)+'" alt="">':''
  return '<button type="button" class="stop" data-id="'+w.id+'" aria-label="'+w.place+'. '+(w.partner?'Два этюда из дома Шишкина':w.title)+'" style="left:'+x/10+'%;top:'+y/10+'%;--i:'+i+';--angle:'+r+'deg">'+extra+'<span class="print"><img src="'+photo(w.id)+'" alt="" draggable="false"><span class="hand">'+w.place+'</span></span><span class="dot"></span></button>'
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
// Ссылка на фрагмент открывает и саму работу, и лупу в нужной точке.
function detailAddress(item,index){
  if(!['story','artist'].includes(view))return
  const root=view==='artist'?'artist':(fromGallery?'gallery/':'walk/')+current.id
  if(item)address(root+'/details/'+item.id+'/'+(index+1),true)
  else if(location.hash.startsWith('#'+root+'/details/'))address(root,true)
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
function filtered(mode=filter){
  return album.filter(w=>mode==='all'||(mode==='route'?onMap(w):w.available))
}
const specs=w=>[w.date,'Холст, масло',w.size+'&nbsp;см'].filter(Boolean).join(' &nbsp;·&nbsp; ')
function feature(w){
  return '<button class="tile feature" data-work="'+w.id+'" style="--scene:url('+photo(w.id)+')">'+
    '<span class="feature-picture"><img src="'+photo(w.id)+'" alt=""></span>'+
    '<span class="feature-info"><span class="loc">'+icon('map-pin')+w.place+'</span>'+
    '<strong>'+w.title+'</strong><span class="specs">'+specs(w)+'</span>'+
    '<span class="feature-note">'+notes[w.id]+'</span>'+
    '<span class="discover">'+(w.partner?'Оба этюда':'История картины')+icon('arrow-right')+'</span></span></button>'
}
function smaller(w){
  return '<button class="tile companion" data-work="'+w.id+'">'+
    '<span class="shelf"><img loading="lazy" src="'+photo(w.id)+'" alt=""></span>'+
    '<span class="label"><strong>'+w.title+'</strong><span class="specs">'+specs(w)+'</span>'+
    '<span class="note">'+notes[w.id]+'</span></span></button>'
}
function chapterHeading(c,index){
  const n=c.items.length
  const count=n+' '+(n===1?'работа':n<5?'работы':'работ')
  return '<header class="chapter-heading">'+
    '<div class="chapter-meta">Глава '+two(index+1)+'<span>'+count+'</span></div>'+
    '<h3 id="title-'+c.id+'">'+c.name+'</h3>'+
    '<svg class="chapter-sketch" viewBox="0 0 680 144" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><use href="assets/chapters.svg#'+c.id+'"/></svg>'+
    '</header>'
}
function goChapter(id){
  const section=$('[data-section="'+id+'"]')
  if(!section)return
  const destination=section.offsetTop-$('.mast').offsetHeight-$('.chapters').offsetHeight
  gallery.scrollTo({top:Math.max(0,destination),behavior:reduced.matches?'instant':'smooth'})
}
function markChapter(){
  if(view!=='gallery')return
  const sections=$$('.chapter',gallery)
  const bottom=gallery.scrollTop+gallery.clientHeight>=gallery.scrollHeight-2
  const threshold=($('.chapters').getBoundingClientRect().bottom+gallery.clientHeight)/2
  const active=bottom ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=threshold).at(-1)||sections[0]
  for(const b of $$('.chapters button')) {
    if(b.dataset.chapter===active?.dataset.section)b.setAttribute('aria-current','true')
    else b.removeAttribute('aria-current')
  }
}
gallery.addEventListener('scroll',markChapter,{passive:true})
function drawGallery(){
  $$('.filter button').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.filter===filter)
    if(!b.querySelector('sup'))b.insertAdjacentHTML('beforeend','<sup>'+filtered(b.dataset.filter).length+'</sup>')
  })
  const list=filtered()
  const groups=chapters.map(c=>({...c,items:list.filter(w=>c.ids.includes(w.id))})).filter(c=>c.items.length)
  $('.chapters').innerHTML=groups.map((c,i)=>'<button data-chapter="'+c.id+'" aria-controls="chapter-'+c.id+'"><span aria-hidden="true">'+two(i+1)+'</span>'+c.name+'</button>').join('')
  $('.collection').innerHTML=groups.map((c,i)=>{
    const [lead,...others]=c.items
    return '<section class="chapter" id="chapter-'+c.id+'" data-section="'+c.id+'" aria-labelledby="title-'+c.id+'">'+
      chapterHeading(c,i)+
      feature(lead)+(others.length?'<div class="companions" style="--n:'+others.length+'">'+others.map(smaller).join('')+'</div>':'')+'</section>'
  }).join('')
  gallery.scrollTop=0
  markChapter()
}
function external(url,label){return '<a href="'+url+'" rel="noopener" target="_blank">'+label+icon('arrow-up-right')+'</a>'}
function openWork(w,viaGallery=false,push=true) {
  const oldView=view
  if(oldView==='gallery')galleryPosition=gallery.scrollTop
  if(view!=='story') returnedFocus=document.activeElement
  const origin=oldView==='map'&&w.pin?$('.stop[data-id="'+w.id+'"] .print img').getBoundingClientRect():null
  fromGallery=viaGallery
  sequence=fromGallery?filtered():route
  if(!sequence.includes(w)){filter='all';sequence=album;fromGallery=true;$('.collection').replaceChildren()}
  current=w;selected=sequence.indexOf(w)
  lock=performance.now()+(reduced.matches?130:850)
  changeView('story')
  $('#home').innerHTML=icon('arrow-left')+(fromGallery?'В галерею':'Вся карта')
  const photoBox=w.photo?'<button class="photo print" data-look="place" aria-label="Увеличить фото. '+w.label+'"><img alt="" src="'+photo(w.photo)+'"><span>'+w.label+'</span></button>':''
  const partner=partnerOf(w)
  const frame=(item,mode)=>'<button class="print '+(mode==='art'?'art':'companion-art')+'" data-look="'+mode+'" aria-label="Рассмотреть картину «'+item.title+'»"><img alt="'+item.title+'" src="'+photo(item.id)+'"><span class="expand">'+icon('arrows-out-simple')+'</span>'+
    (partner?'<span class="hand-label">'+item.title+'</span><span class="dimensions">'+item.size+' см</span>':'')+'</button>'
  const art=frame(w,'art')+(partner?frame(partner,'partner')+'<button class="compare" data-look="both">'+icon('arrows-out-simple')+'Рассмотреть вместе</button>':'')
  const credit=external(tg(w.post),'Рассказ Маши')
  const msg='https://vk.me/masha_rostunova?text='+encodeURIComponent('Здравствуйте, Маша! Подскажите, пожалуйста, можно ли посмотреть картину "'+w.title+'" в мастерской?')
  const links=external(msg,w.available?'Уточнить наличие':'Спросить о картине')+credit+(w.audio?external(tg(w.audio),'Аудиогид'):'')
  const duo=partner&&!fromGallery
  const title=duo?'Два этюда из дома Шишкина':w.title
  const html='<div class="words '+(title.length>29?'long':'')+'"><div class="loc">'+icon('map-pin')+w.place+'</div><h2 tabindex="-1">'+title+'</h2><div class="measure">'+(duo?'Холст, масло &nbsp;·&nbsp; 20 × 20 и 20 × 30 см':specs(w))+'</div>'+w.text.map(s=>'<p>'+s+'</p>').join('')+'<div class="links">'+links+'</div></div><div class="exhibit'+(partner?' paired':'')+'">'+art+photoBox+'</div>'
  $('.spread').innerHTML=html
  $('.spread').scrollTop=0
  $('.index').textContent=two(selected+1)+' / '+two(sequence.length)
  $('#next').innerHTML=(selected===sequence.length-1?(fromGallery?'Галерея':'Вся карта'):'Дальше')+icon(selected===sequence.length-1?'arrow-counter-clockwise':'arrow-right')
  focusCamera(w.pin?w:partner)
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
  const [base,detail]=location.hash.slice(1).split('/details/')
  const [page,id]=base.split('/')
  const item=works.find(w=>w.id===id)
  if(item&&(page==='gallery'||page==='walk'))openWork(item,page==='gallery',false)
  else show(Object.hasOwn(data,page)?page:'map',false)
  if(detail&&(view==='story'||view==='artist')){
    const [work,number]=detail.split('/')
    if(view==='artist')current=works.find(w=>w.id==='dragonfly')
    const target=[current,partnerOf(current)].find(w=>w?.id===work)
    if(target)loupe.open(target,Number(number)-1)
  }
}
function look(mode){
  loupe.reset(mode)
  const w=current, both=mode==='both'
  const partner=partnerOf(w)
  const img=(id,alt)=>'<img src="'+photo(id)+'" alt="'+alt+'">'
  $('.slides').innerHTML=(mode==='art'||both?img(w.id,w.title):'')+
    (mode!=='art'?(partner?img(partner.id,partner.title):img(w.photo,w.label)):'')
  const place=places[w.photo]
  let cap='«'+w.title+'» · Маша Ростунова'
  if(partner){
    const names=(both?[w,partner]:[mode==='art'?w:partner]).map(item=>'«'+item.title+'» · '+item.size+' см')
    cap=names.join('<br>')
  }else if(mode!=='art'){
    const cc=place&&place[2]==='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by-sa/4.0/'
    const who=place?'<a target="_blank" rel="noopener" href="'+commons+place[1]+'">'+place[0]+'</a>, <a target="_blank" rel="noopener" href="'+cc+'">'+place[2]+'</a>':'Маша Ростунова'
    cap=(both?cap+'<br>':'')+w.label+' · '+who
  }
  $('.caption').innerHTML=cap
  const choices=partner?[['art','Этюд 1'],['partner','Этюд 2'],['both','Рядом']]:
    w.photo?[['art','Картина'],['place',w.detail?'Фактура':'Фото'],['both','Рядом']]:[]
  const refocus=$('.switches').contains(document.activeElement)
  $('.switches').innerHTML=choices.map(([key,text])=>'<button data-look="'+key+'" aria-pressed="'+(key===mode)+'">'+text+'</button>').join('')
  if(!viewer.open)viewer.showModal()
  if(refocus)$('.switches [aria-pressed=true]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const el=e.target.closest('a,button')
  if(!el){if(!menu.contains(e.target))toggleMenu(false);return}
  if(el.dataset.go){e.preventDefault();show(el.dataset.go);return}
  if(el.matches('.dragonfly')){
    current=works.find(w=>w.id==='dragonfly')
    loupe.open(current)
    return
  }
  if(el.dataset.id){if(performance.now()>blockClick)openWork(works.find(w=>w.id===el.dataset.id));return}
  if(el.dataset.work){openWork(works.find(w=>w.id===el.dataset.work),true);return}
  if(el.dataset.filter){filter=el.dataset.filter;drawGallery();return}
  if(el.dataset.chapter){goChapter(el.dataset.chapter);return}
  if(el.dataset.look){look(el.dataset.look);return}
  if(el===burger){toggleMenu(!menu.classList.contains('visible'));return}
  if(el.matches('.close'))viewer.close()
  switch(el.id){
    case 'start':openWork(route[0]);break
    case 'prev':advance(-1);break
    case 'next':advance(1);break
    case 'home':back();break
  }
})
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.matches('.slides'))viewer.close()})
window.addEventListener('popstate',restore)
window.addEventListener('resize',()=>{
  if(view==='story'&&!journey)focusCamera(current.pin?current:partnerOf(current),0)
  else if(view==='gallery')markChapter()
  else if(view==='map')fly(stationary(),0)
})
document.addEventListener('keydown',e=>{
  if(viewer.open){
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault()
      if(loupe.step(e.key==='ArrowRight'?1:-1)||!(current.photo||current.partner))return
      const btns=$$('.switches button'),i=btns.findIndex(b=>b.getAttribute('aria-pressed')==='true')
      look(btns[(i+(e.key==='ArrowRight'?1:-1)+btns.length)%btns.length].dataset.look)
    }
    return
  }
  if(e.key==='Escape'){
    if(menu.classList.contains('visible')){toggleMenu(false);burger.focus()}
    else if(view==='story')back();else show('map')
    return
  }
  if(!['map','story'].includes(view)||e.ctrlKey||e.metaKey||e.altKey)return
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
  const gap=now-lastWheel;lastWheel=now
  if(now<lock||Math.abs(dy)<2)return
  if(gap>170||total*dy<0)total=0
  total+=dy
  if(Math.abs(total)>=38){advance(Math.sign(total));total=0}
},{passive:true})
// Keep the island fixed. A deliberate upward phone swipe starts the route.
let press
map.addEventListener('pointerdown',e=>{
  press=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
})
map.addEventListener('pointercancel',()=>{press=null})
map.addEventListener('pointerup',e=>{
  if(!press||press.id!==e.pointerId)return
  const dx=e.clientX-press.x,dy=press.y-e.clientY
  press=null
  if(Math.hypot(dx,dy)<12)return
  blockClick=performance.now()+320
  if(e.pointerType==='touch'&&dy>54&&dy>Math.abs(dx)*1.6)advance(1)
})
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
restore()
