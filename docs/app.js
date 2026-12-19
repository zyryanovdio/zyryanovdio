import {makeRenderer} from './renderer.js'
const $=selector=>document.querySelector(selector)
const time=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})
function tick(){ $('time').textContent=time.format(new Date()) }
tick()
setInterval(tick,15000)

let saved=null
$('#send').onclick=()=>{
 const topic=$('#topic').value
 const first=saved===null
 if(first)saved=topic
 $('#count').textContent='Записей в базе · 1'
 $('#result').textContent=first?'201 · Создана заявка №1':topic===saved?'200 · Возвращена заявка №1':'409 · Ключ занят другой заявкой'
 $('#send').textContent='Отправить ещё раз →'
}
$('#reset').onclick=()=>{
 saved=null
 $('#topic').selectedIndex=0
 $('#send').textContent='Отправить заявку →'
 $('#result').textContent='Ожидание запроса'
 $('#count').textContent='Записей в базе · 0'
}

async function start(){
 if(!navigator.gpu)return
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter)return
 const device=await adapter.requestDevice()
 const canvas=$('canvas'),stage=$('.stage'),controls=$('.stagecontrol'),ctx=canvas.getContext('webgpu')
 if(!ctx)return
 const format=navigator.gpu.getPreferredCanvasFormat()
 const shader=await fetch('./chrome.wgsl')
 if(!shader.ok)return
 const render=await makeRenderer(device,await shader.text(),format)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=false,running=!motion.matches,prev=0,t=2.4,x=0,y=0,tx=0,ty=0,hue=0,target=0,id=0,active=true
 function request(){
  if(!id&&active&&visible&&!document.hidden)id=requestAnimationFrame(draw)
 }
 function fallback(){active=false;stage.classList.remove('ready');controls.hidden=true}
 device.lost.then(fallback)
 device.addEventListener('uncapturederror',fallback)
 const resize=()=>{
  const n=Math.max(1,Math.min(1152,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.6))))
  canvas.width=n;canvas.height=n;ctx.configure({device,format,alphaMode:'premultiplied'});request()
 }
 function draw(now){
  id=0
  if(!active||!visible||document.hidden)return
  if(running&&now-prev<30){request();return}
  if(running)t+=Math.min(.055,(now-prev)/1000)
  prev=now
  x+=(tx-x)*.13;y+=(ty-y)*.13;hue+=(target-hue)*(running?.085:1)
  try{render(ctx.getCurrentTexture(),t,y,x,hue)}catch{fallback();return}
  stage.classList.add('ready')
  controls.hidden=false
  if(running)request()
 }
 new ResizeObserver(resize).observe(stage)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(stage)
 document.addEventListener('visibilitychange',request)
 $('.hero').addEventListener('pointermove',ev=>{
  if(!running)return
  const b=stage.getBoundingClientRect()
  tx=Math.max(-.55,Math.min(.55,(ev.clientX-b.left)/b.width-.5))
  ty=(.5-(ev.clientY-b.top)/b.height)*.82
 })
 $('.hero').addEventListener('pointerleave',()=>{tx=ty=0})
 const state=()=>{
  $('#pause').textContent=running?'Ⅱ':'▶'
  $('#pause').setAttribute('aria-label',running?'Остановить вращение':'Продолжить вращение')
  request()
 }
 $('#pause').onclick=()=>{running=!running;state()}
 motion.addEventListener('change',()=>{running=!motion.matches;state()})
 let mode=0
 $('#mode').onclick=()=>{mode=(mode+1)%3;target=mode/3;$('#mode').textContent='Цвет 0'+(mode+1)+' / 03';request()}
 resize()
 state()
}
start().catch(()=>{$('.stage').classList.remove('ready');$('.stagecontrol').hidden=true})
