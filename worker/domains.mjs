const suffix='.aleemxnurul.love'
const reserved=new Set(['first-rsvp','www','hub','mail','smtp','imap','pop','pop3','ftp','ssh','admin','api','autodiscover','autoconfig','localhost','ns1','ns2','webmail','mta-sts','vpn','auth','login','sso','dev','staging','status','cdn','assets','static','oauth','dashboard','billing','support','docs','git','proxy','mx','dns','test'])
export function aliases(repos,existing){
 const result=new Map()
 const ambiguous=new Set()
 for(const r of repos){
  if(r.private!==false||r.owner?.id!==5379756||!/^our_[a-z0-9._-]+$/i.test(r.name))continue
  const label=r.name.slice(4).toLowerCase().replace(/[_.]+/g,'-')
  if(!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label)||label.startsWith('xn--')||existing.has(label)||reserved.has(label))continue
  if(result.has(label)&&result.get(label).name!==r.name)ambiguous.add(label)
  result.set(label,{name:r.name,pages:r.has_pages===true})
 }
 for(const key of ambiguous)result.delete(key)
 return result
}
let saved,pending
async function discover(){
 const cache=caches.default
 const key='https://hub.aleemxnurul.love/api/internal-public-index-v1'
 const hit=await cache.match(key)
 if(hit){
  const data=await hit.json()
  if(data.until>Date.now())return data
 }
 const repos=[]
 for(let page=1;;page++){
  const response=await fetch('https://api.github.com/users/SeaBoiii/repos?type=owner&sort=full_name&per_page=100&page='+page,{headers:{'User-Agent':'SeaBoiii-Our-Hub','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(7000)})
  if(!response.ok)throw Error('Index unavailable')
  const batch=await response.json()
  for(const {name,private:privateRepo,owner,has_pages} of batch){
   if(privateRepo===false&&owner?.id===5379756&&/^our_/i.test(name))repos.push({name,private:false,owner:{id:owner.id},has_pages})
  }
  if(batch.length<100)break
 }
 const data={repos,until:Date.now()+120000}
 await cache.put(key,Response.json(data,{headers:{'Cache-Control':'public, max-age=120'}}))
 return data
}
async function index(existing){
 if(!saved||saved.until<Date.now()){
  pending??=discover().finally(()=>{pending=undefined})
  saved=await pending
 }
 return aliases(saved.repos,existing)
}
export async function route(request,url,env,serve){
 const existing=new Set((env.EXISTING_HOSTS||'').split(','))
 if(url.hostname==='hub'+suffix&&url.pathname==='/api/domains'){
  const map=await index(existing)
  return Response.json(Object.fromEntries([...map].map(([label,r])=>[r.name,'https://'+label+suffix+'/'])),{headers:{'Cache-Control':'no-store'}})
 }
 const label=url.hostname.slice(0,-suffix.length)
 if(!url.hostname.endsWith(suffix)||!env.EXISTING_HOSTS||existing.has(label))return fetch(request)
 if(!['GET','HEAD'].includes(request.method)||label.includes('.'))return new Response(null,{status:404})
 const canonical=new Map([['flight','rsvp'],['misses','missu'],['for-her','foryou'],['sort-of-us','sortofus']]).get(label)
 if(canonical)return Response.redirect('https://'+canonical+suffix+url.pathname+url.search,302)
 const project=(await index(existing)).get(label)
 if(!project)return new Response('Project not found.',{status:404,headers:{'Cache-Control':'no-store'}})
 if(!project.pages)return Response.redirect('https://github.com/SeaBoiii/'+project.name,302)
 return serve(request,url,project.name)
}
