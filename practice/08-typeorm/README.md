# 08　TypeORM 用一个事务把书从 A 架移到 B 架

[← 上一章](../07-prisma/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-08)　·　[下一章 →](../09-sequelize/README.md)

**验收目标**　掌握实体定义、DataSource 生命周期、Repository 与事务专用管理器。

**实测**　TypeORM 0.3、SQL.js 内存数据库。验证目标不存在的回滚、成功移库和源库存不足

<a id="learn-b0706"></a>

<details>
<summary>先修回顾与原始资料 · TypeORM</summary>

**TypeORM（Node.js 与 TypeScript）**　以实体为中心提供仓库接口。`EntityManager` 可操作多类实体，`Repository` 则把常用查询与保存操作限定在某个具体实体上。

[typeorm.io · 1](https://typeorm.io/docs/working-with-entity-manager/working-with-repository/)　·　[typeorm.io · 2](https://typeorm.io/docs/advanced-topics/transactions/)

</details>

执行 `npm install` 和 `npm test`。预期输出两行对应的对象，id 1、2 都只剩 1 本。关闭进程后，内存数据库消失。这里用纯 JavaScript 与 EntitySchema，不需要打开 TypeScript 装饰器或安装独立数据库服务。

**[transfer.cjs](transfer.cjs)**

```js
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
```

## 顺着失败路径读数据访问层

1. EntitySchema 显式给出实体名、表名、类型与主键。必须在 DataSource 的 entities 数组中注册，否则仓库找不到对应元数据。initialize 建立连接，synchronize 仅用于这个空白内存库。真实项目改用迁移。
2. 通过 getRepository 取得面向 Shelf 的读写入口。insert 先建 A 架，B 架暂时不存在。调用 move(1) 时 UPDATE 语句把正数数量绑定到 :n，库存足够才会修改。更新表达式是固定 SQL，用户输入只走绑定参数。
3. 第二次改动尝试给 B 增加库存。找不到目标时 affected 为 0，于是抛错。事务回滚，外部再查 A 仍是 2。若只是返回一个错误字符串，回调仍可能被视为正常完成。
4. 建立 B 架后再次转移，两边都变成 1。此时再移 2 本因来源不足而失败。查询用显式顺序验证各架库存，不能依赖数据库自然顺序。

事务回调中只用参数 manager 派生的仓库。全局 DataSource 产生的仓库可能使用另一条连接。内存驱动的单连接行为有时会掩盖这类错误；换成真实多连接库仍需复验事务和并发。

## 独立题

把书架 ID 改成函数参数，支持逆向转移，并拒绝同一个书架转给自己。若有两个方向相反的请求同时执行，还需考虑什么？

<details>
<summary>验收</summary>

新增 from、to，先检查二者不等、quantity 是正整数。在查询条件里绑定 from，给 to 增加 stock。正向 1 本再反向 1 本，结果回到 2、0。目标不存在、来源不足和同架请求后两边数量不变。多连接数据库中相反锁序可能产生死锁，考虑按固定书架顺序取得必要锁，并针对可重试失败重试整个事务。SQL.js 演示本身不能证明跨连接锁行为。

</details>

[EntitySchema](https://typeorm.io/docs/entity/separating-entity-definition/) · [SQL.js 驱动](https://typeorm.io/docs/drivers/sqlite/) · [事务管理器](https://typeorm.io/docs/advanced-topics/transactions/)

---

[← 上一章](../07-prisma/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-08)　·　[下一章 →](../09-sequelize/README.md)
