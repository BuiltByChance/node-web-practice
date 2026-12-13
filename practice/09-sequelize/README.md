# 09　Sequelize 用 PostgreSQL 验证两张表一起回滚

[← 上一章](../08-typeorm/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-09)

**验收目标**　创建模型与关联，让一次借阅同时更新库存与写记录，再主动抛异常确认两者都能撤销。

**实测**　Sequelize 6、pg 8 和独立 PostgreSQL 18 实例。真实连接、建表、关联与事务断言

<details>
<summary>本章文件 · 3 份</summary>

- [.gitignore](.gitignore)
- [borrow.cjs](borrow.cjs)
- [package.json](package.json)

</details>

<a id="learn-b0707"></a>

**先读懂这一步**　[Sequelize](../../learn/sequelize.md)

<details>
<summary>先修回顾与原始资料 · Sequelize</summary>

**Sequelize（Node.js）**　以 Sequelize 6 为例，模型描述表的字段与行为，模型实例代表具体记录。构建实例与将其持久化是两个可分开的步骤。

[sequelize.org](https://sequelize.org/docs/v6/core-concepts/model-instances/)　·　[独立练习](#try-b0707)

</details>

需要 Node.js 24 和本机 PostgreSQL。请用独立练习实例，以管理员在 psql 中执行下面的初始化。若同名对象已存在，先确认是否是你自己的练习环境。不要复用业务库。本章使用本地专用数据库，角色无需超级用户权限。

```sql
CREATE ROLE books_lab_user LOGIN;
\password books_lab_user
CREATE DATABASE books_lab10 OWNER books_lab_user;
```

`\password` 是 psql 客户端命令，会提示输入两次独立练习口令。进入本章目录，创建只在本机保存的 .env 文本，填入三个键 PGUSER、PGPASSWORD、PGPORT。以下是格式说明，替换占位文字。不要提交实际文件或把它包含在截图中。

```text
PGUSER=books_lab_user
PGPASSWORD="替换成自己的本机练习口令"
PGPORT=5432
```

先用 `psql -h 127.0.0.1 -p 5432 -U books_lab_user -d books_lab10` 验证能连接。再执行 `npm install` 和 `npm test`。程序也能直接读取同名进程环境变量。预期末尾是 `{ stock: 0, loans: 1 }`。重复运行会新建独立样本，并保留既有记录。

**[borrow.cjs](borrow.cjs)**

```js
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
```

## 核对每一层

authenticate 先验证连接。sync 在这份独立练习库创建缺失的表，没有使用强制重建或结构覆盖。程序定义了固定表名并关闭自动时间戳，id 由模型默认主键产生。hasMany 与 belongsTo 的外键名称要一致，否则可能出现两套关系字段。查询单本书时 include 让关联记录随同返回。

托管事务把 transaction 传给回调，两条写语句都显式带上同一个对象。条件更新的首个返回值是影响行数。库存为 0 时不应再创建借阅。减法表达式来自固定代码，外部条件交给 Op 和模型参数处理。第一次故意在**两次写入完成之后**抛异常，reload 才能看到数据库回滚后的库存，Loan.count 应为 0。第二次正常返回会提交，第三次库存不足。最后通过 db.close() 关闭连接池，避免命令行一直等待。

## 直接用 SQL 交叉验证

```sql
SELECT b.id,b.stock,count(l.id) AS loans
FROM node_lab_book b LEFT JOIN node_lab_loan l ON l."bookId"=b.id
GROUP BY b.id,b.stock ORDER BY b.id DESC LIMIT 1;
```

在没有其他写入的练习库里，最新书目的 stock 为 0、loans 为 1。双引号保留 PostgreSQL 中字段 bookId 的大小写。若报权限不足，查看是否确实连接到练习库，以及角色有无在目标 schema 中建表的权限，不要直接授予整个实例的管理员权限。

## 改写题

用两条同时开始的借阅争最后一本，并检查最终数据。

<details>
<summary>独立验收</summary>

重新创建库存 1 的书。执行 `Promise.allSettled([lend(book.id),lend(book.id)])`，在正常的本机隔离环境中应看到一个 fulfilled、一个 not available。若另一个因连接或锁超时失败，要单独记录原因。再次读库，库存必须为 0，只有一条借阅。保留数据库条件更新，不能改成先查旧库存再用实例写绝对值。

</details>

[Sequelize 模型](https://sequelize.org/docs/v6/core-concepts/model-basics/) · [事务](https://sequelize.org/docs/v6/other-topics/transactions/) · [关系](https://sequelize.org/docs/v6/core-concepts/assocs/) · [PostgreSQL 建库](https://www.postgresql.org/docs/current/sql-createdatabase.html)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0707"></a>

### Sequelize（Node.js）

用 Sequelize 对最后一本书同时发起两次真实数据库事务，怎样确认业务只成功了一次？

<details>
<summary>核对做法与结果</summary>

用独立练习库，事务内每条查询带正确 transaction，以带库存条件的更新结果决定能否写借阅记录。收集两次结果，再用 SQL 独立查库存 0、记录 1，失败事务没有残留。

[回看讲解](#learn-b0707)

</details>

---

[← 上一章](../08-typeorm/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-09)
