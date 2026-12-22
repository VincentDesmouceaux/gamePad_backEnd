const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {hashPassword,verifyPassword,session,digest}=require('../middlewares/credentials');
test('scrypt and legacy compatibility',async()=>{
 const p='test-password-123'; const u=await hashPassword(p);
 assert.equal(await verifyPassword(p,u),true); assert.equal(await verifyPassword('wrong',u),false);
 assert.equal(await verifyPassword(p,{salt:'legacy',hash:createHash('sha256').update('legacy'+p).digest('base64')}),true);
 assert.equal(await verifyPassword(p,null),false);
});
test('session token digest and expiry',()=>{const s=session(); assert.equal(s.tokenHash,digest(s.token));assert.notEqual(s.token,s.tokenHash);assert.ok(s.tokenExpiresAt>Date.now());});
