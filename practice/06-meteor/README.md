# 06　Meteor 由服务器发布数据，让两个客户端自动同步

[← 上一章](../05-socket/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-prisma/README.md)

**验收目标**　分开编写共享集合、服务端发布和业务方法，观察一次扣减如何反映到另一个窗口。

**实测**　Meteor 3.6.3，最小脚手架、MongoDB 与两个浏览器页面，检查订阅和方法调用

<details>
<summary>本章文件 · 4 份</summary>

- [client/main.html](client/main.html)
- [client/main.js](client/main.js)
- [imports/books.js](imports/books.js)
- [server/main.js](server/main.js)

</details>

<a id="learn-b0404"></a>

**先读懂这一步**　[Meteor.js](../../learn/meteor.md)

<details>
<summary>先修回顾与原始资料 · Meteor.js</summary>

**Meteor.js**　全栈 JavaScript 框架。服务端可发布满足条件的一组文档，客户端订阅后通过本地集合读取数据，响应式视图可随数据变化而更新。

[docs.meteor.com](https://docs.meteor.com/tutorials/data-loading/data-loading)　·　[独立练习](#try-b0404)

</details>

本章使用 [Meteor 官方安装方式](https://docs.meteor.com/about/install.html)。准备可用的 Meteor 3 环境，先用 `meteor --version` 检查。进入本章，在自己的空目录创建名为 shelf 的新实验项目。

```sh
meteor create --release 3.6.3 --minimal shelf
cd shelf
meteor add mongo tracker
meteor list
```

把本章 client、server、imports 三个目录中的文件**按相对路径**复制到新项目，覆盖同名的脚手架示例，保留新项目的 .meteor、package.json 和其他依赖。最小模板应包含 static-html、ddp 和 ecmascript。static-html 会自动收集 client/main.html，客户端脚本不用再 import 该 HTML 文件。本例使用显式发布与方法。若其他模板带有 autopublish 或 insecure，先在自己的实验项目移除它们，避免自动发布或客户端直接写入影响实验。执行 `meteor run --port 127.0.0.1:8406`。首次会建立本地开发数据库并编译。

## 分开三类代码

**[imports/books.js](imports/books.js)**

```js
import {Mongo} from 'meteor/mongo';
export const Books = new Mongo.Collection('books');
```
**[server/main.js](server/main.js)**

```js
import {Meteor} from 'meteor/meteor';
import {Books} from '../imports/books';

Meteor.startup(async()=>{
  await Books.upsertAsync({_id:'1'},{$setOnInsert:{stock:2}});
});

Meteor.publish('book.current',function(){
  return Books.find({_id:'1'},{fields:{stock:1}});
});

Meteor.methods({
  async 'book.borrow'(){
    const changed=await Books.updateAsync(
      {_id:'1',stock:{$gt:0}},{$inc:{stock:-1}}
    );
    if(changed===0)throw new Meteor.Error('empty','No copies');
    return changed;
  }
});
```

集合名在两端相同。服务端写入真实 MongoDB，浏览器侧读取已同步的 Minimongo 子集。启动阶段只在首次插入时设 2 本，重启不会重置已借出的数量。publish 指定文档和可公开字段，实际项目还应验证当前用户是否有权限读取。服务端方法只允许扣固定的一本，条件 stock 大于零和递减一起交给数据库。受影响行数为零时抛出明确的业务错误。

**[client/main.html](client/main.html)**

```html
<head><title>书架</title></head>
<body><main>
<h1>第一本书</h1><p id="stock">正在订阅</p>
<button disabled>借一本</button><output></output>
</main></body>
```
**[client/main.js](client/main.js)**

```js
import {Meteor} from 'meteor/meteor';
import {Tracker} from 'meteor/tracker';
import {Books} from '../imports/books';

Meteor.startup(()=>{
  const button=document.querySelector('button');
  const note=document.querySelector('output');
  const sub=Meteor.subscribe('book.current');
  Tracker.autorun(()=>{
    const book=Books.findOne('1');
    const ready=sub.ready() && book;
    document.querySelector('#stock').textContent=ready?'可借 '+book.stock+' 本':'正在订阅';
    button.disabled=!ready;
  });
  button.onclick=async()=>{
    try{
      await Meteor.callAsync('book.borrow');
      note.textContent='已借出';
    }catch(error){
      note.textContent=error.error==='empty'?'库存不足':'请核对库存';
    }
  };
});
```

subscribe 表示对该发布的兴趣，ready 前页面显示等待。Tracker.autorun 读取响应式数据，依赖改变时重新运行，更新页面。客户端方法调用只处理本次操作提示，库存文字始终来自集合。不要收到成功答复就在浏览器再扣一次。示例订阅与页面同寿命。在可卸载组件中还要停止订阅与 autorun。

## 按时间线验证

先用全新项目，在 `http://127.0.0.1:8406/` 开两个窗口。均看到 2 本。A 借一本，B 无需刷新应显示 1。B 借一本，A 自动变 0。A 再点收到「库存不足」。关掉页面再打开仍为 0。若一开始就为 0，检查是否已经使用过同一练习库。可给新的实验书号独立初始化，不需要清空已有数据。

## 独立练习

让两个窗口选择不同书号，在可切换组件里释放旧订阅。服务端不能允许客户端任意指定 MongoDB 查询。

<details>
<summary>思路</summary>

方法与订阅只接受一个书号字符串，服务端按允许的 ID 集合和当前用户权限校验，再拼出自己的固定选择器。切换时调用旧句柄的 stop，订阅新的书号，并只渲染对应文档。测试 A 操作第 1 本不会改变 B 所见的第 2 本，B 切回 1 时能取得最新库存。网络自动重试可能重复执行非幂等方法，真实借阅还需请求去重与身份验证。

</details>

[集合与异步方法](https://docs.meteor.com/api/collections.html) · [发布、订阅和方法](https://docs.meteor.com/api/meteor.html) · [Tracker](https://docs.meteor.com/api/tracker.html)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0404"></a>

### Meteor.js

在 Meteor 里开两个窗口轮流借书，核对发布字段和服务器写入条件。

<details>
<summary>核对做法与结果</summary>

启动时只在首次插入设置库存。两个页面订阅 book.current，从 2 变 1 再到 0。第三次方法调用应返回 empty。确认业务修改发生在服务器，发布只返回必要字段。

[回看讲解](#learn-b0404)

</details>

---

[← 上一章](../05-socket/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-prisma/README.md)
