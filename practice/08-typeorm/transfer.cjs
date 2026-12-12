require('reflect-metadata');
const {DataSource,EntitySchema}=require('typeorm');
const assert=require('node:assert/strict');

const Shelf=new EntitySchema({
  name:'Shelf',tableName:'shelf',
  columns:{id:{primary:true,type:Number},stock:{type:Number}}
});
const ds=new DataSource({
  type:'sqljs',entities:[Shelf],synchronize:true,logging:false
});
async function move(quantity){
  if(!Number.isSafeInteger(quantity)||quantity<1)throw Error('bad quantity');
  return ds.transaction(async manager=>{
    const repo=manager.getRepository(Shelf);
    const changed=await repo.createQueryBuilder()
      .update(Shelf).set({stock:()=> 'stock - :n'})
      .where('id = :id AND stock >= :n',{id:1,n:quantity}).execute();
    if(changed.affected!==1)throw Error('not enough copies');
    const target=await repo.increment({id:2},'stock',quantity);
    if(target.affected!==1)throw Error('destination missing');
  });
}
async function run(){
  await ds.initialize();
  const shelf=ds.getRepository(Shelf);
  await shelf.insert({id:1,stock:2});
  await assert.rejects(move(1),/destination missing/);
  assert.equal((await shelf.findOneByOrFail({id:1})).stock,2);
  await shelf.insert({id:2,stock:0});
  await move(1);
  await assert.rejects(move(2),/not enough/);
  const rows=await shelf.find({order:{id:'ASC'}});
  assert.deepEqual(rows.map(row=>row.stock),[1,1]);
  console.log(rows);
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
  .finally(async()=>{if(ds.isInitialized)await ds.destroy()});
