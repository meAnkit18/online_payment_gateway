import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomBytes,createHash} from 'node:crypto'
import {create,update,requireValid} from './domain.js'
export function gateway(file=':memory:'){
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS merchants(id INTEGER PRIMARY KEY,hash TEXT UNIQUE); CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY,owner INTEGER,data TEXT); CREATE TABLE IF NOT EXISTS requests(owner INTEGER,k TEXT,body TEXT,result TEXT,PRIMARY KEY(owner,k))')
 const sql=s=>db.prepare(s)
 const hash=s=>createHash('sha256').update(s).digest('hex')
 const html=readFileSync(new URL('index.html',import.meta.url))
 const limits=new Map()
 const server=http.createServer(async(req,res)=>{
  const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
  try{
   requireValid(/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host),403)
   if(req.url==='/'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end(html)}
   const post=req.method==='POST'
   requireValid(post||req.method==='GET',405)
   let body=''
   if(post){
    requireValid(req.headers['content-type']==='application/json',415)
    for await(const chunk of req){body+=chunk;requireValid(body.length<=4096,413)}
   }
   const key='test_sk_'+randomBytes(24).toString('hex')
   if(post&&req.url==='/v1/merchants'){
    sql('INSERT INTO merchants(hash) VALUES(?)').run(hash(key))
    return send(201,{key})
   }
   const user=sql('SELECT id FROM merchants WHERE hash=?').get(hash((req.headers.authorization||'').replace(/^Bearer /,'')))
   requireValid(user,401,'Open a valid workspace')
   const owner=user.id
   let window=limits.get(owner)
   if(!window||Date.now()>=window.end){window={end:Date.now()+60000,n:0};limits.set(owner,window)}
   if(++window.n>200){res.setHeader('Retry-After',Math.ceil((window.end-Date.now())/1000));return send(429,{error:'Try again later'})}
   if(post&&req.url==='/v1/rotate'){
    sql('UPDATE merchants SET hash=? WHERE id=?').run(hash(key),owner)
    return send(200,{key})
   }
   const match=req.url.match(/^\/v1\/payments(?:\/(pay_[a-f0-9-]+))?$/)
   requireValid(match,404)
   const id=match[1]
   const p=id&&JSON.parse(sql('SELECT data FROM payments WHERE owner=? AND id=?').get(owner,id)?.data||'null')
   requireValid(!id||p,404,'Payment unavailable')
   if(!post)return send(200,p||sql('SELECT data FROM payments WHERE owner=? ORDER BY rowid DESC').all(owner).map(r=>JSON.parse(r.data)))
   const k=req.headers['idempotency-key']
   requireValid(k&&k.length<=100,400,'Provide Idempotency-Key')
   const prior=sql('SELECT * FROM requests WHERE owner=? AND k=?').get(owner,k)
   const fingerprint=hash(req.url+body)
   if(prior){requireValid(prior.body===fingerprint,409,'Key conflict');return send(200,JSON.parse(prior.result))}
   const input=JSON.parse(body)
   requireValid(input&&typeof input==='object')
   const result=p?update(p,input):create(input)
   const data=JSON.stringify(result)
   db.exec('BEGIN')
   try{
    sql('INSERT OR REPLACE INTO payments VALUES(?,?,?)').run(result.id,owner,data)
    sql('INSERT INTO requests VALUES(?,?,?,?)').run(owner,k,fingerprint,data)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
   send(id?200:201,result)
  }catch(e){send(e.status||(e instanceof SyntaxError?400:500),{error:e.status?e.message:'Request failed'})}
 })
 return server.on('close',()=>db.close())
}
if(import.meta.main)gateway('lab.sqlite').listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
