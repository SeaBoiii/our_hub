import {route} from './domains.mjs'
const hub='https://hub.aleemxnurul.love'
const owner=5379756
const projects=['home','honeymoon','hearts','miles','journey']
async function serve(request,url,name){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:404})
 const root='/'+name+'/'
 const upstream=new URL('https://seaboiii.github.io')
 upstream.pathname=url.pathname.startsWith(root)?url.pathname:root+url.pathname.slice(1)
 if(!upstream.pathname.startsWith(root)||/%2e|%2f|%5c/i.test(url.pathname))return new Response(null,{status:400})
 upstream.search=url.search
 const headers=new Headers()
 for(const h of ['Range','If-None-Match','If-Modified-Since'])if(request.headers.has(h))headers.set(h,request.headers.get(h))
 const res=await fetch(upstream,{headers,method:request.method,redirect:'manual'})
 if(res.status>=300&&res.status<400&&res.headers.has('location')){
  const next=new URL(res.headers.get('location'),upstream)
  if(next.origin!==upstream.origin||!next.pathname.startsWith(root))return new Response(null,{status:502})
  return Response.redirect(url.origin+next.pathname+next.search,302)
 }
 return res
}
const enc=new TextEncoder()
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)))
const read=(req,name)=>req.headers.get('Cookie')?.split('; ').find(s=>s.startsWith('__Host-'+name+'='))?.slice(name.length+8)
const cookie=(name,value,ttl)=>'__Host-'+name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+ttl
function reply(data,status=200,cookies=[]){
 const headers=new Headers({'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Type':'application/json','Cross-Origin-Resource-Policy':'same-origin'})
 if(status===303)headers.set('Location',data)
 for(const c of cookies)headers.append('Set-Cookie',c)
 return new Response(status===303?null:JSON.stringify(data),{headers,status})
}
async function github(path,token){
 const r=await fetch('https://api.github.com'+path,{headers:{'User-Agent':'SeaBoiii-Our-Hub',Authorization:'Bearer '+token}})
 if(!r.ok)throw Error('GitHub unavailable')
 return r.json()
}
async function auth(req,url,env){
 if(!env.SESSION_KEY)return reply({},503)
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(env.SESSION_KEY),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt'])
 const redirect_uri=hub+'/api/callback',client_id=env.CLIENT_ID
 if(url.pathname==='/api/login'){
  const state=random(),verifier=random()
  const q=new URLSearchParams({client_id,redirect_uri,state,code_challenge:b64(await crypto.subtle.digest('SHA-256',enc.encode(verifier))),code_challenge_method:'S256'})
  return reply('https://github.com/login/oauth/authorize?'+q,303,[cookie('flow',state+'.'+verifier+(url.searchParams.get('next')==='projects'?'.projects':''),600)])
 }
 if(url.pathname==='/api/callback'){
  const [state,code_verifier,destination]=(read(req,'flow')||'').split('.')
  const back=destination==='projects'?'/projects/':'/'
  const code=url.searchParams.get('code')
  if(!code_verifier||!code||state!==url.searchParams.get('state'))return reply(back+'?auth=failed',303)
  const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams({code,client_id,client_secret:env.CLIENT_SECRET,redirect_uri,code_verifier})})
  const {access_token,expires_in}=await r.json()
  if(!access_token||(await github('/user',access_token)).id!==owner)return reply(back+'?auth=denied',303,[cookie('flow','',0),cookie('session','',0)])
  const ttl=Math.min(28800,expires_in||28800),iv=crypto.getRandomValues(new Uint8Array(12))
  const data=enc.encode(JSON.stringify([access_token,Date.now()+ttl*1000]))
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)
  return reply(back,303,[cookie('flow','',0),cookie('session',btoa(String.fromCharCode(...iv,...new Uint8Array(cipher))),ttl)])
 }
 if(url.pathname==='/api/logout'&&req.method==='POST'&&req.headers.get('Origin')===hub)return reply({},200,[cookie('session','',0)])
 const library=url.pathname==='/api/library'
 if(!library&&url.pathname!=='/api/projects')return reply({},404)
 let token,expiry
 try{
  const bytes=Uint8Array.from(atob(read(req,'session')||''),c=>c.charCodeAt(0))
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
  ;[token,expiry]=JSON.parse(new TextDecoder().decode(data))
 }catch{return reply({},401)}
 if(Date.now()>=expiry||(await github('/user',token)).id!==owner)return reply({},401)
 const links=JSON.parse(env.PRIVATE_LINKS||'{}'),projects=[]
 for(let page=1;;page++){
  const batch=await github('/user/repos?visibility=private&affiliation=owner&per_page=100&page='+page,token)
  for(const r of batch)if(r.private&&r.owner.id===owner&&(library?!/^(our_|aleemxnurul$)/i.test(r.name):/^(our_.+|aleemxnurul)$/i.test(r.name)))
   projects.push({name:r.name,private:true,homepage:library?r.homepage:links[r.name]||r.homepage,...(library?{language:r.language,topics:r.topics,has_pages:r.has_pages}:{}),pushed_at:r.pushed_at,description:r.description})
  if(batch.length<100)break
 }
 return reply({projects,expiry})
}
export default {async fetch(req,env){
 const url=new URL(req.url)
 const key=projects.find(k=>url.hostname===k+'.aleemxnurul.love')
 const api=url.hostname==='hub.aleemxnurul.love'&&url.pathname.startsWith('/api/')
 if(!api&&!key&&(!env.EXISTING_HOSTS||env.EXISTING_HOSTS.split(',').some(k=>url.hostname===k+'.aleemxnurul.love')))return fetch(req)
 if(url.protocol!=='https:')return Response.redirect('https://'+url.host+url.pathname+url.search,301)
 try{
  if(url.hostname==='first-rsvp.aleemxnurul.love'){
   // The original invitation was built with /rsvp/ as its asset base.
   if(url.pathname.startsWith('/rsvp/'))url.pathname='/our_rsvp/'+url.pathname.slice(6)
   return await serve(req,url,'our_rsvp')
  }
  if(key)return await serve(req,url,'our_'+key)
  if(api&&url.pathname!=='/api/domains')return await auth(req,url,env)
  return await route(req,url,env,serve)
 }catch{return reply({},502)}
}}
