# Express 一条请求怎样依次经过 use、get 和 json

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-handlers/README.md)　·　[独立练习](../practice/01-handlers/README.md#try-b0402)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

[先猜结果，再一步步核对](walk.md#walk-express)

**需要时回看**　[Node.js Web 框架](node-web.md)

浏览器要查询 2 号书。我们既想把库存返回给它，又想让每个响应都带上一个 X-Stack 头，方便判断这次由谁处理。把共同步骤放在前面，处理特定网址的步骤放在后面，就是理解 Express 中间件的起点。

## 从最短的一条路由开始

在 `practice/01-handlers` 的副本执行 `npm install`，这里使用 Express 5。新建 `express-first.js`。

```js
import express from 'express';
const app = express();

app.get('/books/:id', (req, res) => {
  res.json({ received: req.params.id });
});

app.listen(8401, '127.0.0.1', () => console.log('ready'));
```

在同一目录执行 `node express-first.js`。看到 ready 后，打开 `http://127.0.0.1:8401/books/2?source=home`，得到 `{"received":"2"}`。

第一行从已安装的 express 包取得默认导出。`express()` 创建一个应用对象。`app.get` 将 GET 和一条路径规则登记起来。`:id` 是字符串中 Express 认识的可变部分。匹配这次请求时，Express 把文字 "2" 放入 req.params.id。问号后的 source 不属于它，可以通过 req.query.source 另取。req 是请求，res 是回应这次请求的工具。`res.json(…)` 完成编码、设置适当类型并发送结果。箭头函数作为参数传给 get，执行时机是在匹配到请求时。

## 把共用步骤、业务和出错分开

按 Ctrl+C 停止。将文件整个换成下面的版本，再运行。配套 catalog.js 返回一个由状态码和数据组成的数组。

```js
import express from 'express';
import { result } from './catalog.js';

const app = express();

app.use((req, res, next) => {
  console.log('A', req.method, req.path);
  res.set('X-Stack', 'express');
  next();
});

app.get('/books/:id', (req, res) => {
  console.log('B', req.params.id);
  const [code, data] = result(req.params.id);
  return res.status(code).json(data);
});

app.use((req, res) => {
  console.log('C');
  res.status(404).json({ error: 'route' });
});

app.listen(8401, '127.0.0.1', () => console.log('ready'));
```

`app.use` 在这里没有限定特定路径，因此相应的中间件有机会处理各种路径。第一个函数先记录方法与路径，再设置响应头。`next()` 告诉 Express 继续寻找后面的匹配项。仅设置响应头没有结束响应。若既没发送内容，也不调用 next，客户端会一直等，直到超时。

`res.status(code)` 设置状态，返回可以继续操作的响应对象。紧跟的 `.json(data)` 发送 JSON。return 让当前函数立即结束，避免后面还有代码继续执行。单独写 return 并不会自动发送 HTTP 响应。Express 按注册顺序处理，末尾那个 use 用作没有任何前面入口接手时的兜底。

另开终端运行 `curl -i http://127.0.0.1:8401/books/2`，PowerShell 下可用 curl.exe。再分别改地址。用 curl 可避免浏览器自己请求图标干扰观察。

| 路径 | 服务端本次日志 | 客户端看到什么 |
| --- | --- | --- |
| /books/2 | A、B | 200，stock 为 0 |
| /books/9 | A、B | 404，error 为 missing |
| /other | A、C | 404，error 为 route |

三次都应带上 X-Stack。把兜底函数挪到 get 之前，重启再请求 /books/2。它会先发 404，此时 B 根本没有机会执行。恢复原顺序。

## 再加一个接收 JSON 的入口

在最末的兜底 use **之前**插入下面两段，保存后重启。只做借阅预览，不修改真实库存。

```js
app.use(express.json());

app.post('/books/:id/preview', (req, res) => {
  const count = req.body?.count;
  if (!Number.isInteger(count) || count < 1) {
    return res.status(400).json({ error: 'count' });
  }
  const [code, data] = result(req.params.id);
  if (code !== 200) return res.status(code).json(data);
  return res.json({ available: data.stock >= count });
});
```

`express.json()` 创建一个负责解析相应 JSON 请求体的中间件，必须放在需要读取正文的入口之前。`req.body?.count` 的问号加点号表示当 body 为空值时得到 undefined，避免直接读取时抛错。Number.isInteger 只接受整数值，不把 "1" 当作 1。`||` 是或者，任一不合适就提前返回 400。读者发送的正文不能直接假定可信。本例要求正整数，实际业务还可以设上限。

用另一个文件 `preview.js` 试，执行 `node preview.js`。Node.js 24 提供 fetch。

```js
for (const count of [2, 3, '1']) {
  const r = await fetch('http://127.0.0.1:8401/books/1/preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ count })
  });
  console.log(r.status, await r.json());
}
```

await 等待 Promise 对应的操作完成。第一个等响应，第二个读出并解析 JSON 正文。结果依次是 200 true、200 false、400 count。可借与否是预览要给出的答案，预览成功但库存不够时，仍可用 200 和 false 表达。

<details>
<summary>练习　如何给所有读请求加 X-Mode: read，而不影响 POST？</summary>

在最前面的 use 内、next 之前加入 `if (req.method === 'GET') res.set('X-Mode', 'read');`。重启后用 curl -i 查看 GET，给 preview.js 的 console.log 加上 `r.headers.get('x-mode')` 查看 POST，应为 null。若只在 get 处理器里加，/other 这样的 GET 不会得到这个头。

</details>

[Express 路由](https://expressjs.com/en/guide/routing.html)　·　[Express 5 请求体处理](https://expressjs.com/en/5x/api/express/#expressjson)　·　[错误处理](https://expressjs.com/en/guide/error-handling.html)

## 换个情况，自己判断

Express 里第一段 app.use 只设置 X-Stack 响应头，既不发响应也不调用 next。后面已经有匹配的 app.get。会怎样？

- **A**　设置一个响应头就会自动发送完整的查书结果
- **B**　请求停在第一段，后面的查询没有得到执行机会
- **C**　这段函数执行完了，Express 会自动运行所有后续路由

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 只设响应头还没有结束响应。要交给后续中间件，需要调用 next()。

**如果你选了 A**　响应头是附加信息。这里还没有生成或发送正文。

**如果你选了 C**　这类中间件要主动移交处理。写在文件后面不代表一定执行。

</details>

---

**继续动手**　[Express、Koa 与 hapi 共用一份 HTTP 契约](../practice/01-handlers/README.md)　·　[独立完成一道变式](../practice/01-handlers/README.md#try-b0402)

**原始资料**　[expressjs.com](https://expressjs.com/en/guide/using-middleware.html)

[← Node.js Web 框架](node-web.md)　·　[专题目录](README.md)　·　[Koa.js →](koa.md)
