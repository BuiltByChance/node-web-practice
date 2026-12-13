# TypeORM 把一本书从 A 架挪到 B 架，B 不存在时怎样撤销

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/08-typeorm/README.md)　·　[独立练习](../practice/08-typeorm/README.md#try-b0706)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[表、行、键、查询和聚合](basics/sql.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[对象关系映射](https://github.com/BuiltByChance/java-spring-practice/blob/main/learn/orm.md)　·　[Prisma ORM](prisma.md)

A 架有 2 本，要搬 1 本到 B。如果先减了 A，才发现 B 根本没有登记，怎样避免平白少掉一本？先掌握 TypeORM 的三个入口。EntitySchema 说明一张表和字段怎么对应，DataSource 维护数据库连接配置，Repository 提供针对一种实体的读写操作。

## 在内存中建两排书架

进入 `practice/08-typeorm` 的副本。Node.js 24 运行 `npm install`。新建 `read.cjs`，执行 `node read.cjs`。

```js
require('reflect-metadata');
const { DataSource, EntitySchema } = require('typeorm');

const Shelf = new EntitySchema({
  name: 'Shelf',
  tableName: 'shelf',
  columns: {
    id: { primary: true, type: Number },
    stock: { type: Number }
  }
});

const ds = new DataSource({
  type: 'sqljs',
  entities: [Shelf],
  synchronize: true
});

async function run() {
  await ds.initialize();
  const repo = ds.getRepository(Shelf);
  await repo.insert([{ id: 1, stock: 2 }, { id: 2, stock: 0 }]);
  const a = await repo.findOneByOrFail({ id: 1 });
  console.log(a.stock);
  await repo.increment({ id: 2 }, 'stock', 1);
  console.log(await repo.find({ order: { id: 'ASC' } }));
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  if (ds.isInitialized) await ds.destroy();
});
```

`require('reflect-metadata')` 只加载模块以准备运行环境。第二行取出两个将要创建对象的类型。Schema 一词在这里指结构说明。Shelf 代表一种实体，shelf 是实际表名。columns 中 id、stock 分别描述两列。primary 表明第一列可以唯一定位记录。type 后面写的是 Number 本身，供库识别类型，不是在这里把任何值转换成数字。

ds 选择 sqljs 驱动，在本例中运行内存数据库。entities 让它知道要管理的结构，synchronize 让它在初始化时按说明准备表。这个设置仅用于本项目的临时空库，正式库应规划可审查的结构迁移。每次进程退出，本例数据都会消失。

## 仓库一次具体会做什么

初始化成功后，ds.getRepository(Shelf) 给出专门操作书架的对象。insert 接收一个数组，新增两个书架。findOneByOrFail 用条件对象查一行，找不到则报错。increment 的三个参数分别是筛选条件、要增加的列、要增加的量。最后的 find 按编号升序读回，ASC 表示由小到大。输出先是 2，接着库存为 2 和 1 的两条记录。

停一下。最初共有 2 本，现在却共有 3 本。程序成功执行，但它做的是为 B 补货，还没有实现从 A 搬过去。真正的转移必须同时减少 A。

## 写一个成对修改的操作

将刚才的 `await repo.increment(…);` 整行替换为以下代码。

```js
await ds.transaction(async manager => {
  const shelves = manager.getRepository(Shelf);
  const from = await shelves.decrement({ id: 1, stock: 2 }, 'stock', 1);
  if (from.affected !== 1) throw Error('来源不符');
  const to = await shelves.increment({ id: 2 }, 'stock', 1);
  if (to.affected !== 1) throw Error('目标不存在');
});
```

这次先得到专属于事务的管理器 manager，再从它取得仓库。事务里的操作都使用 shelves。外面的 repo 仍可以在事务完成后读结果。来源要求 id 等于 1 且库存正好等于 2，符合当前练习初始值。affected 表示修改的行数。两次都影响一行才正常结束。重跑，A 与 B 各为 1，总数回到 2。

临时把目标改成 99，会报目标不存在。抛出错误让事务回滚。要观察数据库确实恢复，可以运行项目现有 `npm test`，它在 B 尚不存在时尝试搬运，并在事务外重新读 A，确认仍为 2。仅看到错误文案不能证明数据没有变。

## 配套程序为什么多了 QueryBuilder

刚才把库存条件写死等于 2，若 A 有 5 本也会拒绝。打开 transfer.cjs，找到以下操作。

```js
const changed = await repo.createQueryBuilder()
  .update(Shelf).set({ stock: () => 'stock - :n' })
  .where('id = :id AND stock >= :n', { id: 1, n: quantity })
  .execute();
```

这个 repo 来自事务 manager。QueryBuilder 是一步步构造数据库语句的工具。update 选目标，set 指定改法，where 限定书架且要求数量足够，execute 才交给数据库执行。固定表达式 `stock - :n` 在数据库内按当前列值计算，`:n` 和 `:id` 是等待绑定的参数位置。后面的对象提供实际值。不要把读者输入直接拼成这段表达式。

<details>
<summary>练习　允许从 2 号架再搬回 1 号，怎样避免对同一排书架做无意义的两次写入？</summary>

把函数改成 `move(fromId, toId, quantity)`。进入事务前检查两个编号是有效且不同的整数，数量为安全正整数。where 中改成 id:fromId，目标条件改成 id:toId。初始 [2,0]，依次 1→2 搬 1 和 2→1 搬 1，应该回到 [2,0]。1→1 应立即拒绝，随后再次查询两行不变。

</details>

[实体结构定义](https://typeorm.io/docs/entity/separating-entity-definition/)　·　[Repository](https://typeorm.io/docs/working-with-entity-manager/working-with-repository/)　·　[事务中的管理器](https://typeorm.io/docs/advanced-topics/transactions/)

## 换个情况，自己判断

用 TypeORM 事务把书从 A 移到 B。A 用事务提供的管理器扣减，B 却改用外层全局管理器。有什么风险？

- **A**　B 的操作可能脱离当前事务，无法可靠地与 A 同时撤销
- **B**　只要两行 JavaScript 写在同一对花括号里，数据库就会自动绑定
- **C**　使用两个管理器能保证出错时自动多回滚一次

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 同一操作需要用事务回调给的管理器取得仓库并执行读写，确保处于同一事务范围。

**如果你选了 B**　代码的词法范围与数据库的事务连接是两件事。要看实际调用用的管理器。

**如果你选了 C**　回滚只撤销属于相应事务的变更。再找一个管理器并不会加倍保护。

</details>

---

**继续动手**　[TypeORM 用一个事务把书从 A 架移到 B 架](../practice/08-typeorm/README.md)　·　[独立完成一道变式](../practice/08-typeorm/README.md#try-b0706)

**原始资料**　[typeorm.io · 1](https://typeorm.io/docs/working-with-entity-manager/working-with-repository/)　·　[typeorm.io · 2](https://typeorm.io/docs/advanced-topics/transactions/)

[← Prisma ORM](prisma.md)　·　[专题目录](README.md)　·　[Sequelize →](sequelize.md)
