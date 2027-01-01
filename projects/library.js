const $=s=>document.querySelector(s)
const genres=['All',...Object.keys(groups).filter(g=>g!=='Hardware'),'Other']
const sections={All:genres.slice(1),Games:gameSections,Coursework:['Hardware','Software'],AMD:['Games','Experiences']}
const hash=()=>location.hash.toLowerCase()==='#hardware'?'coursework/hardware':location.hash.slice(1).toLowerCase()
const chosen=()=>genres.find(g=>g.toLowerCase()===hash().split('/')[0])||'All'
let library=[],hiddenRepos=[],timer,version=0
function element(tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 return el
}
function link(title,url){
 const a=element('a',title)
 a.href=url
 a.rel='noreferrer'
 return a
}
function normalize(r){
 const meta=catalog.get(r.name)
 const title=meta?.title||r.name.replace(/[._-]+/g,' ').trim().replace(/\b\w/g,c=>c.toUpperCase())
 const repo='https://github.com/SeaBoiii/'+encodeURIComponent(r.name)
 const page=r.has_pages?'https://seaboiii.github.io/'+encodeURIComponent(r.name)+'/':null
 const home=URL.canParse(r.homepage)&&/^https:\/\//i.test(r.homepage)?r.homepage:null
 const site=meta?.site||home||page
 const group=meta?.genre||category(r)
 const genre=group==='Hardware'?'Coursework':group
 let sub=''
 if(genre==='Games')sub=gameGenre(r)
 if(genre==='Coursework')sub=group==='Hardware'?'Hardware':'Software'
 if(genre==='AMD')sub=['tetris','wordle'].includes(r.name)||r.topics?.includes('game')?'Games':'Experiences'
 return {...r,title,repo,site,genre,sub,desc:meta?.desc||r.description||r.name}
}
function card(r,grouped){
 const el=document.createElement('article')
 const meta=element('div','')
 meta.className='meta'
 meta.innerHTML=r.genre==='Games'?gameIcon(r.name):icon(r.sub==='Hardware'?'Hardware':r.genre,r.name)
 if(r.private)meta.append(element('strong','Private'))
 meta.append(element('span',chosen()==='All'&&r.sub?r.sub:r.genre))
 const title=element(grouped?'h3':'h2','')
 title.append(link(r.title,r.site||r.repo))
 const actions=element('div','')
 actions.className='actions'
 if(r.site)actions.append(link('Open site ↗',r.site))
 else actions.append(element('span',r.language||'Repository'))
 actions.append(link('GitHub ↗',r.repo))
 el.append(meta,title,element('p',r.desc),actions)
 return el
}
for(const name of genres){
 const b=element('button',name)
 b.onclick=()=>{if(chosen()!==name||hash().includes('/'))location.hash=name.toLowerCase()}
 $('#tabs').append(b)
}
function render(){
 const all=[...hiddenRepos,...library]
 const genre=chosen()
 const subs=sections[genre]||[]
 for(const b of $('#tabs').children){
  b.ariaPressed=String(b.textContent===genre)
  b.hidden=b.textContent==='Other'&&!all.some(r=>r.genre==='Other')&&genre!=='Other'
 }
 const q=$('input').value.trim().toLowerCase()
 const result=all.filter(r=>(genre==='All'||r.genre===genre)&&[r.name,r.genre,r.sub,r.title,r.desc,r.language,...(r.topics||[])].join(' ').toLowerCase().includes(q))
 result.sort((a,b)=>$('select').value==='az'?a.title.localeCompare(b.title):(b.pushed_at||'').localeCompare(a.pushed_at||''))
 const grid=$('#grid')
 grid.replaceChildren()
 function cards(rows){
  const list=element('div','')
  list.className='cards'
  list.append(...rows.map(r=>card(r,subs.length>0)))
  return list
 }
 if(!subs.length)grid.append(cards(result))
 for(const sub of subs){
  const rows=result.filter(r=>(genre==='All'?r.genre:r.sub)===sub)
  if(!rows.length)continue
  // Keep each category in its own page order when browsing All.
  const order=sections[sub]
  if(genre==='All'&&order)rows.sort((a,b)=>order.indexOf(a.sub)-order.indexOf(b.sub))
  const section=element('section','')
  const heading=element('h2',sub)
  heading.id='heading-'+sub.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  section.setAttribute('aria-labelledby',heading.id)
  section.append(heading,cards(rows))
  grid.append(section)
 }
 $('#count').textContent=result.length+(result.length===1?' project':' projects')
 $('#empty').hidden=!!result.length
}
async function sync(){
 if($('#refresh').disabled)return
 $('#refresh').disabled=true
 $('#sync').textContent='Checking GitHub…'
 try{
  const repos=[]
  for(let page=1;;page++){
   const res=await fetch('https://api.github.com/users/SeaBoiii/repos?type=owner&sort=full_name&per_page=100&page='+page,{cache:'no-cache',signal:AbortSignal.timeout(12000)})
   if(!res.ok)throw Error()
   const batch=await res.json()
   repos.push(...batch)
   if(batch.length<100)break
  }
  library=repos.filter(r=>r.private===false&&r.owner?.id===5379756&&!/^(our_|aleemxnurul$|confession$|for_her$|sort_of_us$|wymm$|rsvp$)/i.test(r.name)).map(normalize)
  $('#sync').textContent='Synced with GitHub · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch{
  if(!library.length)library=[...catalog.keys()].map(name=>normalize({name}))
  $('#sync').textContent='GitHub unavailable · Showing saved list'
 }finally{$('#refresh').disabled=false;render()}
}
function clearPrivate(){
 version++
 clearTimeout(timer)
 hiddenRepos=[]
 $('#login').hidden=false
 $('#logout').hidden=true
 $('input').value=''
 render()
}
async function session(){
 const id=++version
 try{
  const res=await fetch('/api/library',{cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(id!==version)return
  if(res.status===401){if(!$('#logout').hidden)clearPrivate();return}
  if(!res.ok)throw Error()
  const data=await res.json()
  if(id!==version)return
  if(!(data.expiry>Date.now()))throw Error()
  hiddenRepos=data.projects.filter(r=>r.private&&!/^(our_|aleemxnurul$|confession$|for_her$|sort_of_us$|wymm$|rsvp$)/i.test(r.name)).map(normalize)
  clearTimeout(timer)
  timer=setTimeout(clearPrivate,data.expiry-Date.now())
  $('#login').hidden=true
  $('#logout').hidden=false
  $('#notice').textContent=''
  render()
 }catch{
  if(id!==version)return
  if(!$('#logout').hidden)clearPrivate()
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
 history.replaceState(null,'','/projects/')
}
let sortChosen=false
function enterCategory(){
 if(!sortChosen)$('select').value=['All','AMD','Games'].includes(chosen())?'az':'recent'
 render()
}
window.addEventListener('hashchange',enterCategory)
enterCategory()
window.addEventListener('pagehide',clearPrivate)
window.addEventListener('pageshow',session)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)session()})
$('input').oninput=render
$('select').onchange=()=>{sortChosen=true;render()}
$('#refresh').onclick=()=>{sync();session()}
sync()
setInterval(()=>{if(!document.hidden){sync();session()}},300000)
