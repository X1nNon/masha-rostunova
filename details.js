// Центр фрагмента в процентах от ширины и высоты оригинала, подпись, наблюдение.
// Текст описывает то, что видно на холсте. Это не цитаты художницы.
const fragments = {
  lilies: [
    [44,79,'Кувшинки','В зелени листьев горят жёлтые и красные точки. Под жёлтым цветком дрожит его отражение.'],
    [68,38,'Фасад','На углу встречаются два цвета. Слева стена почти фиолетовая, справа на неё ложится золотистый свет.'],
    [77,58,'Отражение','На воде ещё можно узнать светлый фасад. Один синий мазок разрезает его поперёк.']
  ],
  whsd: [
    [65,38,'Ванты','От вершины опоры расходится веер тонких линий. Дальние тросы почти растворяются в небе.'],
    [36,81,'Фонари','Под мостом цепочка огней повторяется в воде. У самой опоры она вытягивается в длинную полосу.'],
    [16,61,'Берег','У самого берега огни теснятся так близко, что сливаются в золотую полосу.']
  ],
  kosaya: [
    [39,59,'Тень','Под маленькой трубой тень повторяет её силуэт. По краю синей стены можно угадать целую крышу.'],
    [39,45,'Окно','С одной стороны окна краска горит оранжевым, с другой проступает холодная синева.'],
    [62,22,'Карниз','По краю крыши тянется светлая полоса. Местами она почти сливается с голубым небом.']
  ],
  fifth: [
    [31,23,'Антенны','Тонкие перекладины чуть наклонены. На верхней антенне задержалось несколько жёлтых бликов.'],
    [62,39,'Труба','На тёмной трубе горит рыжая шапочка. Тот же цвет встречается на дальней стене.'],
    [42,68,'Край крыши','Вдоль тёмной диагонали идёт узкая светлая полоска. Под ней начинается розовая стена.']
  ],
  roofs: [
    [57,48,'Скаты','Два ската сходятся в одной точке. В этом месте особенно хорошо видно, как меняется направление мазков.'],
    [31,52,'Тень','За светлой трубой притаилась короткая тёмно-синяя тень. Рядом с ней белая краска кажется ещё ярче.'],
    [22,13,'Облака','В облаках та же густая белая краска, что и на освещённой крыше.']
  ],
  ural: [
    [68,37,'Фонарь','Посреди голубого неба висит крошечный жёлтый фонарь. Провод над ним едва заметен.'],
    [33,81,'Кирпич','На кирпичной стенке трубы видны следы широкой кисти. Выше, на сером оголовке, цвет уходит в синеву.'],
    [42,57,'Закат','Между трубами тянется розовая полоска. Её цвет постепенно уходит в голубизну.']
  ],
  ships: [
    [77,34,'Лестница','Посмотрите, как лестница обнимает угол стены. Если представить здесь нос корабля, она становится трапом.'],
    [40,19,'Мачта','Антенна поднялась над крышей, как мачта. К ней с обеих сторон тянутся тонкие провода.'],
    [10,8,'Месяц','В левом углу остался бледный серп. Цвет неба просвечивает сквозь него.']
  ],
  prelude: [
    [65,86,'Силуэты','На освещённой стене вырос ещё один город. Его силуэт сложился из теней соседних домов.'],
    [35,56,'Трубы','За ближней крышей выстроился ряд маленьких труб. Синие тени от них уходят в одну сторону.'],
    [93,38,'Башенка','Высоко над крышами тонкий шпиль теряется в сером небе.']
  ],
  lines: [
    [60,58,'Облако','Над проводами поднимается белое облако. На его нижнем крае заметны тёплые отсветы домов.'],
    [20,63,'Солнце','На солнечной стороне попеременно вспыхивают розовые, медовые и красные фасады.'],
    [37,90,'Мостовая','Тёплый цвет зданий перетекает на мостовую. Горизонтальные мазки похожи на рябь.']
  ],
  dragonfly: [
    [72,24,'Крылья','На фоне луны видна тонкая петля. Проследите за её контуром, и у антенны появятся крылья.',1.52],
    [74,15,'Луна','Тонкая линия упирается в жёлтое пятнышко на краю луны. Словно кончик крыла задел свет.'],
    [64,57,'Лестница','Две стойки лестницы выходят за край стены. На каждой наверху остался светлый блик.']
  ],
  puddle: [
    [51,61,'Зазеркалье','Жёлтая стена уходит в глубину лужи. В перевёрнутых окнах ещё можно различить переплёты рам.'],
    [34,15,'Под аркой','Под тёмным сводом видна узкая полоса светлого фасада. Ниже тот же свет разливается по двору.'],
    [31,89,'Круги','В левом углу из синевы проступает круглая крышка люка. Вокруг неё снова видна мостовая.']
  ],
  quiet: [
    [40,43,'Птицы','У одной птицы крылья подняты, у другой едва раскрыты. Вся стая помещается в нескольких белых штрихах.'],
    [84,83,'Свет в окне','В красной стене светится золотистое окно. Почти такого же цвета весь соседний дом.'],
    [17,14,'Солнце','В облаках видно бледное пятно. Его края расплылись в тумане.']
  ],
  cat: [
    [73,82,'Кошка','На нижнем краю белого окна лежит кошка. Несколько густых мазков выдают её спину и уши.'],
    [22,76,'Соседнее окно','На светлой стене окно почти чёрное. Тонкая белая линия делит его надвое.'],
    [80,31,'Дымоход','Верх стены поднимается ступеньками. Последнюю венчает труба с синим ободком.']
  ],
  bolshoy: [
    [59,78,'Фонарь','На границе света и тени виден изогнутый фонарь. Под чёрной перекладиной светится жёлтая точка.'],
    [47,67,'Окна','Окна тянутся одно над другим. Верхнее ещё розовое от солнца, нижнее уже погрузилось в синюю тень.'],
    [65,33,'Крыша','На крыше осталась полоска жёлтого света. Над ней из нескольких тонких линий складывается антенна.']
  ]
}


