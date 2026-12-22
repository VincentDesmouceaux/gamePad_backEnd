const User=require('../models/User');
const {digest}=require('./credentials');
module.exports=async(req,res,next)=>{
  const match=/^Bearer ([a-f0-9]{64})$/.exec(req.get('authorization')||'');
  if(!match) return res.status(401).json({message:'Unauthorized'});
  const user=await User.findOne({tokenHash:digest(match[1]),tokenExpiresAt:{$gt:new Date()}}).select('_id username');
  if(!user) return res.status(401).json({message:'Unauthorized'});
  req.user=user; next();
};
