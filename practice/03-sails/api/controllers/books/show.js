const stock=new Map([['1',2],['2',0]]);
module.exports=async function show(req,res){
  const id=req.params.id;
  if(!stock.has(id))return res.status(404).json({error:'missing'});
  return res.json({id,stock:stock.get(id)});
};
