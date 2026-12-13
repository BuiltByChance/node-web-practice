# Koa 的 await next() 为什么能让外层代码最后执行

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-handlers/README.md)　·　[独立练习](../practice/01-handlers/README.md#try-b0403)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[Node.js、npm、模块和 import](basics/modules.md)

**需要时回看**　[Node.js Web 框架](node-web.md)　·　[Express.js](express.md)

我们想在真正查书之前记下时间，在查询结束后根据状态决定怎样记录。共同逻辑既想先做一点，又想最后收尾。这是读 Koa 中间件最有用的入口。先不要看路径匹配，观察四行日志的顺序。

## 一个请求，两个函数

在 `practice/01-handlers` 副本执行 `npm install`。这是 Koa 3 与 Node.js 24 的练习。新建 `order.js`，运行 `node order.js`。另开一个终端执行 `curl -i http://127.0.0.1:8401/`。需要时把 curl 换为 curl.exe。只发一个请求，避免浏览器另外请求图标。

```js
import Koa from 'koa';
import { setTimeout as pause } from 'node:timers/promises';

const app = new Koa();

app.use(async (ctx, next) => {
  console.log('A 进入');
  await next();
  console.log('D 返回', ctx.status);
  ctx.set('X-Stack', 'koa');
});

app.use(async ctx => {
  console.log('B 查询');
  await pause(60);
  ctx.body = { stock: 2 };
  console.log('C 写好');
});

app.listen(8401, '127.0.0.1');
```

终端依次显示 A、B、C、D，其中 D 看见状态 200。客户端得到 stock 为 2 和 X-Stack 头。先理解四个符号。

- `new Koa()` 用 Koa 这个类创建应用。use 注册处理函数，先注册的先得到执行机会。
- ctx 是 context 的缩写，代表**这一次请求的上下文**。它既能提供请求信息，又能记录将要发出的响应。在这里给 ctx.body 赋对象，是为稍后发送准备内容。
- next 是 Koa 交给第一个函数的另一个函数。`next()` 调用下一个处理步骤，返回一个 Promise，代表下游何时完成。async 让函数可以写 await。执行到 `await next()` 时，第一个函数的后半段等下游完成才继续。其他请求仍有机会运行。
- `setTimeout as pause` 是给导入项取一个本地名字。`await pause(60)` 故意模拟需要等待的查询，60 的单位为毫秒。它让我们更容易看出漏掉等待的后果。

把第一处 `await next()` 改为只写 `next()`，停掉服务并重启后再请求。B 已经启动，但它还在等。外层就先执行 D，通常能看到默认的 404，客户端也可能已经收到空结果。等到 C 再写 body 就太迟了。换回 await。若只测试完全同步的下游，这个错误可能一直没暴露。

## 换成能查不同书号的版本

新建 `koa-books.js`。停掉上一个程序，运行 `node koa-books.js`。

```js
import Koa from 'koa';
import { result } from './catalog.js';
const app = new Koa();

app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  ctx.set('X-Stack', 'koa');
  console.log(ctx.path, ctx.status, Date.now() - start);
});

app.use(ctx => {
  const parts = ctx.path.split('/');
  if (ctx.method !== 'GET' || parts.length !== 3 || parts[1] !== 'books' || !parts[2]) {
    ctx.status = 404;
    ctx.body = { error: 'route' };
    return;
  }
  const [code, data] = result(parts[2]);
  ctx.status = code;
  ctx.body = data;
});

app.listen(8401, '127.0.0.1');
```

请求 /books/1、/books/2、/books/9、/other，应该依次看到 200 余 2、200 余 0、404 missing、404 route。第一个函数后半段能读到下游设置的状态。Date.now 返回毫秒时间，前后相减可粗略看这段处理花了多久，可能为 0。它没有等到数据穿过网络到达浏览器。

## 读懂原工程里的正则

Koa 核心没有替本例直接提供 /books/:id 的路由语法。配套 servers.js 用以下表达式识别路径形状。

```js
const match = /^\/books\/([^/]+)$/.exec(ctx.path);
```

最外层斜线界定正则表达式。^ 和 $ 把匹配限定在字符串开头和结尾。`\/` 对应普通斜线。`[^/]` 匹配一个不是斜线的字符，+ 表示一个或更多。圆括号记住这一段。对 /books/2 执行，match[0] 是整个匹配，match[1] 才是文字 2。不匹配时得到 null，要先检查再取值。decodeURIComponent 可把合法的百分号编码还原为原字符。遇到损坏的编码可能抛出异常，公开接口需专门处理。

<details>
<summary>练习　下游抛错时还希望记录耗时，写在 await 后面的日志够吗？</summary>

若下游返回的 Promise 被拒绝，await 会抛出错误，后面的普通语句会跳过。把 `await next()` 放在 try 内，将计时日志放进 finally。这样就算错误继续向外传播，也能记录经过多久。最终错误状态可能由更外层处理器决定，因此此处记录的 ctx.status 未必是最后发给客户端的状态。

</details>

[Koa 处理顺序与 context](https://koajs.com/)　·　[上下文 API](https://github.com/koajs/koa/blob/master/docs/api/context.md)　·　[可等待的计时器](https://nodejs.org/api/timers.html#timers-promises-api)

## 换个情况，自己判断

Koa 外层打印 A，接着 await next()，最后打印 D。内层打印 B，等待片刻后打印 C。只有一次正常请求，顺序是什么？

- **A**　A B C D
- **B**　A B D C
- **C**　A D B C

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 外层先运行到等待处，内层完成后外层才从 await 之后继续。

**如果你选了 B**　如果直接调用 next() 却没有等待，才容易在下游还在等时就打印 D。

**如果你选了 C**　调用 next() 会启动下游。不会等自己把后半段先执行完才交给下一层。

</details>

---

**继续动手**　[Express、Koa 与 hapi 共用一份 HTTP 契约](../practice/01-handlers/README.md)　·　[独立完成一道变式](../practice/01-handlers/README.md#try-b0403)

**原始资料**　[koajs.com](https://koajs.com/)

[← Express.js](express.md)　·　[专题目录](README.md)　·　[hapi →](hapi.md)
