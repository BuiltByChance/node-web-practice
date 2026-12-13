# 01　Express、Koa 与 hapi 共用一份 HTTP 契约

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nest/README.md)

**验收目标**　能在三种请求生命周期中定位参数、运行共享逻辑、设置头和状态码，用一套测试验收。

**实测**　Node.js 24，Express 5、Koa 3、hapi 21。真实监听随机端口并逐一核对九次请求

<details>
<summary>本章文件 · 5 份</summary>

- [catalog.js](catalog.js)
- [contract.test.js](contract.test.js)
- [package.json](package.json)
- [servers.js](servers.js)
- [start.js](start.js)

</details>

<a id="learn-b0401"></a>

**先读懂这一步**　[Node.js Web 框架](../../learn/node-web.md)

<details>
<summary>先修回顾与原始资料 · Node.js Web 框架</summary>

**Node.js Web 框架（Nodejs Web Framework）**　Node.js 的 `node:http` 提供请求、响应和流等底层能力。框架在其上组织路由、中间件、参数解析、错误处理等重复工作。

[nodejs.org](https://nodejs.org/api/http.html)　·　[expressjs.com](https://expressjs.com/en/guide/using-middleware.html)　·　[独立练习](#try-b0401)

</details>

在本章运行 `npm install`、`npm test`。测试为每种框架启动一个独立进程内服务器，操作系统分配空闲端口，结束后关闭服务。想手工看请求，依次单独运行 `node start.js express`、`node start.js koa`、`node start.js hapi`，每次先 Ctrl+C 停上一种。

```sh
curl -i http://127.0.0.1:8401/books/1
curl -i http://127.0.0.1:8401/books/2
curl -i http://127.0.0.1:8401/books/9
```

共同要求为 200 库存 2、200 库存 0、404 且错误名 missing。额外检查 X-Stack 能区分处理方。URL 的 id 在本章始终是字符串。先把领域结果做成纯函数，再让框架只处理传输差异。

**[catalog.js](catalog.js)**

```js
const books=new Map([['1',2],['2',0]]);
export function result(id) {
  if(!books.has(id))return [404,{error:'missing'}];
  return [200,{id,stock:books.get(id)}];
}
```
**[servers.js](servers.js)**

```js
import express from 'express';
import Koa from 'koa';
import Hapi from '@hapi/hapi';
import {once} from 'node:events';
import {result} from './catalog.js';

const host='127.0.0.1';
export async function start(kind,port=0){
  if(kind==='hapi'){
    const server=Hapi.server({host,port});
    server.route({
      method:'GET',path:'/books/{id}',
      handler(request,h){
        const [code,data]=result(request.params.id);
        return h.response(data).code(code).header('X-Stack','hapi');
      }
    });
    await server.start();
    return {url:server.info.uri,close:()=>server.stop()};
  }
  let app;
  if(kind==='express'){
    app=express();
    app.use((req,res,next)=>{res.set('X-Stack','express');next()});
    app.get('/books/:id',(req,res)=>{
      const [code,data]=result(req.params.id);
      res.status(code).json(data);
    });
  }else if(kind==='koa'){
    app=new Koa();
    app.use(async(ctx,next)=>{
      await next();
      ctx.set('X-Stack','koa');
    });
    app.use(ctx=>{
      const match=/^\/books\/([^/]+)$/.exec(ctx.path);
      if(ctx.method!=='GET'||!match)return;
      const [code,data]=result(decodeURIComponent(match[1]));
      ctx.status=code;
      ctx.body=data;
    });
  }else throw Error('select express, koa or hapi');
  const server=app.listen(port,host);
  await once(server,'listening');
  return {url:'http://'+host+':'+server.address().port,
          close:()=>new Promise(resolve=>server.close(resolve))};
}
```

## 在哪一步交给下一个函数

<a id="learn-b0402"></a>

**先读懂这一步**　[Express.js](../../learn/express.md)

<details>
<summary>先修回顾与原始资料 · Express.js</summary>

**Express.js**　按注册顺序组织中间件和路由。匹配的处理函数可以修改请求、结束响应，或调用 `next()` 把控制权交给后面的处理逻辑。

[expressjs.com](https://expressjs.com/en/guide/using-middleware.html)　·　[独立练习](#try-b0402)

</details>

**Express** 按注册顺序匹配中间件。全局中间件先设置响应头，再 next()。`:id` 由 req.params 读取。最终处理器用 status 和 json 发送一次响应，发送后不要继续落到另一个发送分支。如果实现异步读取，Express 5 会把返回的 Promise 拒绝传给错误处理链，统一错误中间件要放在业务路由后面。观察把 next 去掉后的等待现象，立即恢复代码。

<a id="learn-b0403"></a>

**先读懂这一步**　[Koa.js](../../learn/koa.md)

<details>
<summary>先修回顾与原始资料 · Koa.js</summary>

**Koa.js**　中间件通过 `ctx` 访问请求与响应。外层执行 `await next()` 把控制权交给内层，待下游完成后从等待点继续执行。

[koajs.com](https://koajs.com/)　·　[独立练习](#try-b0403)

</details>

**Koa** 把请求与响应封装在 ctx 中。核心不自带这里需要的路径参数路由器，样例用只匹配一段的正则。最外层先进入，`await next()` 等待下游，回到外层时再补 X-Stack。下游设置 status 和 body，框架最终写出响应。遗漏 await 时，异步下游可能尚未完成外层就已返回。本章只比较正常的数字路径，完整服务还要处理非法 URL 编码、额外方法和尾部斜杠等边界。

<a id="learn-b0409"></a>

**先读懂这一步**　[hapi](../../learn/hapi.md)

<details>
<summary>先修回顾与原始资料 · hapi</summary>

**hapi（Hapi.js）**　Node.js 服务框架，用包含 HTTP 方法、路径和处理函数的配置对象注册路由。路径参数、输入验证等选项可以和路由一起声明。

[hapijs/hapi](https://github.com/hapijs/hapi/blob/master/API.md)　·　[独立练习](#try-b0409)

</details>

**hapi** 在启动前注册包含 method、path 和 handler 的路由对象。花括号表示路径参数，handler 从 request.params 取值，用响应工具包 h 构造并返回结果。server.start() 和 server.stop() 都可以等待。若只想验证框架的路由链，也能在测试里使用 server.inject，不经过真实网络。

## 把“差不多”变成证据

**[contract.test.js](contract.test.js)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {start} from './servers.js';

for(const kind of ['express','koa','hapi']){
  test(kind,async t=>{
    const s=await start(kind);
    t.after(()=>s.close());
    for(const [id,code,data] of [
      ['1',200,{id:'1',stock:2}],
      ['2',200,{id:'2',stock:0}],
      ['9',404,{error:'missing'}]
    ]){
      const r=await fetch(s.url+'/books/'+id);
      assert.equal(r.status,code);
      assert.equal(r.headers.get('x-stack'),kind);
      assert.deepEqual(await r.json(),data);
    }
  });
}
```

这个测试能发现库存 0 被误判为空、HTTP 状态正确却返回不同字段、标识头未设置三类问题。默认的未匹配路由响应未做统一，不要把这九个断言扩展为所有输入永远等价。

## 改写任务

为三种实现加 `GET /books/:id/available` 对应的路由。库存为零时应成功返回 available=false。仍要保留统一的 404。

<details>
<summary>验收方法</summary>

先给每种框架的测试循环增加三个请求。抽一个纯函数，复用 result 并根据 stock 大于 0 输出布尔值，未命中时保留原错误。Express 加第二条 GET，Koa 注意正则结尾和更具体的路径，hapi 使用 /books/{id}/available。先看测试失败，再分别实现。若所有请求都拿到 200，检查是否把错误对象作为普通对象直接返回。

</details>

[Node HTTP](https://nodejs.org/api/http.html) · [Express 路由](https://expressjs.com/en/guide/routing.html) · [Express 5 错误](https://expressjs.com/en/guide/error-handling.html) · [Koa](https://koajs.com/) · [hapi API](https://github.com/hapijs/hapi/blob/master/API.md)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0401"></a>

### Node.js Web 框架（Nodejs Web Framework）

用一份测试检验三个框架。若它们都返回 200 就能宣布等价吗？

<details>
<summary>核对做法与结果</summary>

把书号 1、2、9 放进表驱动测试。检查 HTTP 状态、JSON 结构和用于识别框架的 X-Stack，零库存必须与不存在分开。每个用例用完关闭服务器。

[回看讲解](#learn-b0401)

</details>

<a id="try-b0402"></a>

### Express.js

在 Express 新增 GET /books/:id/available，复用原有路由前中间件。

<details>
<summary>核对做法与结果</summary>

从 req.params.id 取字符串。存在时把 stock 与零比较，不存在时返回约定的 404。确保中间件在尚未发送响应时调用 next，写完响应后不再继续发送。

[回看讲解](#learn-b0402)

</details>

<a id="try-b0403"></a>

### Koa.js

给 Koa 添加两层记录顺序的中间件，各在调用下游前后打印一个标记。

<details>
<summary>核对做法与结果</summary>

依次 await next()，正常轨迹为外进、内进、内出、外出。核对回程设置的响应头和下游状态码。故意漏 await，再用异步下游比较顺序和返回结果。

[回看讲解](#learn-b0403)

</details>

<a id="try-b0409"></a>

### hapi（Hapi.js）

在 hapi 配置一条带路径参数的查询，书号 9 返回统一错误体和标识头。

<details>
<summary>核对做法与结果</summary>

用 /books/{id} 与 request.params.id 取得参数。通过 h.response(data).code(code).header(...) 设置响应，检查 2 返回库存 0、9 返回 404，避免用真假值判断库存存在性。

[回看讲解](#learn-b0409)

</details>

---

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nest/README.md)
