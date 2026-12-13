# Meteor 为什么另一个窗口没点按钮，库存文字却自动变了

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-meteor/README.md)　·　[独立练习](../practice/06-meteor/README.md#try-b0404)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[Socket.IO](socketio.md)

用 Meteor 做同一个借阅页面时，浏览器不必逐条手写「收到库存事件就改文字」。我们可以先说明客户端关心哪部分数据，再写一个读取这部分数据、更新界面的函数。数据发生变化时，相关函数会重新执行。下面把这件事分成四份文件读。

## 先跑到两个窗口能看到同一本书

使用已有的 Meteor 3 开发环境。配套实作沿用 3.6.3 的最小脚手架。在个人空目录执行下面命令，首次需要下载运行环境与依赖。

```sh
meteor --version
meteor create --release 3.6.3 --minimal shelf
cd shelf
meteor add mongo tracker
meteor list
```

把 `practice/06-meteor` 中的 client、server、imports 下的示例文件按对应目录复制到这个新 shelf，保留脚手架的 .meteor 和 package.json。使用实作指定的最小模板和包清单。若用到其他模板，确认没有额外开启自动发布 autopublish 或允许客户端直接写数据库的 insecure，以免干扰下面的验证。运行 `meteor run --port 127.0.0.1:8406`。创建两个窗口都打开 `http://127.0.0.1:8406/`。

在全新的练习库中，两边一开始都是 2。A 借一本后，B 不用刷新就会看到 1。B 再借，A 看到 0。A 继续点，出现库存不足。接下来对照项目文件找到每一步。

## 第一份，imports/books.js 定义数据集合

```js
import { Mongo } from 'meteor/mongo';
export const Books = new Mongo.Collection('books');
```

集合可以存放一组结构类似的文档。本例的一条文档像 `{ _id: '1', stock: 2 }`，_id 用于识别哪一本书。相同文件在两端运行。服务器侧连接 MongoDB 数据库，浏览器侧读本地的 Minimongo，也就是同步过来的那一部分数据。两个窗口各有自己的副本，不是三处共用同一个 JavaScript 对象。

## 第二份，server/main.js 决定初始化、公开哪些数据和允许什么修改

```js
Meteor.startup(async () => {
  await Books.upsertAsync({ _id: '1' }, { $setOnInsert: { stock: 2 } });
});

Meteor.publish('book.current', function () {
  return Books.find({ _id: '1' }, { fields: { stock: 1 } });
});
```

这两段沿用文件顶部的 Meteor 和 Books 导入。startup 在应用启动时运行回调。upsert 表示如果找不到匹配项就插入，已存在则按更新说明处理。`$setOnInsert` 只在新增时设置初始库存，所以停止开发服务器再运行，不会让已借完的书重新变成 2。

publish 给一组可订阅数据取名 book.current。find 的第一个对象限制哪本书，第二个对象限制哪些字段。`stock: 1` 在 fields 中表示包含 stock 这个字段，**不是**把库存改成 1。返回的是能够跟踪查询结果的游标。客户端订阅后，服务器会把这部分结果以及后续相关变化传过去。

另一个重要入口是 `Meteor.methods` 中的 book.borrow。它的核心修改如下。

```js
const changed = await Books.updateAsync(
  { _id: '1', stock: { $gt: 0 } },
  { $inc: { stock: -1 } }
);
if (changed === 0) throw new Meteor.Error('empty', 'No copies');
```

第一个对象同时要求书号匹配、stock 大于 0。第二个对象中的 `$inc` 指给数值增加指定的量，增加 -1 就是减一。这里的美元符号属于数据库操作符名称。changed 指受影响记录数。最后一本被借走时 changed 仍为 1，随后库存已是 0，再借才得到 0 行。若允许更多书号，还要区分书目不存在与库存不足。

## 第三份，client/main.js 订阅与重复读取

```js
const sub = Meteor.subscribe('book.current');
Tracker.autorun(() => {
  const book = Books.findOne('1');
  const ready = sub.ready() && book;
  document.querySelector('#stock').textContent =
    ready ? '可借 ' + book.stock + ' 本' : '正在订阅';
  button.disabled = !ready;
});
```

sub 是这次订阅的句柄，可问它是否已就绪。autorun 先执行一次回调，并跟踪这一轮读取的响应式数据。相关值变化后安排重新执行。这里读的是浏览器已经同步的集合。`sub.ready() && book` 左边为假就得到假，为真则交回右边的对象或空值。判断的是有没有这条记录，所以 stock 为 0 仍显示「可借 0 本」。若写成直接判断 book.stock，就很容易把零库存误判为还在加载。

文件下方的点击函数调用 `await Meteor.callAsync('book.borrow')`，向服务器请求一次业务动作。成功时只更新提示文字。库存显示由上面的查询结果驱动，不再手动执行一次减一。两个窗口收到相应数据变化，都会重新显示。

## 第四份，client/main.html 放好要改的位置

找到 id 为 stock 的元素、按钮和 output。ID 与 querySelector 中的 #stock 必须对应。若一个窗口能看到「已借出」而另一个没变，先核对发布名与订阅名、数据是否在发布条件内、是否读到了正确的客户端集合，再查文字是否写入了正确元素。

<details>
<summary>动手验证　把 $setOnInsert 中的 2 改成 5，为什么旧的 1 号书仍然是 0？</summary>

该字段只在插入时生效。要不破坏现有数据地验证，可以在独立的新项目中用一个新书号初始化库存 5，并同步更改服务端的发布和扣减条件、客户端 findOne 所读的书号。不要只改显示层。若改造为能切换书号的组件，查看旧订阅的 stop 方法并停止不再需要的计算，避免旧页面继续监听。

</details>

[Meteor 安装](https://docs.meteor.com/about/install.html)　·　[集合与异步更新](https://docs.meteor.com/api/collections)　·　[发布、订阅与方法](https://docs.meteor.com/api/meteor)　·　[Tracker](https://docs.meteor.com/api/tracker)

## 换个情况，自己判断

Meteor 中 B 已订阅图书数据，却只在启动时取一次库存并写入页面。要随数据变化更新文字，应该怎样改？

- **A**　在 A 的请求完成时只修改 A 页面的文字
- **B**　给初次读取的数字改一个带 reactive 的变量名
- **C**　在 Tracker.autorun 中读库存并更新页面

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 在 Tracker.autorun 里读取相关数据就能建立依赖。当数据变化使计算失效时，它可以再执行。

**如果你选了 A**　两个窗口各有自己的页面。B 要从自己收到的数据变化出发更新显示。

**如果你选了 B**　变量名不会记录依赖。把一次读出的数换名后仍只是那时的值。

</details>

---

**继续动手**　[Meteor 由服务器发布数据，让两个客户端自动同步](../practice/06-meteor/README.md)　·　[独立完成一道变式](../practice/06-meteor/README.md#try-b0404)

**原始资料**　[docs.meteor.com](https://docs.meteor.com/tutorials/data-loading/data-loading)

[← Socket.IO](socketio.md)　·　[专题目录](README.md)　·　[Prisma ORM →](prisma.md)
