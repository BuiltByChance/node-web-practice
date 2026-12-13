# Total.js 5 中的 install 和 show 分别什么时候运行

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-total/README.md)　·　[独立练习](../practice/04-total/README.md#try-b0408)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[Node.js Web 框架](node-web.md)

当一个网址能打开时，启动程序已经做了不少工作。尤其在 Total.js 这样的框架里，入口 app.js 看起来只有两行，路由却是另一个文件登记的。用两处日志标出启动和请求两个不同的时刻，再亲手加一份统计。

## 第一次启动前先标记两行

使用 `practice/04-total` 的副本，执行 `npm install`。本项目锁定的依赖包叫 total5。不要混用旧版本 total.js 或 total4 的入口示例。打开 controllers/books.js，将内容临时改成这一版。

```js
const books = new Map([['1', 2], ['2', 0]]);

exports.install = function () {
  console.log('安装图书路由');
  ROUTE('GET /books/{id}/', show);
};

function show(ctrl) {
  const id = ctrl.params.id;
  console.log('收到书号', id);
  if (!books.has(id)) {
    ctrl.response.status = 404;
    return ctrl.json({ error: 'missing' });
  }
  ctrl.json({ id, stock: books.get(id) });
}
```

从有 package.json 的项目根目录运行 `npm start`，用另一个终端依次访问以下地址。PowerShell 需要时使用 curl.exe。保留示例末尾的斜线，避免额外的路径处理干扰本次观察。

```sh
curl -i http://127.0.0.1:8404/books/1/
curl -i http://127.0.0.1:8404/books/2/
curl -i http://127.0.0.1:8404/books/9/
```

第一次没有发送任何请求前，启动日志就有「安装图书路由」。三个请求到达后再分别出现书号。前两次是 200，库存 2 和 0。最后一次是 404，正文带 missing。

## 为什么文件里没有 import ROUTE

app.js 先执行 `const F = require('total5')`，加载对应版本的框架。`F.http({ip:…, port:…})` 启动本机 HTTP 应用。框架按自己的目录约定加载控制器，提供本例用的 ROUTE，并执行对外导出的 install。`exports.install = function () { … }` 是把函数保存到模块的 install 属性。直接运行 node controllers/books.js 没有整个初始化流程，不能据此启动这套服务。

`ROUTE('GET /books/{id}/', show)` 的第一个参数是描述请求方法和路径的规则。花括号里的 id 对应后面 ctrl.params.id。第二个参数只写函数名 show，把函数留给以后调用。写 `show()` 则是立刻执行，而且这时还没有应当由框架传入的 ctrl。

ctrl 是这一次请求的控制器对象。ctrl.json 负责返回 JSON。`ctrl.response.status = 404` 要放在发送之前。对象里有一个名叫 error 的字段，并不能自动说明 HTTP 失败。return 确保错误分支结束后不再执行下方成功响应。

## 亲手加一个统计地址

在 install 的大括号里追加 `ROUTE('GET /summary/', summary);`。再把下面函数写到文件末尾，与 show 平级。

```js
function summary(ctrl) {
  let total = 0;
  for (const n of books.values()) {
    total = total + n;
  }
  ctrl.json({ titles: books.size, copies: total });
}
```

按 Ctrl+C 停掉原程序，重新 npm start。访问 `http://127.0.0.1:8404/summary/`。books.size 是集合中书号的个数。books.values() 提供每一本的余量，for…of 依次交给 n。let 声明的 total 可以反复赋新值。初始结果 titles 为 2、copies 也为 2，两个不同含义碰巧一样。

<details>
<summary>验证理解　怎样用一条新记录证明两个数字的含义不同？</summary>

在 new Map 的初始条目列表末尾增加 `['3', 5]`，逗号和前一组分开。重启。/summary/ 应为 3 个书号、7 本库存，/books/3/ 应有 5 本。将 3 号余量改为 0，条目数仍为 3，库存总数回到 2。若结果没变，先确认改的是运行目录里的控制器且重启了对应进程。

</details>

[Total.js 官方框架源码与文档入口](https://github.com/totaljs/framework5)　·　[官方示例库](https://github.com/totaljs/examples)

## 换个情况，自己判断

Total.js 练习启动一次，无热重载。随后依次访问三个能匹配 show 的地址。记录路由安装和收到书号的两处日志各出现几次？

- **A**　安装 1 次，收到书号 1 次
- **B**　安装 3 次，收到书号 3 次
- **C**　安装 1 次，收到书号 3 次

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** install 在装入控制器时登记处理函数。匹配的请求每次到来才执行 show。

**如果你选了 A**　能复用的是登记好的处理规则，后两个请求依然各自调用 show。

**如果你选了 B**　每次请求都会进入处理函数，正常情况下无须逐次重新安装路由。

</details>

---

**继续动手**　[Total.js 在启动期安装路由，在请求期返回数据](../practice/04-total/README.md)　·　[独立完成一道变式](../practice/04-total/README.md#try-b0408)

**原始资料**　[totaljs/framework5](https://github.com/totaljs/framework5)

[← Sails.js](sails.md)　·　[专题目录](README.md)　·　[Socket.IO →](socketio.md)
