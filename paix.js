(()=>{const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
const lang=document.documentElement.lang==='en'?'en':'zh', en=lang==='en',header=$('header')
 function menu(v){$('.menu').setAttribute('aria-expanded',String(v));header.classList.toggle('open',v)}
 menu(false)
 $('.menu').onclick=()=>menu(!header.classList.contains('open'))
 header.onclick=e=>{if(e.target.closest('a'))menu(false)}
 document.onkeydown=e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);$('.menu').focus()}}

function art(i){
 let lines=''
 const colors=['#b492ff','#cbff56','#efbafa']
 for(let j=0;j<25;j++){
  const v=j/24
  let d=''
  if(i===0)d='M 0 '+(98+26*v)+' C 75 '+(190-130*v)+' 138 '+(-80+104*v)+' 196 '+(60+24*v)+' S 300 '+(180-165*v)+' 378 '+(52+39*v)
  if(i===1)d='<ellipse cx="188" cy="88" rx="'+(86+42*v)+'" ry="'+(37+12*v)+'" transform="rotate('+(-27+55*v)+' 188 88)"/>'
  if(i===2)d='M '+(23+95*v)+' 143 L '+(57+174*v)+' '+(68-53*v)+' L '+(226+125*v)+' 129 L '+(100+146*v)+' '+(159-42*v)+' Z'
  lines+= d.startsWith('<')?d:'<path d="'+d+'"/>'
 }
 return '<svg class="study s'+i+'" aria-hidden="true" viewBox="0 0 376 176" fill="none" stroke="'+colors[i]+'" stroke-width=".94">'+lines+'</svg>'
}
// Draw the same motifs used on the research pages, starting at the active orbit.
function setupProjection(spatial,areas){
 const svg=$('.tracking',spatial)
 const orbits=all('.orbit',svg)
 const ns='http://www.w3.org/2000/svg'
 const link=document.createElementNS(ns,'a')
 link.setAttribute('tabindex','-1')
 link.setAttribute('class','projection')
 svg.prepend(link)
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
 let active='',frame=0
 function sample(shape,matrix,segment){
  const length=shape.getTotalLength()
  const pts=[]
  for(let j=0;j<=96;j++){
   const t=j/96
   const p=shape.getPointAtLength(length*segment(t)).matrixTransform(matrix)
   pts.push(p.x,p.y)
  }
  return pts
 }
 return id=>{
  if(id===active)return
  active=id
  cancelAnimationFrame(frame)
  link.replaceChildren()
  if(id===''){link.removeAttribute('href');return}
  const {motif,href}=areas[id]
  link.setAttribute('href',href)
  const source=orbits[id]
  const center=motif===0?'translate(450 248) scale(1.1)':'translate(450 248) scale(1.32)'
  link.innerHTML='<rect x="246" y="157" width="408" height="185" fill="transparent"/><g transform="'+center+' translate(-188 -88)">'+art(motif)+'</g>'
  const target=$('svg',link)
  target.setAttribute('stroke',['#c294ff','#efcbff','#cbff56'][id])
  target.setAttribute('width','376')
  target.setAttribute('height','176')
  if(!svg.getScreenCTM())return
  const inverse=svg.getScreenCTM().inverse()
  const start=sample(source,inverse.multiply(source.getScreenCTM()),t=>motif===0 ? .5*(1-t) : motif===2 ? (t+.5)%1 : t)
  const fan=document.createElementNS(ns,'g')
  fan.setAttribute('fill','none')
  fan.setAttribute('stroke',target.getAttribute('stroke'))
  fan.setAttribute('stroke-width',motif===0?'1.03':'1.24')
  link.append(fan)
  const paths=all('path,ellipse',target).map(shape=>{
   const path=document.createElementNS(ns,'polyline')
   fan.append(path)
   return {path,end:sample(shape,inverse.multiply(shape.getScreenCTM()),t=>t)}
  })
  target.parentElement.remove()
  const time=performance.now()
  function unfold(now){
   const t=reduced.matches?1:Math.min(1,Math.max(0,(now-time)/660))
   const k=1-Math.pow(1-t,3)
   fan.setAttribute('opacity',Math.min(1,t*3))
   for(const {path,end} of paths){
    let pts=''
    for(let i=0;i<end.length;i++)pts+=Math.round((start[i]+k*(end[i]-start[i]))*10)/10+' '
    path.setAttribute('points',pts)
   }
   if(t<1)frame=requestAnimationFrame(unfold)
  }
  frame=requestAnimationFrame(unfold)
 }
}

