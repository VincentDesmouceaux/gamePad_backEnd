const router=require('express').Router();
const User=require('../models/User');
const auth=require('../middlewares/isAuthenticated');
router.get('/mygames',auth,async(req,res)=>{
  const user=await User.findById(req.user._id).select('favorites');
  res.json({results:user.favorites});
});
router.put('/mygames/:id',auth,async(req,res)=>{
  const id=Number(req.params.id);
  if(!/^\d+$/.test(req.params.id)||!Number.isSafeInteger(id)||id<1) return res.status(400).json({message:'Invalid game ID'});
  const result=await User.updateOne({_id:req.user._id,$or:[{favorites:id},{'favorites.499':{$exists:false}}]},{$addToSet:{favorites:id}});
  if(!result.matchedCount) return res.status(409).json({message:'Favorites limit reached'});
  res.sendStatus(204);
});
router.delete('/mygames/:id',auth,async(req,res)=>{
  const id=Number(req.params.id);
  if(!/^\d+$/.test(req.params.id)||!Number.isSafeInteger(id)||id<1) return res.status(400).json({message:'Invalid game ID'});
  await User.updateOne({_id:req.user._id},{$pull:{favorites:id}}); res.sendStatus(204);
});
module.exports=router;
