'use strict'
const $=id=>document.getElementById(id)
const rail=$('rail'),course=$('course'),assistant=$('assistant'),outline=$('outline'),chat=$('conversation')
const contentsTab=$('showContents'),chatTab=$('showChat'),thread=$('thread'),input=$('question'),context=$('context')
const quick=[...document.querySelectorAll('.quick button')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=n=>Math.min(1,Math.max(0,n))
const ramp=(t,a,b)=>clamp((t-a)/(b-a))
const ease=t=>t*t*(3-2*t)
const durationMs=300
const play=$('play')
let position=0,target=0,extra=1,frame=0,pause=0
function paint(){
  const travel=rail.clientHeight-128
  const collapse=ease(ramp(position,0,.51))
  const expand=ease(ramp(position,.49,1))
  const full=extra*72
  rail.style.setProperty('--extra',full+'px')
  course.style.height=(56+travel*(1-collapse)+full)+'px'
  assistant.style.height=(56+travel*expand)+'px'
  assistant.style.opacity=1-extra
  assistant.style.visibility=extra===1?'hidden':'visible'
  outline.style.opacity=1-ramp(collapse,.55,.82)
  chat.style.opacity=ramp(expand,.15,.45)
  contentsTab.style.opacity=ramp(collapse,.82,1)
  chatTab.style.opacity=1-ramp(expand,0,.15)
}
function accessibility(){
  const open=target===1
  outline.inert=open
  contentsTab.inert=!open
  chat.inert=!open
  chatTab.inert=open||extra===1
  contentsTab.setAttribute('aria-expanded',String(!open))
  chatTab.setAttribute('aria-expanded',String(open))
}
function cancel(){
  cancelAnimationFrame(frame)
  clearTimeout(pause)
  play.disabled=false
  play.querySelector('span').textContent='Повторить анимацию'
  play.querySelector('i').className='refresh'
}
function go(next,options={}){
  const {focus=true,close=false,after}=options
  cancelAnimationFrame(frame)
  const from=position, startExtra=extra, finishExtra=close?1:0
  target=next
  const span=Math.max(Math.abs(from-next),Math.abs(startExtra-finishExtra))
  const duration=reduced.matches?0:durationMs*Math.max(span,.45)
  rail.dataset.state='moving'
  accessibility()
  let start
  function tick(now){
    if(start===undefined)start=now
    const t=duration&&span?clamp((now-start)/duration):1
    position=from+(next-from)*t
    extra=startExtra+(finishExtra-startExtra)*ease(t)
    paint()
    if(t<1){frame=requestAnimationFrame(tick);return}
    rail.dataset.state=close?'closed':next?'chat':'contents'
    accessibility()
    if(focus){
      const dest=next?input:close?quick[0]:chatTab
      dest.focus({preventScroll:true})
    }
    if(after)after()
  }
  tick(performance.now())
}
function manual(next,options){cancel();go(next,options)}
chat.addEventListener('focusin',()=>{
  if(play.disabled)manual(1,{focus:false})
})
play.onclick=()=>{
  const initial=target
  play.disabled=true
  if(!thread.children.length)addMessage(quick[0].textContent,'explain')
  go(1-initial,{focus:false,after(){
    pause=setTimeout(()=>go(initial,{focus:false,after:cancel}),1100)
  }})
}
contentsTab.onclick=()=>manual(0)
chatTab.onclick=()=>manual(1)
$('close').onclick=()=>manual(0,{close:true})
$('remove').onclick=()=>{context.hidden=true;input.focus({preventScroll:true})}
const labels=['explain','example','practice']
function addMessage(text,type){
  const msg=document.createElement('div')
  msg.className='bubble'
  if(!thread.children.length&&!context.hidden){
    const tag=document.createElement('div')
    tag.className='tag'
    tag.innerHTML='<i class="context-article"></i>Типы фидбека в работе'
    msg.append(tag)
  }
  msg.append(document.createTextNode(text))
  thread.append(msg)
  const answer=document.createElement('div')
  answer.className='answer'
  if(type)answer.append($(type).content.cloneNode(true))
  else answer.textContent='В этом прототипе можно проверить переключение панелей. Ответы подготовлены только для действий в статье.'
  const actions=document.createElement('div')
  actions.className='reactions'
  for(const [icon,title] of [['copy','Скопировать'],['like','Полезно'],['dislike','Не помогло']]){
    const b=document.createElement('button')
    b.setAttribute('aria-label',title)
    b.innerHTML='<i class="message-'+icon+'"></i>'
    b.onclick=async()=>{
      if(icon==='copy'){
        try{await navigator.clipboard.writeText(answer.innerText);b.setAttribute('aria-pressed','true');setTimeout(()=>b.removeAttribute('aria-pressed'),1000)}
        catch{const range=document.createRange();range.selectNodeContents(answer);getSelection().removeAllRanges();getSelection().addRange(range)}
        return
      }
      const active=b.getAttribute('aria-pressed')==='true'
      for(const item of actions.children)item.removeAttribute('aria-pressed')
      if(!active)b.setAttribute('aria-pressed','true')
    }
    actions.append(b)
  }
  thread.append(answer,actions)
  thread.scrollTop=Math.min(msg.offsetTop,thread.scrollHeight-thread.clientHeight)
}
function ask(i){
  context.hidden=false
  if(!thread.lastChild||thread.children[thread.children.length-3]?.lastChild?.textContent!==quick[i].textContent){
    addMessage(quick[i].textContent,labels[i])
  }else thread.scrollTop=thread.scrollHeight
  manual(1)
}
quick.forEach((b,i)=>b.onclick=()=>ask(i))
$('new').onclick=()=>{thread.replaceChildren();input.value='';$('send').hidden=true;input.focus({preventScroll:true})}
input.oninput=()=>{$('send').hidden=!input.value.trim()}
$('composer').onsubmit=e=>{
  e.preventDefault()
  const q=input.value.trim()
  if(!q)return
  const i=quick.findIndex(b=>b.textContent===q)
  addMessage(q,labels[i]);input.value='';$('send').hidden=true;input.focus({preventScroll:true})
}
new ResizeObserver(paint).observe(rail)
rail.dataset.state='closed'
accessibility()
paint()
