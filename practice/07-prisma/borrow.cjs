const {PrismaClient}=require('@prisma/client');
const assert=require('node:assert/strict');
const db=new PrismaClient();

function borrow(id,fail=false){
  return db.$transaction(async tx=>{
    const changed=await tx.book.updateMany({
      where:{id,stock:{gt:0}},data:{stock:{decrement:1}}
    });
    if(changed.count===0)throw Error('not available');
    if(fail)throw Error('test rollback');
    return tx.loan.create({data:{bookId:id}});
  });
}

async function run(){
  const item=await db.book.create({data:{title:'Node',stock:1}});
  await assert.rejects(borrow(item.id,true),/test rollback/);
  assert.equal((await db.book.findUniqueOrThrow({where:{id:item.id}})).stock,1);
  await borrow(item.id);
  await assert.rejects(borrow(item.id),/not available/);
  const row=await db.book.findUniqueOrThrow({
    where:{id:item.id},include:{loans:true}
  });
  assert.equal(row.stock,0);
  assert.equal(row.loans.length,1);
  console.log({stock:row.stock,loans:row.loans.length});
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
  .finally(()=>db.$disconnect());
