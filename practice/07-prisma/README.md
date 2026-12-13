# 07　Prisma 从 schema 生成客户端，验证借阅与回滚

[← 上一章](../06-meteor/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)　·　[下一章 →](../08-typeorm/README.md)

**验收目标**　从模型建立两张关联表，用一次交互式事务保证库存变更与借阅记录成对出现。

**实测**　Prisma ORM 6.19，生成客户端、同步本地 SQLite、验证失败回滚与关联查询

<details>
<summary>本章文件 · 5 份</summary>

- [.gitignore](.gitignore)
- [borrow.cjs](borrow.cjs)
- [ensure-file.cjs](ensure-file.cjs)
- [package.json](package.json)
- [prisma/schema.prisma](prisma/schema.prisma)

</details>

<a id="learn-b0705"></a>

**先读懂这一步**　[Prisma ORM](../../learn/prisma.md)

<details>
<summary>先修回顾与原始资料 · Prisma ORM</summary>

**Prisma ORM（Node.js 与 TypeScript）**　以 Prisma ORM 6 为例，生成的 Prisma Client 可按模型声明查询所需字段与关联，并根据查询形状推断 TypeScript 返回类型。

[prisma.io](https://www.prisma.io/docs/orm/v6/prisma-client/queries/relation-queries)　·　[独立练习](#try-b0705)

</details>

本例固定 Prisma 6 的生成器、连接配置和客户端导入方式。准备 Node.js 24，在本章的干净副本里安装依赖并运行测试。

```sh
npm install
npm run setup
npm test
```

setup 首先运行 [ensure-file.cjs](ensure-file.cjs)，用追加模式确保本地空文件可创建且不清空已有内容。部分 Windows 环境首次直接同步到不存在的文件会给出空白的 Schema engine error。之后依次执行 `prisma generate` 与 `prisma db push --skip-generate`。前者根据数据模型产生可调用的客户端，后者把模型同步到练习库。首次可能要下载对应平台的引擎。只对这里独立的 SQLite 文件使用 db push，团队正式的结构变更应建立可审查的迁移历史。不要对已有数据使用重置或自动接受数据丢失选项。

**[prisma/schema.prisma](prisma/schema.prisma)**

```prisma
generator client {
  provider = "prisma-client-js"
}
datasource db {
  provider = "sqlite"
  url = "file:./reading.db"
}
model Book {
  id    Int    @id @default(autoincrement())
  title String
  stock Int
  loans Loan[]
}
model Loan {
  id     Int  @id @default(autoincrement())
  bookId Int
  book   Book @relation(fields:[bookId], references:[id])
}
```

数据库文件相对于 schema 所在目录创建。Book.loans 和 Loan.book 是关系字段，Loan.bookId 才是在表内存储的外键值。改变 schema 后，需要同时考虑数据库实际结构和代码客户端是否更新。若 JS 访问不到刚添加的字段，先查客户端生成。若数据库缺列，再核对实际连接文件和结构同步。

**[borrow.cjs](borrow.cjs)**

```js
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
```

## 故障到正常的三轮操作

1. 新建一本库存为 1 的书。以主键和 stock 大于零作为更新条件，用 decrement 把减法交给数据库。更新后主动抛错，整个事务回滚。外部新查询应仍为 1。
2. 同一逻辑正常执行，事务内用 tx.loan 创建关联记录。事务回调中的操作都使用 tx，避免部分写入溜到独立连接。
3. 再借时更新到 0 行，应用报告不可借。最后 include 展开 loans，输出应为 `{ stock: 0, loans: 1 }`。重复运行会建立新的练习书，使用返回的实际 id，不依赖固定自增值。

更新到 0 行也可能意味着书已不存在。如果 API 必须区别这两种情况，需要单独判断。关系数据量很大时，页面只要数量就不必加载所有明细。

## 自己改

只取 id、stock 和借阅条数，禁止返回所有借阅明细。比较改动前后的结果结构。

<details>
<summary>验证</summary>

在最后一次查询用 `select:{id:true,stock:true,_count:{select:{loans:true}}}` 替换 include，再读取 `row._count.loans`。断言仍为 1，且对象没有 loans 数组。给新书手动改成库存 2，增加一次成功借阅后再失败，结果应为 stock 0 且计数 2。

</details>

[Prisma 6 CLI](https://www.prisma.io/docs/orm/v6/reference/prisma-cli-reference) · [数据模型关系](https://www.prisma.io/docs/orm/v6/prisma-schema/data-model/relations) · [事务](https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0705"></a>

### Prisma ORM（Node.js 与 TypeScript）

在 Prisma 事务里让扣库存成功后、写记录完成前抛错，恢复后再正常借阅。

<details>
<summary>核对做法与结果</summary>

所有写操作都使用同一回调内的事务客户端。失败后用新查询检查库存仍为 1、记录 0。成功后变 0 和 1，再借不能多出一条记录。模型变更后记得重新生成客户端。

[回看讲解](#learn-b0705)

</details>

---

[← 上一章](../06-meteor/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)　·　[下一章 →](../08-typeorm/README.md)