// Размеры и положение объектива вычисляем по самой репродукции.
// Снимки мест и схема острова в этом режиме не участвуют.
function createLoupe(dialog, showOriginal, updateLink) {
  const panel = $('.study',dialog)
  const picture = $('.study-picture',panel)
  const image = $('img',picture)
  const lens = $('.lens',picture)
  const choices = $('.details-list',panel)
  const note = $('.detail-note',panel)
  const toggle = $('.inspect-toggle',dialog)
  const inspect = $('.inspect',story)
  const other = $('.other-study',panel)
  let subject, selectedSpot, position, pointer, animation
  let mode = 'art'

  function showButton() {
    toggle.innerHTML = panel.hidden ? icon('magnifying-glass-plus')+'Под лупой' : icon('arrow-left')+'Вся картина'
    toggle.hidden = panel.hidden && (mode==='place' || mode==='both')
  }
  function reset(nextMode='art') {
    mode = nextMode
    cancelAnimationFrame(animation)
    pointer = null
    panel.hidden = true
    dialog.classList.remove('inspecting')
    picture.classList.remove('moving')
    showButton()
    updateLink(null)
  }
  function place(x,y) {
    position = {x,y}
    const width = image.clientWidth, height = image.clientHeight
    if(!width || !height)return
    const diameter = Math.min(Math.max(144, Math.min(width,height)*.48), 318, width*.76, height*.76)
    const zoom = fragments[subject.id][selectedSpot]?.[4] ?? (width<460 ? 2.35 : 1.86)
    const radius = diameter/2
    // У кромки линза останавливается, а увеличенный фрагмент движется до самого края холста.
    const left = clamp(x*width-radius,0,width-diameter)
    const top = clamp(y*height-radius,0,height-diameter)
    const u = clamp(x*width*zoom-radius,0,width*zoom-diameter)
    const v = clamp(y*height*zoom-radius,0,height*zoom-diameter)
    lens.style.width = diameter+'px'
    lens.style.transform = 'translate3d('+left+'px,'+top+'px,0)'
    lens.style.backgroundSize = width*zoom+'px '+height*zoom+'px'
    lens.style.backgroundPosition = -u+'px '+(-v)+'px'
  }

  function select(index, instant=false) {
    const spots = fragments[subject.id]
    selectedSpot = (index+spots.length)%spots.length
    updateLink(subject,selectedSpot)
    const [x,y,,text] = spots[selectedSpot]
    const buttons = $$('button',choices)
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedSpot))
    note.textContent = text
    cancelAnimationFrame(animation)
    if(instant || !position || reduced.matches){
      place(x/100,y/100)
      return
    }
    const from = position, start = performance.now()
    const frame = time=>{
      const t = clamp((time-start)/650,0,1)
      const k = .5-.5*Math.cos(t*Math.PI)
      place(from.x+(x/100-from.x)*k,from.y+(y/100-from.y)*k)
      if(t<1)animation = requestAnimationFrame(frame)
    }
    animation = requestAnimationFrame(frame)
    note.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:420})
  }

  function open(item, index=0) {
    if(!item || !fragments[item.id])return
    subject = item
    mode = item===current ? 'art' : 'partner'
    position = null
    pointer = null
    panel.hidden = false
    dialog.classList.add('inspecting')
    showButton()
    $('#study-title').textContent = item.title
    choices.innerHTML = fragments[item.id].map((point,i)=>
      '<button data-spot="'+i+'"><span>'+two(i+1)+'</span>'+point[2]+'</button>').join('')
    other.hidden = !item.partner
    image.alt = item.title
    image.src = photo(item.id)
    lens.style.backgroundImage = 'url("'+photo(item.id)+'")'
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop = 0
    select(Number.isInteger(index)&&fragments[item.id][index]?index:0,true)
    if(!reduced.matches){
      picture.animate([{opacity:.3,scale:.96},{opacity:1,scale:1}],{duration:470,easing:'ease-out'})
      lens.animate([{opacity:0,scale:.65},{opacity:1,scale:1}],{duration:490,delay:125,fill:'backwards',easing:'cubic-bezier(.15,.83,.26,1)'})
    }
  }

  new ResizeObserver(()=>{
    if(!panel.hidden&&position)place(position.x,position.y)
  }).observe(image)
  function move(e) {
    const bounds = image.getBoundingClientRect()
    if(!bounds.width||!bounds.height)return
    if(selectedSpot!==-1){
      selectedSpot = -1
      updateLink(null)
      $$('button',choices).forEach(b=>b.setAttribute('aria-pressed','false'))
      note.textContent = 'Выберите одну из трёх деталей, чтобы вернуться к подсказкам.'
    }
    place(clamp((e.clientX-bounds.left)/bounds.width,0,1),clamp((e.clientY-bounds.top)/bounds.height,0,1))
  }
  picture.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return
    cancelAnimationFrame(animation)
    pointer = e.pointerId
    picture.setPointerCapture(pointer)
    picture.classList.add('moving')
    move(e)
  })
  picture.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e)})
  picture.addEventListener('lostpointercapture',()=>{
    pointer = null
    picture.classList.remove('moving')
  })
  choices.addEventListener('click',e=>{
    const button = e.target.closest('button')
    if(button)select(Number(button.dataset.spot))
  })
  other.addEventListener('click',()=>open(partnerOf(subject)))
  inspect.addEventListener('click',()=>open(current))
  toggle.addEventListener('click',()=>{
    if(panel.hidden)open(mode==='partner'?partnerOf(current):current)
    else showOriginal(mode)
  })
  dialog.addEventListener('close',()=>{if(!dialog.open)reset()})
  function step(dir){
    if(panel.hidden)return false
    const index = selectedSpot===-1?(dir===1?0:-1):selectedSpot+dir
    select(index)
    if(choices.contains(document.activeElement))choices.children[selectedSpot].focus({preventScroll:true})
    return true
  }
  return {open,reset,step}
}
