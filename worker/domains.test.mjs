import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './index.mjs'
import {aliases} from './domains.mjs'
const repo=(name,options={})=>({name,owner:{id:5379756},private:false,has_pages:true,...options})
test('public aliases preserve existing names and reject ambiguous or unsafe labels',()=>{
 const examples=[repo('our_travel'),repo('our_Road_Trip'),repo('our_private',{private:true}),repo('our_external',{owner:{id:123}}),repo('our_hub'),repo('other'),repo('our_mail'),repo('our_foo-bar'),repo('our_foo_bar'),repo('our_old'),repo('our_-oops'),repo('our_'+'a'.repeat(64))]
 assert.deepEqual([...aliases(examples,new Set(['old'])).keys()],['travel','road-trip'])
})
test('a public site is served from its Pages path, with no private access or credentials',async t=>{
 const calls=[]
 t.mock.method(globalThis,'fetch',async (url,opts)=>{
  if(String(url).startsWith('https://api.github.com/'))return Response.json([repo('our_travel'),repo('our_draft',{has_pages:false}),repo('our_secret',{private:true}),repo('our_flight')])
  calls.push([url,opts])
  return new Response('live')
 })
 globalThis.caches={default:{match:async()=>null,put:async()=>{}}}
 const call=(sub,path='/')=>worker.fetch(new Request('https://'+sub+'.aleemxnurul.love'+path,{headers:{Cookie:'example=abc'}}),{EXISTING_HOSTS:'hub,rsvp'})
 assert.equal(await (await call('travel')).text(),'live')
 assert.equal(calls[0][0].href,'https://seaboiii.github.io/our_travel/')
 assert.equal(calls[0][1].headers.has('Cookie'),false)
 await call('travel','/our_travel/style.css')
 assert.equal(calls[1][0].href,'https://seaboiii.github.io/our_travel/style.css')
 assert.equal((await call('draft')).headers.get('location'),'https://github.com/SeaBoiii/our_draft')
 assert.equal((await call('flight')).headers.get('location'),'https://rsvp.aleemxnurul.love/')
 assert.equal((await call('secret')).status,404)
 assert.equal((await call('unknown')).status,404)
 assert.equal(await (await call('rsvp')).text(),'live')
 assert.equal(calls.at(-1)[0].url,'https://rsvp.aleemxnurul.love/')
})

test('the first invitation keeps its old asset base without taking over Flight',async t=>{
 const urls=[]
 t.mock.method(globalThis,'fetch',async input=>{
  urls.push(input.href||input.url)
  return new Response('ok')
 })
 for(const url of ['https://first-rsvp.aleemxnurul.love/','https://first-rsvp.aleemxnurul.love/rsvp/images/hero.jpg','https://rsvp.aleemxnurul.love/']){
  await worker.fetch(new Request(url),{EXISTING_HOSTS:'hub,rsvp'})
 }
 assert.deepEqual(urls,['https://seaboiii.github.io/our_rsvp/','https://seaboiii.github.io/our_rsvp/images/hero.jpg','https://rsvp.aleemxnurul.love/'])
})
