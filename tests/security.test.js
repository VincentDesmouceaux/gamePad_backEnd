const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const configure = require('../middlewares/security');
test('security middleware HTTP contract', async () => {
  const app = express(); configure(app); app.use(express.json({limit:'100kb'}));
  app.get('/health', (_,res)=>res.json({ok:true}));
  app.post('/user/login', (_,res)=>res.sendStatus(401));
  app.post('/payload', (_,res)=>res.sendStatus(200));
  const server = await new Promise(resolve => { const s=app.listen(0,'127.0.0.1',()=>resolve(s)); });
  const base=`http://127.0.0.1:${server.address().port}`;
  try {
    const origin='https://rawg-by-vincent.netlify.app';
    let r=await fetch(base+'/health',{headers:{Origin:origin}});
    assert.equal(r.status,200); assert.equal(r.headers.get('x-powered-by'),null); assert.equal(r.headers.get('x-content-type-options'),'nosniff'); assert.equal(r.headers.get('access-control-allow-origin'),origin); await r.text();
    r=await fetch(base+'/health',{headers:{Origin:'https://untrusted.example'}}); assert.equal(r.headers.get('access-control-allow-origin'),null); await r.text();
    for(let i=0;i<31;i++){r=await fetch(base+'/user/login',{method:'POST'}); assert.equal(r.status,i<30?401:429); await r.text();}
    r=await fetch(base+'/payload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:'x'.repeat(150000)})}); assert.equal(r.status,413); await r.text();
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
