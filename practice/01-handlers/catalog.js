const books=new Map([['1',2],['2',0]]);
export function result(id) {
  if(!books.has(id))return [404,{error:'missing'}];
  return [200,{id,stock:books.get(id)}];
}
