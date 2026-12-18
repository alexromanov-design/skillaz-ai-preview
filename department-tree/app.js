const items = []
function add(name,parent=null){
  const node={name,parent,children:[],path:parent?[...parent.path,parent.name]:[]}
  items.push(node)
  parent?.children.push(node)
  return node
}
const it=add('Департамент информационных технологий и цифровой трансформации корпоративных информационных систем и сервисов для сотрудников региональных подразделений')
const security=add('Управление информационной безопасности',it)
const center=add('Центр мониторинга и реагирования на киберугрозы',security)
const division=add('Отдел реагирования на инциденты информационной безопасности',center)
const group=add('Группа оперативного реагирования',division)
const first=add('Сектор мониторинга защищённости корпоративных информационных систем',group)
add('Сектор мониторинга сетевой инфраструктуры',group)
const sector=add('Сектор анализа подозрительной активности',group)
const team=add('Команда расследования целевых атак',sector)
const office=add('Региональное подразделение по Северо-Западному федеральному округу',team)
const unit=add('Подразделение оперативного контроля',office)
add('Смена 1',unit)
add('Дежурная смена центра мониторинга инцидентов информационной безопасности корпоративной сети и региональных центров обработки данных',unit)
add('Сектор расследования инцидентов',group)
add('Группа анализа угроз',division)
add('Отдел технической экспертизы',center)
add('Управление доступом',security)
add('Отдел внутреннего контроля',security)
add('Управление разработки корпоративных сервисов',it)
add('Отдел технической поддержки',it)
const sales=add('Департамент корпоративных продаж и клиентских решений')
add('Отдел внутреннего контроля',sales)
add('Отдел по работе с ключевыми клиентами',sales)
for(const name of ['Маркетинг и коммуникации','Управление персоналом','Финансовый департамент','Юридический департамент','Проектный офис','Административный департамент','Служба закупок'])add(name)
const params=new URLSearchParams(location.search)
const paging=params.get('pagination')==='1'
if(paging){
  const cities=[
    'Архангельск','Астрахань','Барнаул','Белгород','Брянск','Владивосток','Владимир',
    'Волгоград','Воронеж','Екатеринбург','Ижевск','Иркутск','Казань','Калининград',
    'Калуга','Кемерово','Киров','Краснодар','Красноярск','Курск','Липецк','Москва',
    'Нижний Новгород','Новосибирск','Омск','Оренбург','Пермь','Ростов-на-Дону',
    'Самара','Санкт-Петербург','Саратов','Тверь','Томск','Тула','Уфа','Хабаровск',
    'Челябинск','Ярославль'
  ]
  for(const city of cities)add('Филиал · '+city)
}
const roots=items.filter(node=>!node.parent)
const requested=paging?1:Number(params.get('level'))
const level=[6,10].includes(requested)?requested:1
const path=[it,security,center,division,group,sector,team,office,unit]
const expanded=new Set(path.slice(0,level-1))
const savedStart=level===10?unit.children[1]:first
let saved=new Set(level===1?[]:[savedStart])
let selected=new Set(saved)
const get=selector=>document.querySelector(selector)
const list=get('.list'), search=get('input')
const step=24
const maxScroll=120
const maxDepth=Math.max(...items.map(node=>node.path.length))
const tailStep=Math.min(step,72/Math.max(1,maxDepth-maxScroll/step))
function indent(depth){
  return Math.min(maxScroll,depth*step)+Math.max(0,depth-maxScroll/step)*tailStep
}
list.style.setProperty('--indent',step+'px')
function meter(){
  const limit=list.scrollWidth-list.clientWidth
  get('output').value=Math.round(list.scrollLeft)+' из '+limit+' px'
}
list.addEventListener('scroll',meter)
const maxLines=3
function shorten(span){
  if(!span.clientWidth)return
  const full=span.dataset.full
  const limit=parseFloat(getComputedStyle(span).lineHeight)*maxLines
  span.textContent=full
  if(span.scrollHeight<=limit)return
  function fit(parts,separator){
    for(let count=parts.length-1;count>=2;count--){
      const end=Math.max(1,Math.round(count/3))
      const head=parts.slice(0,count-end).join(separator)
      const tail=parts.slice(-end).join(separator)
      span.textContent=head+'…'+separator+tail
      if(span.scrollHeight<=limit)return true
    }
    return false
  }
  if(!fit(full.split(/\s+/),' '))fit(Array.from(full),'')
}
function fitNames(){
  list.querySelectorAll('span[data-full]').forEach(shorten)
}
let previousWidth=0
new ResizeObserver(()=>{
  if(previousWidth!==list.clientWidth){
    previousWidth=list.clientWidth
    fitNames()
  }
  meter()
}).observe(list)
document.fonts.ready.then(fitNames)
function align(depth,instant=false){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  list.scrollTo({left:Math.min(maxScroll,depth*step),behavior:instant||reduced?'instant':'smooth'})
  meter()
}
function fitTree(){
  function depth(node){
    if(!expanded.has(node)||!node.children.length)return node.path.length
    return Math.max(...node.children.map(depth))
  }
  const deepest=search.value.trim()?0:Math.max(...roots.map(depth))
  list.style.setProperty('--shift',Math.min(maxScroll,deepest*step)+'px')
}
function update(){
  get('.reset').hidden=!selected.size
  get('.apply').textContent='Применить'+(selected.size?' · '+selected.size:'')
}
function branch(node,flat=false){
  const block=document.createElement('div')
  block.className='node'
  block.innerHTML='<div class="row"><button class="name"><span></span></button><label><input type="checkbox"></label></div>'
  const name=block.querySelector('button'), span=block.querySelector('span'),check=block.querySelector('input')
  span.dataset.full=node.name
  span.textContent=node.name
  name.setAttribute('aria-label',flat?[node.name,...node.path].join(', '):node.name)
  if(flat)name.classList.add('flat')
  else name.style.setProperty('--offset',indent(node.path.length)+'px')
  check.checked=selected.has(node)
  check.setAttribute('aria-label',[node.name,...node.path].join(', '))
  check.onchange=()=>{
    if(check.checked)selected.add(node)
    else selected.delete(node)
    update()
  }
  if(flat||!node.children.length){
    if(!flat)name.classList.add('leaf')
    if(flat&&node.parent){
      const path=document.createElement('small')
      path.textContent=node.path.join(' › ')
      name.append(path)
    }
    name.onclick=()=>check.click()
    return block
  }
  name.insertAdjacentHTML('afterbegin','<img src="../assets/result-disclosure.svg" alt="">')
  const children=document.createElement('div')
  children.className='children'
  block.append(children)
  function show(){
    const open=expanded.has(node)
    name.setAttribute('aria-expanded',String(open))
    children.hidden=!open
    if(open&&!children.childElementCount)node.children.forEach(child=>children.append(branch(child)))
  }
  name.onclick=()=>{
    if(expanded.has(node))expanded.delete(node)
    else expanded.add(node)
    show()
    fitTree()
    fitNames()
    align(node.path.length+Number(expanded.has(node)))
  }
  show()
  return block
}
const pageSize=20
const demoDelay=1600
const threshold=88
const loader=get('.loading')
const jump=get('#jump')
let pending=null
let rootCount=pageSize
let pageRows=[]
let visibleCount=0
let currentTerm=''
function cancelLoad(){
  clearTimeout(pending)
  pending=null
  loader.hidden=true
}
function progress(){
  get('#progress').textContent='Загружено '+visibleCount+' из '+pageRows.length
  jump.hidden=visibleCount>=pageRows.length
  jump.disabled=pending!==null
}
function requestMore(){
  if(!paging||pending!==null||visibleCount>=pageRows.length||!list.clientHeight)return
  const remaining=list.scrollHeight-list.scrollTop-list.clientHeight
  if(remaining>threshold)return
  list.append(loader)
  loader.hidden=false
  if(remaining<=1)list.scrollTop=list.scrollHeight
  pending=setTimeout(()=>{
    const next=pageRows.slice(visibleCount,visibleCount+pageSize)
    for(const node of next){
      const block=branch(node,Boolean(currentTerm))
      list.insertBefore(block,loader)
      block.querySelectorAll('span[data-full]').forEach(shorten)
    }
    visibleCount+=next.length
    if(!currentTerm)rootCount=visibleCount
    cancelLoad()
    progress()
  },demoDelay)
  progress()
}
if(paging){
  get('.paging').hidden=false
  list.addEventListener('scroll',requestMore)
  jump.onclick=()=>{
    list.scrollTop=list.scrollHeight
    requestMore()
    get('article').scrollIntoView({block:'nearest'})
  }
}
function render(){
  cancelLoad()
  const term=search.value.trim().toLowerCase()
  const rows=term?items.filter(x=>x.name.toLowerCase().includes(term)):roots
  fitTree()
  list.replaceChildren()
  if(term&&term.length<3)list.innerHTML='<p>Введи минимум 3 символа</p>'
  else if(!rows.length)list.innerHTML='<p>Ничего не найдено</p>'
  if(term!==currentTerm)visibleCount=term?pageSize:rootCount
  currentTerm=term
  pageRows=term&&term.length<3?[]:rows
  const limit=term?visibleCount:rootCount
  visibleCount=paging?Math.min(limit,pageRows.length):pageRows.length
  pageRows.slice(0,visibleCount).forEach(node=>list.append(branch(node,Boolean(term))))
  if(paging)progress()
  fitNames()
  update()
  meter()
}
let offset=0, horizontal=0
search.oninput=()=>{
  if(!search.value.trim())render()
  else{
    if(list.querySelector('.node .children')){offset=list.scrollTop;horizontal=list.scrollLeft}
    render()
  }
  list.scrollLeft=search.value.trim()?0:horizontal
  list.scrollTop=search.value.trim()?0:offset
}
get('form').onsubmit=e=>{e.preventDefault();search.blur()}
get('.reset').onclick=()=>{selected.clear();render()}
function close(){
  cancelLoad()
  get('section').hidden=true
  get('.open').hidden=false
  get('.open').textContent='Подразделение · '+(saved.size||'Все')
}
get('.apply').onclick=()=>{saved=new Set(selected);close()}
get('.close').onclick=close
get('.open').onclick=()=>{
  selected=new Set(saved)
  get('section').hidden=false
  get('.open').hidden=true
  search.value=''
  render()
}
const scenes=document.querySelectorAll('.scenes a')
scenes[paging?3:[1,6,10].indexOf(level)].setAttribute('aria-current','page')
render()
align(level-1,true)
if(level===10){
  const row=list.querySelector('input:checked').closest('.row')
  list.scrollTop=row.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom+12
}
