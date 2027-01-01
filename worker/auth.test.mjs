import worker from './index.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
const origin='https://hub.aleemxnurul.love'
const env={SESSION_KEY:btoa('a'.repeat(32)),CLIENT_ID:'test',CLIENT_SECRET:'test'}
const call=(path,cookie='',opts={})=>worker.fetch(new Request(origin+'/api/'+path,{headers:{cookie,origin},...opts}),env)
test('owner-only login, state validation, private filtering and logout', async t=>{
 let id=1
 t.mock.method(globalThis,'fetch',async url=>{
  if(url.endsWith('/access_token'))return Response.json({access_token:'mock-token'})
  if(url.endsWith('/user'))return Response.json({id})
  return Response.json(['our_test','other'].map(name=>({name,private:true,owner:{id}})))
 })
 assert.equal((await call('projects')).status,401)
 const login=await call('login')
 const flow=login.headers.get('set-cookie').split(';')[0]
 const state=new URL(login.headers.get('location')).searchParams.get('state')
 const callback='callback?code=test&state='+state
 assert.equal((await call(callback)).headers.get('location'),'/?auth=failed')
 assert.equal((await call(callback,flow)).headers.get('location'),'/?auth=denied')
 id=5379756
 const ok=await call(callback,flow)
 const session=ok.headers.getSetCookie()[1].split(';')[0]
 assert(!session.includes('mock-token'))
 assert.equal((await call('library')).status,401)
 const library=await call('library',session)
 assert.equal(library.headers.get('cache-control'),'private, no-store')
 assert.deepEqual((await library.json()).projects.map(r=>r.name),['other'])
 const start=await call('login?next=projects')
 const route=start.headers.get('set-cookie').split(';')[0]
 const nonce=new URL(start.headers.get('location')).searchParams.get('state')
 assert.equal((await call('callback?code=test&state='+nonce,route)).headers.get('location'),'/projects/')
 const result=await call('projects',session)
 assert.equal(result.headers.get('cache-control'),'private, no-store')
 assert.deepEqual((await result.json()).projects.map(r=>r.name),['our_test'])
 assert.equal((await call('projects',session.replace('session=','session=abcd'))).status,401)
 assert.match((await call('logout',session,{method:'POST'})).headers.get('set-cookie'),/Max-Age=0/)
})
