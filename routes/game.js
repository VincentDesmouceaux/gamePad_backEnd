const axios=require('axios');
const router=require('express').Router();
const rawg=axios.create({baseURL:'https://api.rawg.io/api',timeout:15000,maxRedirects:0,allowAbsoluteUrls:false});
async function get(res,path,params){
  try { const response=await rawg.get(path,{params:{...params,key:process.env.API_KEY}}); res.json(response.data); }
  catch(e){res.status(e.response?.status===404?404:502).json({message:'Game service unavailable or game not found'});}
}
router.get('/games',async(req,res)=>{
  const {search='',ordering=''}=req.query;
  if(typeof search!=='string'||search.length>200||typeof ordering!=='string'||ordering.length>40) return res.status(400).json({message:'Invalid query'});
  await get(res,'/games',{search,ordering});
});
router.get('/gamedetails/:id',async(req,res)=>{
  if(!/^\d{1,15}$/.test(req.params.id)) return res.status(400).json({message:'Invalid game ID'});
  await get(res,`/games/${req.params.id}`,{});
});
module.exports=router;
