const books=new Map([['1',2],['2',0]]);

exports.install=function(){
  ROUTE('GET /books/{id}/',show);
};

function show(ctrl){
  const id=ctrl.params.id;
  if(!books.has(id)){
    ctrl.response.status=404;
    return ctrl.json({error:'missing'});
  }
  ctrl.json({id,stock:books.get(id)});
}
