# Prisma 从模型文件生成查书工具，再用事务留下正确的借阅记录

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/07-prisma/README.md)　·　[独立练习](../practice/07-prisma/README.md#try-b0705)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[表、行、键、查询和聚合](basics/sql.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[对象关系映射](https://github.com/BuiltByChance/java-spring-practice/blob/main/learn/orm.md)

你希望在 JavaScript 中直接写「新建一本书」「按编号找到它」「取出这本书的借阅记录」。Prisma ORM 根据一份数据模型生成可调用的客户端。这篇先弄清模型、生成的代码、真正的数据库文件三者是什么关系，再动手写两个短查询。

## 一条命令里实际有三步

进入 `practice/07-prisma` 的全新练习副本，用 Node.js 24 执行 `npm install` 和 `npm run setup`。本例锁定 Prisma ORM 6.19 系列，客户端生成方式和连接配置与其他主版本可能不同。请先沿用随项目提供的版本。

打开 package.json，setup 的内容用 `&&` 串联。这里是终端的写法，前一个命令正常结束再执行下一个。

1. `node ensure-file.cjs` 在本地练习目录确保数据库文件存在，避免有些 Windows 环境初次同步时对空路径报错。
2. `prisma generate` 根据 prisma/schema.prisma 生成与模型配套的客户端代码。写错了模型字段，后续能调用的属性也会不对。
3. `prisma db push --skip-generate` 把模型的结构同步到本练习的 SQLite 数据库。前一步已经生成客户端，这里跳过重复生成。只对独立练习库操作，不要拿已有业务数据练习结构同步。

`file:./reading.db` 是这份 schema 使用的 SQLite 地址，本例文件位于 prisma 目录。模型是说明，生成代码供程序调用，数据库文件才保存写进去的记录。只重新生成客户端不会给一个旧数据库实际添加新列。

## 读懂 Book 和 Loan 之间的关系

打开 schema.prisma。model Book 表示书，model Loan 表示一次借阅。id 的类型 Int 表示整数，@id 表示主键，@default(autoincrement()) 表示新行默认由数据库分配递增编号。title 是文字，stock 是库存数字。

`loans Loan[]` 的方括号表示一本书可以对应多笔 Loan。它让我们能从书查询相关记录。真正作为外键存在借阅表中的列是 `bookId Int`。`@relation(fields:[bookId], references:[id])` 说明 Loan 的 bookId 指向 Book 的 id。举例，书号是 8，可以有两条各自编号不同、但 bookId 都为 8 的借阅。

## 先写入一本书，再查出它的借阅列表

在 borrow.cjs 旁新建 `first.cjs`，运行 `node first.cjs`。

```js
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function run() {
  const book = await db.book.create({
    data: { title: '第一次查书', stock: 5 }
  });
  console.log('新编号', book.id);

  const saved = await db.book.findUniqueOrThrow({
    where: { id: book.id },
    include: { loans: true }
  });
  console.log(saved.stock, saved.loans.length);
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => db.$disconnect());
```

第一行按名字取出生成的客户端类，new 创建一个实例。Book 在客户端上用小写开头的 db.book 访问。`create({data: …})` 要求写一条新记录。await 让后面等数据库返回结果，再用 book.id 取它的实际编号。重复运行编号可以不同，所以不要写死 1。

`findUniqueOrThrow` 按唯一条件取一条，找不到就抛出错误。where 里第一个 id 是要查的字段，右侧 book.id 是已经得到的值。include 要求连带返回关联记录。这时没有借过，第二行应为 5 0。catch 处理执行失败，finally 不论成功失败都释放客户端资源。`$disconnect` 中的美元符号是方法名的一部分。

## 加上一次借阅，用同一份事务连接两步

把下方内容插入 first.cjs 中打印新编号之后、查询 saved 之前。运行时它只处理本次新建的书。

```js
await db.$transaction(async tx => {
  const update = await tx.book.updateMany({
    where: { id: book.id, stock: { gt: 0 } },
    data: { stock: { decrement: 1 } }
  });
  if (update.count !== 1) throw Error('没有可借库存');
  await tx.loan.create({ data: { bookId: book.id } });
});
```

`async tx => { … }` 是交给事务管理器的异步函数。tx 是只在这组操作中使用的客户端。gt 表示大于，decrement 表示在原值基础上减少，二者一起交给数据库。即使方法叫 updateMany，加了唯一编号后至多影响一行。update.count 是实际修改的行数。最后用同一个 tx 新增关联记录。回调正常完成才提交。重跑，得到 4 1。把这一整段再执行一次，结果应为 3 2。

## 看懂配套的失败测试

运行 `npm test`。borrow.cjs 从一本库存 1 的新书开始。第一次扣减后故意 throw，`assert.rejects` 检查 Promise 是否按预期失败，随后验证数据库仍为 1。第二次成功，最后一次库存不足。终端得到 stock 0、loans 1。注意本篇自己创建的样本不会干扰它，因为两个脚本都使用实际返回的主键。

<details>
<summary>独立练习　把故障移到 loan.create 之后、事务回调结束之前，会留下借阅吗？</summary>

在原脚本中用 `const loan = await tx.loan.create({data:{bookId:id}});` 保存结果，再执行 `if (fail) throw Error('test rollback');`，随后 `return loan;`，删去原先写入前的故障行。失败后加一条断言检查 `await db.loan.count({where:{bookId:item.id}})` 为 0。两项都在同一事务中，预期库存仍为 1，借阅仍为 0。

</details>

[Prisma 6 数据模型](https://www.prisma.io/docs/orm/v6/prisma-schema/data-model/models)　·　[关联查询](https://www.prisma.io/docs/orm/v6/prisma-client/queries/relation-queries)　·　[事务](https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions)

## 换个情况，自己判断

在练习的 Prisma 模型中新增可选字段，并只运行 prisma generate。客户端认识它，查询旧库却说缺列。为何？

- **A**　只生成了客户端，还没有将新增字段同步到数据库表
- **B**　要先插入一条带新字段的记录，表才会自动加列
- **C**　重新命名 JavaScript 变量就能给表加列

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 先核对连接的练习库，再在这份可丢弃的副本上按照教程同步结构。真实项目还要审查迁移。

**如果你选了 B**　关系表的列必须先存在。直接把未知列写入旧表会继续失败。

**如果你选了 C**　本地变量名不会在数据库中创建新的物理字段。

</details>

---

**继续动手**　[Prisma 从 schema 生成客户端，验证借阅与回滚](../practice/07-prisma/README.md)　·　[独立完成一道变式](../practice/07-prisma/README.md#try-b0705)

**原始资料**　[prisma.io](https://www.prisma.io/docs/orm/v6/prisma-client/queries/relation-queries)

[← Meteor.js](meteor.md)　·　[专题目录](README.md)　·　[TypeORM →](typeorm.md)
