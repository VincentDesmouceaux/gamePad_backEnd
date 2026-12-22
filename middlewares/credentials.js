const { randomBytes, scrypt, timingSafeEqual, createHash } = require('node:crypto');
const { promisify } = require('node:util');
const derive = promisify(scrypt);
const digest = value => createHash('sha256').update(value).digest('hex');
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password, salt, 64, {N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex');
  return {salt, hash, passwordVersion: 2};
}
async function verifyPassword(password, user) {
  if (!user || typeof user.salt !== 'string' || typeof user.hash !== 'string') {
    await derive(password,'00000000000000000000000000000000',64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
    return false;
  }
  const actual = user.passwordVersion === 2
    ? (await derive(password,user.salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex')
    : createHash('sha256').update(user.salt + password).digest('base64');
  const a=Buffer.from(actual), b=Buffer.from(user.hash);
  return a.length===b.length && timingSafeEqual(a,b);
}
function session() {
  const token=randomBytes(32).toString('hex');
  return {token, tokenHash:digest(token), tokenExpiresAt:new Date(Date.now()+7*86400000)};
}
module.exports={hashPassword,verifyPassword,session,digest};
