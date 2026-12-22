const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const User=require('../models/User');
const base=process.env.TEST_BASE;
const uri=process.env.TEST_MONGO;
assert.match(uri,/^mongodb:\/\/127\.0\.0\.1:\d+\/gamepad_release_test$/);
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/);
async function call(method,path,status,body,token){
 const r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const text=await r.text(); assert.equal(r.status,status,method+' '+path); return text&&r.headers.get('content-type')?.includes('json')?JSON.parse(text):null;
}
(async()=>{
 await mongoose.connect(uri);
 try{
 const password='local-test-password-123';
 const a={email:'a@example.test',username:'A',password};
 const b={email:'b@example.test',username:'B',password};
 const A=await call('POST','/user/signup',200,a); const B=await call('POST','/user/signup',200,b);
 await call('POST','/user/signup',409,a);
 await call('POST','/user/login',400,{email:{$ne:null},password});
 await call('POST','/user/login',401,{email:a.email,password:'wrong'});
 await call('GET','/mygames',401);
 await call('PUT','/mygames/123',204,null,A.token);
 await call('PUT','/mygames/123',204,null,A.token);
 assert.deepEqual((await call('GET','/mygames',200,null,A.token)).results,[123]);
 assert.deepEqual((await call('GET','/mygames',200,null,B.token)).results,[]);
 await call('DELETE','/mygames/123',204,null,A.token);
 assert.deepEqual((await call('GET','/mygames',200,null,A.token)).results,[]);
 const rotated=await call('POST','/user/login',200,a);
 await call('GET','/mygames',401,null,A.token);
 await call('POST','/user/logout',204,null,rotated.token);
 await call('GET','/mygames',401,null,rotated.token);
 const expired=await call('POST','/user/login',200,b);
 await User.updateOne({email:b.email},{$set:{tokenExpiresAt:new Date(0)}});
 await call('GET','/mygames',401,null,expired.token);
 await User.create({email:'legacy@example.test',username:'Legacy',salt:'old',hash:'obsolete-fixture'});
 await call('POST','/user/login',401,{email:'legacy@example.test',password});
 console.log('PASS: signup, duplicate, injection rejection, login, favorites isolation, rotation, logout, expiry, legacy rejection');
 }finally{await mongoose.disconnect();}
})().catch(e=>{console.error(e);process.exitCode=1;});
