import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cloud} from '../cloud.js'
const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')

test('Google is the only login action and returns to Gavmony',async t=>{
  const calls=[]
  const auth={signInWithOAuth:async options=>{calls.push(options);return {error:null}}}
  const controller=Object.assign(Object.create(cloud),{ready:true,client:{auth}})
  t.mock.method(globalThis,'fetch',async()=>Response.json({external:{google:true}}))
  await controller.signInGoogle()
  assert.deepEqual(calls,[{provider:'google',options:{redirectTo:'https://f-gav.github.io/Gavmony/',queryParams:{prompt:'select_account'}}}])
  assert.match(source('app.js'),/Войти через Google/)
  assert.doesNotMatch(source('app.js')+source('cloud.js'),/account-login|account-signup|authDialog|signInWithPassword|signUp\(|signInWithOtp|auth-form/)
})
test('Disabled OAuth does not redirect to an error page',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({external:{google:false}}))
  await assert.rejects(Object.assign(Object.create(cloud),{ready:true,client:{}}).signInGoogle(),/пока не подключён/)
})
test('Wordmark only in header, app icons preserved',()=>{
  const html=source('index.html')
  const header=html.match(/<header[\s\S]*?<\/header>/)[0]
  assert.doesNotMatch(header,/<img|brand-logo/)
  assert.match(header,/Gav<span class="brand-accent">mony/)
  assert.match(html,/rel="apple-touch-icon"/)
  assert.match(html,/rel="icon"/)
  for(const size of [192,512])assert.ok(JSON.parse(source('manifest.webmanifest')).icons.some(icon=>icon.sizes===size+'x'+size))
})
