const router = require('express').Router();
const {rateLimit}=require('express-rate-limit');
const signupLimit=rateLimit({windowMs:900000,limit:10,standardHeaders:'draft-7',legacyHeaders:false});
const loginLimit=rateLimit({windowMs:900000,limit:20,standardHeaders:'draft-7',legacyHeaders:false});
const User = require('../models/User');
const {hashPassword,verifyPassword,session} = require('../middlewares/credentials');
const validEmail = x => typeof x==='string' && x.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const validPassword = x => typeof x==='string' && x.length>0 && x.length<=256;
const response = (res,user,token) => res.json({_id:user._id,username:user.username,token});
router.post('/user/signup',signupLimit,async(req,res)=>{
  const {email,username,password}=req.body||{};
  if(!validEmail(email)||typeof username!=='string'||!username.trim()||username.length>80||!validPassword(password)||password.length<12) return res.status(400).json({message:'Valid email, username and password of at least 12 characters required'});
  if(await User.exists({email:{$eq:email}})) return res.status(409).json({message:'Email already registered'});
  const {token,...stored}=session();
  let user;
  try { user=await User.create({email,username:username.trim(),...await hashPassword(password),...stored}); }
  catch(error) { if(error.code===11000) return res.status(409).json({message:'Email already registered'}); throw error; }
  response(res,user,token);
});
router.post('/user/login',loginLimit,async(req,res)=>{
  const {email,password}=req.body||{};
  if(!validEmail(email)||!validPassword(password)) return res.status(400).json({message:'Invalid credentials'});
  const user=await User.findOne({email:{$eq:email}});
  if(!await verifyPassword(password,user)) return res.status(401).json({message:'Invalid credentials'});
  const {token,...stored}=session();
  const update={...stored,...(user.passwordVersion===2?{}:await hashPassword(password))};
  await User.updateOne({_id:user._id},{$set:update,$unset:{token:1}});
  response(res,user,token);
});
router.post('/user/logout',loginLimit,require('../middlewares/isAuthenticated'),async(req,res)=>{
  const {digest}=require('../middlewares/credentials');
  await User.updateOne({_id:req.user._id,tokenHash:digest(req.get('authorization').slice(7))},{$unset:{tokenHash:1,tokenExpiresAt:1,token:1}});
  res.sendStatus(204);
});
module.exports=router;
