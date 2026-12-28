import test from 'node:test'
import assert from 'node:assert/strict'
import {setup,order} from './client.js'
import {create,update,refundable} from '../code/domain.js'
for(const amount of [0,-1,'abc',0.5,100000001])test('reject '+amount,()=>assert.throws(()=>create({...order,amount})))
for(const scenario of ['Decline','Expired card','Insufficient funds','Invalid credentials','Timeout','Fraud block']){
 test(scenario,()=>{
 const p=create({...order,scenario})
 assert.equal(p.status,scenario==='Timeout'?'expired':'failed')
 assert.throws(()=>update(p,{action:'capture'}))
 })
}
test('refund predicates',()=>{
 for(const value of [0,1,100,101,0.5])assert.equal(refundable('captured',100,value),[1,100].includes(value))
 assert.equal(refundable('failed',100,1),false)
})
test('manual cancel is final',()=>{
 const p=create({...order,manual:true})
 assert.equal(update(p,{action:'cancel'}).status,'cancelled')
 assert.throws(()=>update(p,{action:'capture'}))
})
test('amount rule',()=>assert.equal(create({...order,amount:5000001}).status,'failed'))
const {call,merchant,server}=await setup()
test.after(()=>server.close())
const a=await merchant()
test('authentication and validation',async()=>{
 assert.equal((await call())[0],401)
 assert.equal((await call('payments',{...order,currency:'XXX'},a))[0],422)
})
test('merchant isolation and retries',async()=>{
 const submit=()=>call('payments',order,a,'same')
 const [[s,p],[t,q]]=await Promise.all([submit(),submit()])
 assert.deepEqual([s,t].sort(),[200,201])
 assert.equal(p.id,q.id)
 assert.equal((await call('payments/'+p.id,undefined,await merchant()))[0],404)
 assert.equal((await call('payments',{...order,amount:1},a,'same'))[0],409)
})
for(const method of ['Card','UPI','Net banking'])test(method+' lifecycle',async()=>{
 const [,p]=await call('payments',{...order,method,manual:true},a)
 const act=(action,amount,key)=>call('payments/'+p.id,{action,amount},a,key)
 assert.equal(p.status,'authorized')
 assert.equal((await act('refund',1))[0],409)
 assert.equal((await act('capture'))[1].status,'captured')
 for(let i=0;i<2;i++)assert.equal((await act('refund',2500,p.id))[1].refunded,2500)
 assert.equal((await act('refund',7501))[0],409)
 assert.equal((await act('refund',7500))[1].status,'refunded')
 assert.equal((await act('refund',1))[0],409)
})
test('rotation and quota',async()=>{
 const old=await merchant()
 const [,fresh]=await call('rotate',{},old)
 assert.equal((await call('payments',undefined,old))[0],401)
 for(let i=1;i<=200;i++)assert.equal((await call('payments',undefined,fresh.key))[0],i===200?429:200)
})
