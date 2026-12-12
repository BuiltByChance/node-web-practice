const {Sequelize,DataTypes,Op}=require('sequelize');
const assert=require('node:assert/strict');

const {PGUSER,PGPASSWORD,PGPORT}=process.env;
if(!PGUSER||!PGPASSWORD)throw Error('Configure the isolated local lab role first');
const db=new Sequelize('books_lab10',PGUSER,PGPASSWORD,{
  dialect:'postgres',host:'127.0.0.1',port:Number(PGPORT||5432),logging:false
});
const Book=db.define('Book',{
  title:{type:DataTypes.STRING,allowNull:false},
  stock:{type:DataTypes.INTEGER,allowNull:false}
},{timestamps:false,tableName:'node_lab_book'});
const Loan=db.define('Loan',{
  bookId:{type:DataTypes.INTEGER,allowNull:false}
},{timestamps:false,tableName:'node_lab_loan'});
Book.hasMany(Loan,{foreignKey:'bookId'});
Loan.belongsTo(Book,{foreignKey:'bookId'});

async function lend(bookId,fail=false){
  return db.transaction(async transaction=>{
    const [count]=await Book.update({stock:Sequelize.literal('"stock" - 1')},{
      where:{id:bookId,stock:{[Op.gt]:0}},transaction
    });
    if(count!==1)throw Error('not available');
    await Loan.create({bookId},{transaction});
    if(fail)throw Error('rollback both');
  });
}

async function run(){
  await db.authenticate();
  await db.sync();
  const book=await Book.create({title:'Database',stock:1});
  await assert.rejects(lend(book.id,true),/rollback both/);
  await book.reload();
  assert.equal(book.stock,1);
  assert.equal(await Loan.count({where:{bookId:book.id}}),0);
  await lend(book.id);
  await assert.rejects(lend(book.id),/not available/);
  const current=await Book.findByPk(book.id,{include:Loan});
  assert.equal(current.stock,0);
  assert.equal(current.Loans.length,1);
  console.log({stock:current.stock,loans:current.Loans.length});
}

run().catch(e=>{console.error(e.name,e.message);process.exitCode=1})
  .finally(()=>db.close());
