const $=s=>document.querySelector(s)
const labels=new Map(Object.entries({
 honeymoon:'New Zealand trip planner',home:'Bayshore flat designs',gallery:'Wedding photo collection',
 misses:'Who misses more?',flight:'Wedding invitation & RSVP',miles:'Card rewards calculator',
 hearts:'Conversation cards for two',journey:'Cinematic wedding invitation'
}))
const sites=new Map([['gallery','gallery'],['flight','rsvp'],['misses','missu']])
const page=name=>'https://seaboiii.github.io/'+encodeURIComponent(name)+'/'
function project(r){
 const key=r.name.slice(4)
 const title='Our '+key.replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
 let url='https://github.com/SeaBoiii/'+encodeURIComponent(r.name)
 if(r.has_pages)url=sites.has(key)?'https://'+sites.get(key)+'.aleemxnurul.love/':page(r.name)
 else if(/^https:\/\//i.test(r.homepage)&&URL.canParse(r.homepage))url=r.homepage
 return {key,title,url,detail:labels.get(key)||r.description||(r.has_pages?'Open project':'View on GitHub')}
}
let items=Array.from(labels.keys(),key=>project({name:'our_'+key,has_pages:true}))
let pins=new Set(),only=false
try{pins=new Set(JSON.parse(localStorage.getItem('pinned')||'[]'))}catch{}
function render(){
 $('#all span').textContent=items.length
 $('#pins span').textContent=items.filter(p=>pins.has(p.key)).length
 $('#all').ariaPressed=String(!only)
 $('#pins').ariaPressed=String(only)
 const query=$('input').value.trim().toLowerCase().replaceAll('_',' ')
 const matches=items.filter(p=>(!only||pins.has(p.key))&&(p.title+' '+p.detail+' '+p.url).toLowerCase().includes(query))
 $('#grid').replaceChildren()
 for(const {key,title,detail,url} of matches){
  const el=document.createElement('article'), pinned=pins.has(key)
  el.innerHTML='<a>'+artwork(key)+'</a><div class="caption"><button><svg width="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="'+(pinned?'currentColor':'none')+'"><path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z"/></svg></button></div>'
  const a=el.querySelector('a'), b=el.querySelector('button')
  a.href=url
  const h=document.createElement('h2'),d=document.createElement('small')
  h.textContent=title
  d.textContent=detail
  a.append(h,d)
  b.ariaPressed=String(pinned)
  b.ariaLabel=(pinned?'Unpin ':'Pin ')+title
  b.title=b.ariaLabel
  b.onclick=()=>{
   pinned?pins.delete(key):pins.add(key)
   try{localStorage.setItem('pinned',JSON.stringify([...pins]))}catch{}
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
  let repos=[]
  for(let i=1;;i++){
   const response=await fetch('https://api.github.com/users/SeaBoiii/repos?type=owner&sort=full_name&per_page=100&page='+i,{signal:AbortSignal.timeout(12000),cache:'no-cache'})
   if(!response.ok)throw Error()
   const batch=await response.json()
   repos.push(...batch)
   if(batch.length<100)break
  }
  items=repos.filter(r=>r.private===false&&/^our_.+/i.test(r.name)&&r.name.toLowerCase()!=='our_hub').sort((a,b)=>b.pushed_at.localeCompare(a.pushed_at)).map(project)
  render()
  $('#sync').textContent='Synced with GitHub · '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch{$('#sync').textContent='GitHub unavailable · Showing saved list'}
 finally{$('#refresh').disabled=false}
}
$('#refresh').onclick=sync
render()
sync()
setInterval(()=>{if(!document.hidden)sync()},300000)
