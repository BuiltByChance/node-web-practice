# Sails.js 从 config 路由追到对应文件，自己再添一个动作

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-sails/README.md)　·　[独立练习](../practice/03-sails/README.md#try-b0407)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[Node.js Web 框架](node-web.md)　·　[Express.js](express.md)

执行一条 `GET /books/2`，在 app.js 中搜索 /books 却什么都找不到。Sails 约定了不同文件各自的职责。入口负责启动应用，路由表决定选择什么动作，动作文件处理请求。我们会先走通这三处，再增加一个能否外借的入口。

## 从启动命令向下找

在 `practice/03-sails` 副本使用 Node.js 24，运行 `npm install` 和 `npm start`。访问 `http://127.0.0.1:8403/books/1`，能看到库存 2。把最后的 1 改为 2 得到 0，改为 9 得到 404。只访问 /books 也会得到 404，因为本章没有声明列表入口。

package.json 中 start 对应 `node app.js`。文件里 `const {Sails} = require('sails')` 从 CommonJS 导出对象中取出名叫 Sails 的成员。`new Sails()` 创建应用。`app.lift(配置对象, 回调)` 启动加载与监听。`err => { … }` 在启动完成或失败时被调用，先检测 err，有错误就交给上层处理。

这里 hooks 中将资源构建、数据库映射、实时连接等和查询无关的功能关闭。hook 可以理解为和应用一起加载的一块功能。blueprints 是按约定自动提供的路由与动作能力。当前没有注册模型，同时把 actions、rest、shortcuts 相关自动路由关闭，所以可直接按手写路由表理解本例。

## 先读懂路由，再打开对应文件

```js
module.exports.routes = {
  'GET /books/:id': { action: 'books/show' }
};
```

这是 config/routes.js。左边的 `'GET /books/:id'` 是包含空格和斜线的对象属性名，所以要加引号。`:id` 记住路径中这一段。右边的 action 给出动作标识。在当前项目里从 api/controllers 目录开始找，加上 books/show 和 .js，正好得到 `api/controllers/books/show.js`。

文件中 `module.exports = async function show(req, res) { … }` 把处理函数本身导出。函数收到 req、res。先用 req.params.id 读取书号，再检查 stock.has。如果不存在，提前 return 出错响应。async 表示该函数返回 Promise，即使这个内存查询目前没有使用 await，也仍能执行。

## 亲自新增 /books/2/available

先按 Ctrl+C 停止。希望查询库存和判断能否借阅两处使用同一份库存表。新建目录 api/lib，在里面保存 `stock.js`。

```js
module.exports = new Map([['1', 2], ['2', 0]]);
```

打开原有 api/controllers/books/show.js，只把声明 stock 的第一行替换成 `const stock = require('../../lib/stock');`。从 books 目录向上一层到 controllers，再向上一层到 api，然后进入 lib。另建同级 `api/controllers/books/available.js`。

```js
const stock = require('../../lib/stock');

module.exports = function available(req, res) {
  const id = req.params.id;
  if (!stock.has(id)) return res.status(404).json({ error: 'missing' });
  return res.json({ id, available: stock.get(id) > 0 });
};
```

最后完整替换 config/routes.js。第一项后面要加逗号，表示还有另一组映射。

```js
module.exports.routes = {
  'GET /books/:id': { action: 'books/show' },
  'GET /books/:id/available': { action: 'books/available' }
};
```

重新执行 npm start。访问 1、2、9 各自的 /available 地址，期望分别是 true、false 和 404。再查原来的 /books/1 看是否仍有 2 本。两个动作的 require 解析到同一个模块文件，在同一进程中通常复用加载过的同一对象。多启动一个进程就会有另一份内存，重启也会重建内容。

<details>
<summary>如果库存 0 也被返回 404，应该查路由名还是动作中的条件？</summary>

若 1 和 2 形状相同、1 可以进入，先在动作中打印 id、stock.has(id) 和 stock.get(id)。2 对应 true 与 0，说明这个键存在。若将 `!stock.has(id)` 写成 `!stock.get(id)`，零库存就会被误判。若动作根本没输出，再查启动目录、路由中 action 拼写和文件大小写。

</details>

[Sails 路由配置](https://sailsjs.com/documentation/concepts/routes)　·　[动作与控制器](https://sailsjs.com/documentation/concepts/actions-and-controllers)　·　[Blueprints](https://sailsjs.com/documentation/concepts/blueprints)

## 换个情况，自己判断

练习中已经关闭自动路由。在 api/controllers/books 创建 available.js 后，GET /books/2/available 依然 404。还缺什么？

- **A**　把参数名 id 改成固定值 2 就能自动发布入口
- **B**　把动作名写进页面的按钮文字里就可以了
- **C**　在路由表中将 GET 路径指向新动作

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 在 config/routes.js 显式将这个路径指向 books/available，再重启应用。新文件只提供了动作实现。

**如果你选了 A**　参数捕获发生在已有路由匹配时，单改动作内部变量无法创建路由。

**如果你选了 B**　按钮上的字不会在服务端登记路径，直接请求也仍然找不到。

</details>

---

**继续动手**　[Sails 用显式路由把请求送入独立 Action](../practice/03-sails/README.md)　·　[独立完成一道变式](../practice/03-sails/README.md#try-b0407)

**原始资料**　[sailsjs.com · 1](https://sailsjs.com/documentation/concepts/blueprints)　·　[sailsjs.com · 2](https://sailsjs.com/documentation/reference/blueprint-api/find-one)

[← NestJS](nestjs.md)　·　[专题目录](README.md)　·　[Total.js →](totaljs.md)
