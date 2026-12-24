(()=>{const routes={"index":"","about":"about/","team":"team/","research":"research/interaction/","research/r01":"research/interaction/","research/r02":"research/arts-wellbeing/","research/r03":"research/performing-arts/","projects":"projects/","projects/topics":"projects/","projects/partnerships":"projects/digital-human/","projects/digital-human":"projects/digital-human/","projects/foundations":"projects/foundations/","experts":"experts/","news":"news/","news/gusu-silk":"news/gusu-silk/","news/under-the-river":"news/under-the-river/","contact":"contact/"}
function resolve(key){
 const [lang,route='index',anchor]=key.split('/')
 let p=route+(anchor?'/'+anchor:'')
 if(!Object.hasOwn(routes,p)){
   if(['team','experts','projects'].includes(route)&&/^[a-z0-9-]+$/.test(anchor||''))return resolve(lang+'/'+route)+'#'+anchor
   p=Object.hasOwn(routes,route)?route:'index'
 }
 return (lang==='en'?'/en/':'/')+routes[p]
}
function legacy(){
 if(/^#(zh|en)(?:\/|$)/.test(location.hash))location.replace(resolve(location.hash.slice(1)))
}
legacy();addEventListener('hashchange',legacy)
})()