if($('.hero .spatial')){
 let scene=$('.hero'),spatial=$('.spatial')
 const areas=all('.orbit-info',scene).map((a,i)=>({motif:[2,0,1][i],href:a.getAttribute('href')}))
  const info=all('.orbit-info',scene)
 const project=setupProjection(spatial,areas)
 let touchSelection=''
 function light(id=''){
  scene.dataset.lit=id
  info.forEach((panel,i)=>{panel.hidden=String(i)!==id})
  project(id)
 }
 function reset(){touchSelection='';light()}
 all('[data-id]',spatial).forEach(el=>{
  const id=el.dataset.id
  let touch=false
  el.onpointerenter=e=>{
   if(e.pointerType==='mouse'){touchSelection='';light(id)}
  }
  el.onpointerdown=e=>{touch=e.pointerType==='touch'}
  el.onfocus=()=>{if(el.matches(':focus-visible'))light(id)}
  el.onclick=e=>{
   const tap=e.pointerType==='touch'||(touch&&e.detail>0)
   touch=false
   if(tap&&touchSelection!==id){
    e.preventDefault()
    touchSelection=id
    light(id)
   }
  }
 })
 scene.onpointerleave=e=>{
  if(e.pointerType==='mouse'&&!scene.querySelector(':focus-visible'))reset()
 }
 scene.onpointerdown=e=>{if(!e.target.closest('[data-id],.orbit-info,.projection'))reset()}
 scene.onfocusout=e=>{if(!touchSelection&&!scene.contains(e.relatedTarget))reset()}
 scene.onkeydown=e=>{
  if(e.key==='Escape'){
   if(e.target.closest('.orbit-info'))$('.cue[data-id="'+scene.dataset.lit+'"]',scene)?.focus()
   reset()
  }
 }
 light()

}
function openExhibit(show){
 const title=show.title
 const dialog=document.createElement('dialog')
 dialog.className='exhibit-dialog'
 dialog.setAttribute('aria-label',title)
 dialog.innerHTML='<div class="exhibit-bar"><button type="button" autofocus>← '+(en?'Back to research':'返回课题')+'</button><span>'+title+'</span></div><iframe title="'+title+'" allowfullscreen></iframe><aside>'+(en?'Rotate your device for a larger view.':'横屏观看，画面更大。')+'</aside>'
 const frame=$('iframe',dialog)
 const close=e=>{if(e.source===frame.contentWindow&&e.data==='paix-close')dialog.close()}
 window.addEventListener('message',close)
 $('button',dialog).onclick=()=>dialog.close()
 dialog.onclose=()=>{window.removeEventListener('message',close);dialog.remove()}
 document.body.append(dialog)
 dialog.showModal()
 frame.onload=()=>{if(dialog.open)frame.focus()}
 frame.src='/presentations/'+show.file+'.html'+(show.file==='space'?'?lang='+lang:'')
}

all('[data-deck]').forEach(b=>b.onclick=()=>openExhibit({file:b.dataset.deck,title:b.querySelector('strong').textContent}))
function focusSection(){
 const id=location.hash.slice(1),ref=document.getElementById(id)
 all('.highlight-person').forEach(el=>el.classList.remove('highlight-person'))
 all('[data-selected]').forEach(el=>delete el.dataset.selected)
 if(!ref){for(const link of all('.lang a'))link.hash='';return}
 if(ref.matches('.topic-list article')){
   ref.dataset.selected='true';$('details',ref).open=true
 }else if(ref.matches('.person'))ref.classList.add('highlight-person')
 for(const link of all('.lang a'))link.hash=id
}
focusSection();addEventListener('hashchange',focusSection)
})()