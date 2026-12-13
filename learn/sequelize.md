# Sequelize 为什么改了数据库还要 reload，怎样让扣书和登记一起撤销

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/09-sequelize/README.md)　·　[独立练习](../practice/09-sequelize/README.md#try-b0707)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[表、行、键、查询和聚合](basics/sql.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[对象关系映射](https://github.com/BuiltByChance/java-spring-practice/blob/main/learn/orm.md)　·　[TypeORM](typeorm.md)

一位读者拿走最后一本书。我们要修改库存，还要留下一条借阅记录。即使程序已经在内存里拿到一本书，也不应只信之前加载的库存。Sequelize 让你通过模型发起数据库操作，还可以把一行记录读成一个实例。要学会区分模型、实例、数据库此刻的值。

## 第一次连接自己的练习数据库

这里用 Sequelize 6、PostgreSQL 和 Node.js 24。先按 `practice/09-sequelize` 的实作，用独立本机练习实例建立专用角色和数据库 books_lab10。只在这个新库操作。`.env` 文件由你在本机填写 PGUSER、PGPASSWORD 和 PGPORT，不要把它提交到仓库。用该章 psql 命令能连到预期的练习库，再运行 `npm install` 和 `npm test`。最后应看到 stock 为 0、loans 为 1。

若程序报告需要设置角色，先看终端是否在 .env 同级目录，package.json 是怎样启动脚本的。直接执行 `node borrow.cjs` 不会因为有文件就自动读取其中的变量。本项目的命令使用 Node 的 --env-file-if-exists 来加载。连接被拒绝与认证失败也要分开看，前者先查服务与端口，后者核对用于这个练习库的身份。

## 先观察一个实例不会自动跟着外部更新变化

在 borrow.cjs 同级新建 `snapshot.cjs`。以下仍使用同一份隔离库，创建一张独立的快照练习表。运行 `node --env-file=.env snapshot.cjs`。

```js
const { Sequelize, DataTypes } = require('sequelize');
const { PGUSER, PGPASSWORD, PGPORT } = process.env;
const db = new Sequelize('books_lab10', PGUSER, PGPASSWORD, {
  host: '127.0.0.1', port: Number(PGPORT || 5432),
  dialect: 'postgres', logging: false
});

const Book = db.define('SnapshotBook', {
  stock: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'node_lab_snapshot', timestamps: false });

async function run() {
  await db.authenticate();
  await db.sync();
  const item = await Book.create({ stock: 5 });
  const [rows] = await Book.update({ stock: 3 }, { where: { id: item.id } });
  console.log(rows, item.stock);
  await item.reload();
  console.log(item.stock);
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => db.close());
```

new Sequelize 接收库名、角色、口令及选项。dialect 指定目标数据库类型，决定使用哪种 SQL 方言。`db.define` 定义模型。第一个参数是程序里的模型名称，第二个对象定义字段，第三个对象指定实际表名并关闭自动时间字段。没有另外声明主键时，Sequelize 在这种定义下默认增加 id。`allowNull: false` 要求必须有库存值，0 是合法数字。

authenticate 验证能否建立连接，sync 在该新练习库准备缺失的表。没有使用强制重建。`Book.create` 插入一行并返回实例 item。`Book.update` 是对模型执行按条件更新，首个对象说改成什么，第二个对象说改哪一行。`const [rows]` 只取返回数组第一项，即受影响的行数。

结果第一行 `1 5`，下一行 `3`。数据库已把这一行改成 3，手里的旧对象仍带着创建时的值 5。reload 用该实例的主键重新从库中取值。这个练习每次新建一行，不能用固定主键代替 item.id。结束后 close 释放连接池。

## 配套项目怎样表达一对多

打开原版 borrow.cjs。Book 定义 title 和 stock，Loan 定义 bookId。`Book.hasMany(Loan, { foreignKey: 'bookId' })` 表示一本书能对应多笔记录。反向的 `Loan.belongsTo(Book, …)` 说明每笔记录指向一本。两边使用同一个外键名。`Book.findByPk(book.id, { include: Loan })` 是按主键找一本书，连带取相关记录。本项目默认关联名是 Loans，所以用 current.Loans.length 统计。

## 为什么每一条写操作都要携带事务

找到 `db.transaction(async transaction => { … })`。回调顺利完成就提交，抛异常则撤销。请在两条写操作的配置里分别找 transaction，确认是同一个对象。`{ transaction }` 等价于 `{ transaction: transaction }`。漏掉它可能让一个操作跑到另一条不参加事务的连接上。

在更新条件里，`stock: { [Op.gt]: 0 }` 表示库存大于零。方括号在对象属性名的位置表示先求出 Op.gt 的值，再用它作为特殊操作符键。`Sequelize.literal('"stock" - 1')` 是开发者写死的 SQL 表达式，按数据库当前值减一。外部输入应通过模型条件传入，不能塞进 literal。成功影响一行后才执行 Loan.create。

配套测试分三次。第一次两条写入都执行完再故意抛错，reload 后仍剩 1，Loan.count 为 0。第二次正常完成，余量 0，记录 1 条。第三次条件不成立，没有再写记录。到 psql 按实作的 LEFT JOIN 查询，再独立核对一次。

<details>
<summary>并发练习　两次申请同时争最后一本，怎样验证没有借出两本？</summary>

在原版 run 的最后、关闭连接前加上以下内容。它为本轮另建一条书记录。

```js
const last = await Book.create({ title: '并发样本', stock: 1 });
const outcomes = await Promise.allSettled([lend(last.id), lend(last.id)]);
console.log(outcomes.map(x =>
  x.status === 'fulfilled' ? '成功' : x.reason.message
));
await last.reload();
console.log(last.stock, await Loan.count({ where: { bookId: last.id } }));
```

allSettled 等两次 Promise 都有结论，即使一次失败也能检查另一条。正常的本机实验期望一个成功、一个 not available，顺序可以不同，最后一行是 0 1。若失败消息是数据库断开或锁等待超时，需要单独记录，不能当作业务判断正确。

</details>

[模型定义](https://sequelize.org/docs/v6/core-concepts/model-basics/)　·　[实例与重新加载](https://sequelize.org/docs/v6/core-concepts/model-instances/)　·　[关联](https://sequelize.org/docs/v6/core-concepts/assocs/)　·　[事务回调](https://sequelize.org/docs/v6/other-topics/transactions/)

## 换个情况，自己判断

Sequelize 已经读到一份库存为 5 的实例。随后通过模型的更新操作把库中这一行改成 4 并提交。怎样让手里的旧实例反映新值？

- **A**　再执行一次相同的扣减让两边追平
- **B**　等待实例 reload() 完成
- **C**　只把旧实例赋给另一个变量就能刷新

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** reload 用对应标识重新查询，并用结果更新内存里的这份实例。要注意还没保存的本地改动会被覆盖。

**如果你选了 A**　又扣一次会改变真实业务数据。这里只需要重新读取已经提交的数。

**如果你选了 C**　新变量指向同一份内存对象，没有读取数据库。

</details>

---

**继续动手**　[Sequelize 用 PostgreSQL 验证两张表一起回滚](../practice/09-sequelize/README.md)　·　[独立完成一道变式](../practice/09-sequelize/README.md#try-b0707)

**原始资料**　[sequelize.org](https://sequelize.org/docs/v6/core-concepts/model-instances/)

[← TypeORM](typeorm.md)　·　[专题目录](README.md)
