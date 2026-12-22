const router = require('express').Router();
const User = require('../models/User');
const {hashPassword,verifyPassword,session} = require('../middlewares/credentials');
const validEmail = x => typeof x==='string' && x.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const validPassword = x => typeof x==='string' && x.length>0 && x.length<=256;
const response = (res,user,token) => res.json({_id:user._id,username:user.username,token});
router.post('/user/signup',async(req,res)=>{
  const {email,username,password}=req.body||{};
  if(!validEmail(email)||typeof username!=='string'||!username.trim()||username.length>80||!validPassword(password)||password.length<12) return res.status(400).json({message:'Valid email, username and password of at least 12 characters required'});
  if(await User.exists({email})) return res.status(409).json({message:'Email already registered'});
  const {token,...stored}=session();
  const user=await User.create({email,username:username.trim(),...await hashPassword(password),...stored});
  response(res,user,token);
});
router.post('/user/login',async(req,res)=>{
  const {email,password}=req.body||{};
  if(!validEmail(email)||!validPassword(password)) return res.status(400).json({message:'Invalid credentials'});
  const user=await User.findOne({email});
  if(!await verifyPassword(password,user)) return res.status(401).json({message:'Invalid credentials'});
  const {token,...stored}=session();
  const update={...stored,...(user.passwordVersion===2?{}:await hashPassword(password))};
  await User.updateOne({_id:user._id},{$set:update,$unset:{token:1}});
  response(res,user,token);
});
module.exports=router;
