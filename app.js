const $=s=>document.querySelector(s)
const labels=new Map(Object.entries({
 aleemxnurul:'Every Star Was You',confession:'A little love letter',for_her:'Still Falling for You',
 sort_of_us:'A daily water sorting puzzle',wymm:'For Nurulain, with love',
 rsvp:'Archive · Our very first invitation',
 honeymoon:'New Zealand trip planner',home:'Bayshore flat designs',gallery:'Wedding photo collection',
 misses:'Who misses more?',flight:'Wedding invitation & RSVP',miles:'Card rewards calculator',
 hearts:'Conversation cards for two',journey:'Archive · Before Our Flight'
}))
const names=new Map(Object.entries({aleemxnurul:'Aleem & Nurul',confession:'Our Confession',for_her:'For Her',sort_of_us:'Sort of Us',wymm:'Our WYMM',rsvp:'Our First RSVP'}))
const archiveRank=name=>name==='our_rsvp'?2:name==='our_journey'?1:0
const sites=new Map([['confession','confession'],['for_her','foryou'],['sort_of_us','sortofus'],['wymm','wymm'],['rsvp','first-rsvp'],['gallery','gallery'],['flight','rsvp'],['misses','missu']])
for(const name of ['home','honeymoon','miles','hearts','journey'])sites.set(name,name)
let domains=new Map()
const page=name=>'https://seaboiii.github.io/'+encodeURIComponent(name)+'/'
function project(r){
 const key=r.name==='aleemxnurul'?r.name:r.name.slice(4)
 const title=names.get(key)||'Our '+key.replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
 let url='https://github.com/SeaBoiii/'+encodeURIComponent(r.name)
 if(key==='aleemxnurul')url='https://aleemxnurul.love/'
 else if(r.private===false&&!sites.has(key)&&domains.has(r.name))url=domains.get(r.name)
 else if(r.has_pages)url=sites.has(key)?'https://'+sites.get(key)+'.aleemxnurul.love/':page(r.name)
 else if(/^https:\/\//i.test(r.homepage)&&URL.canParse(r.homepage))url=r.homepage
 return {key,title,url,private:!!r.private,detail:labels.get(key)||r.description||(r.has_pages?'Open project':'View on GitHub')}
}
let items=Array.from(labels.keys(),key=>project({name:key==='aleemxnurul'?key:'our_'+key,has_pages:true}))
let publicItems=items,privateItems=[],generation=0,timer
let pins=new Set(),only=false
try{pins=new Set(JSON.parse(localStorage.getItem('pinned')||'[]'))}catch{}
function render(){
 $('#all span').textContent=items.length
 $('#pins span').textContent=items.filter(p=>pins.has(p.key)).length
 $('#all').ariaPressed=String(!only)
 $('#pins').ariaPressed=String(only)
 const query=$('input').value.trim().toLowerCase().replaceAll('_',' ')
 const matches=items.filter(p=>(!only||pins.has(p.key))&&(p.title+' our '+p.key.replaceAll('_',' ')+' '+p.detail+' '+p.url).toLowerCase().includes(query))
 $('#grid').replaceChildren()
 for(const {key,title,detail,url,private:locked} of matches){
  const el=document.createElement('article'), pinned=pins.has(key)
  el.innerHTML='<a>'+artwork(key)+'</a><div class="caption"><button><svg width="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="'+(pinned?'currentColor':'none')+'"><path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z"/></svg></button></div>'
  const a=el.querySelector('a'), b=el.querySelector('button')
  a.href=url
  const h=document.createElement('h2'),d=document.createElement('small')
  h.textContent=title
  d.textContent=locked?'Private · '+detail:detail
  if(locked)d.className='private'
  a.rel='noreferrer'
  a.append(h,d)
  b.ariaPressed=String(pinned)
  b.ariaLabel=(pinned?'Unpin ':'Pin ')+title
  b.title=b.ariaLabel
  b.onclick=()=>{
   pinned?pins.delete(key):pins.add(key)
   if(!locked)try{localStorage.setItem('pinned',JSON.stringify([...pins].filter(k=>publicItems.some(p=>p.key===k))))}catch{}
   const index=matches.findIndex(p=>p.key===key)
   render()
   const buttons=document.querySelectorAll('article button')
   ;(buttons[index]||buttons[index-1]||$('#all')).focus({preventScroll:true})
  }
  $('#grid').append(el)
 }
 $('#empty').textContent=matches.length?'':query?'No matches. Try another search.':only?'Use the bookmark on a project to pin it here.':'No public our_ projects found.'
}
$('#all').onclick=()=>{only=false;render()}
$('#pins').onclick=()=>{only=true;render()}
$('input').oninput=render
async function sync(){
 if($('#refresh').disabled)return
 $('#refresh').disabled=true
 $('#sync').textContent='Checking GitHub…'
 try{
  const aliases=fetch('/api/domains',{cache:'no-store',signal:AbortSignal.timeout(6000)})
   .then(r=>r.ok?r.json():{}).catch(()=>({}))
  let repos=[]
  for(let i=1;;i++){
   const response=await fetch('https://api.github.com/users/SeaBoiii/repos?type=owner&sort=full_name&per_page=100&page='+i,{signal:AbortSignal.timeout(12000),cache:'no-cache'})
   if(!response.ok)throw Error()
   const batch=await response.json()
   repos.push(...batch)
   if(batch.length<100)break
  }
  domains=new Map(Object.entries(await aliases).filter(([,url])=>/^https:\/\/[a-z0-9-]+\.aleemxnurul\.love\/$/.test(url)))
  publicItems=repos.filter(r=>r.private===false&&(r.name==='aleemxnurul'||/^our_.+/i.test(r.name))&&r.name.toLowerCase()!=='our_hub').sort((a,b)=>archiveRank(a.name)-archiveRank(b.name)||b.pushed_at.localeCompare(a.pushed_at)).map(project)
  items=[...privateItems,...publicItems]
  render()
  $('#sync').textContent='Synced with GitHub · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch{$('#sync').textContent='GitHub unavailable · Showing saved list'}
 finally{$('#refresh').disabled=false}
}

function clearPrivate(){
 generation++
 clearTimeout(timer)
 for(const p of privateItems)pins.delete(p.key)
 privateItems=[]
 items=publicItems
 $('#login').hidden=false
 $('#logout').hidden=true
 $('input').value=''
 only=false
 render()
}
async function checkSession(){
 const id=++generation
 try{
  const res=await fetch('/api/projects',{cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(id!==generation)return
  if(res.status===401){if(privateItems.length||!$('#logout').hidden)clearPrivate();return}
  if(!res.ok)throw Error()
  const data=await res.json()
  if(id!==generation)return
  if(!Array.isArray(data.projects)||!(data.expiry>Date.now()))throw Error()
  clearTimeout(timer)
  timer=setTimeout(clearPrivate,data.expiry-Date.now())
  privateItems=data.projects.map(project)
  items=[...privateItems,...publicItems]
  $('#login').hidden=true
  $('#logout').hidden=false
  $('#notice').textContent=privateItems.length?'':'No private projects found. Check the GitHub App installation.'
  render()
 }catch{
  if(id!==generation)return
  clearPrivate()
  $('#notice').textContent='Private projects unavailable. Try refreshing.'
 }
}
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('hub-session'):null
if(channel)channel.onmessage=clearPrivate
$('#logout').onclick=async()=>{
 clearPrivate()
 channel?.postMessage('logout')
 try{
  if(!(await fetch('/api/logout',{method:'POST'})).ok)throw Error()
  $('#notice').textContent='Signed out.'
 }catch{$('#notice').textContent='Sign-out failed. Refresh and try again.'}
}
if(location.search.includes('auth=')){
 $('#notice').textContent='Sign-in failed. Only the owner can view private projects.'
 history.replaceState(null,'','/')
}
window.addEventListener('pagehide',clearPrivate)
window.addEventListener('pageshow',()=>checkSession())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession()})
$('#refresh').onclick=()=>{sync();checkSession()}
render()
sync()
setInterval(()=>{if(!document.hidden){sync();checkSession()}},300000)
