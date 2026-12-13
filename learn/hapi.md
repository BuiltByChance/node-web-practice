# hapi 把一条路由写成对象，先不开端口也能测试

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-handlers/README.md)　·　[独立练习](../practice/01-handlers/README.md#try-b0409)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[Node.js Web 框架](node-web.md)

和同伴约定「用 GET 查询 /books/2」后，我们希望直接看出一条路由接受什么方法、路径中有哪些参数、最终由谁回答。hapi 把这些信息放在一个对象里。先用它的 inject 方法模拟请求，确认规则正确，再让浏览器连进来。

## 先写一份可测试的服务器定义

在 `practice/01-handlers` 的副本中运行 `npm install`。新建 `hapi-books.js`，注意包的完整名字是 @hapi/hapi。

```js
import Hapi from '@hapi/hapi';
import { result } from './catalog.js';

export function create() {
  const server = Hapi.server({ host: '127.0.0.1', port: 8401 });

  server.route({
    method: 'GET',
    path: '/books/{id}',
    handler(request, h) {
      const [code, data] = result(request.params.id);
      return h.response(data).code(code).header('X-Stack', 'hapi');
    }
  });

  return server;
}
```

`create` 是一个工厂函数，调用时组装并交回新的服务器对象。`Hapi.server({ … })` 接收的只有一个参数，这个对象里有 host 与 port 两个属性。server.route 也接收对象。method 为请求方法，path 里花括号标记的 id 是路径参数。`handler(request, h) { … }` 是对象中定义方法的简写。此刻完成登记，还没有开始查询。

发生匹配后，request 描述请求，h 是框架为处理函数提供的一组响应工具。`h.response(data)` 创建响应。第一个 code 是响应对象的方法，括号内的 code 是具体状态码变量。header 设置响应头。最后必须把响应 return 给 hapi。返回普通对象也能构造响应，但直接返回 `{error:'missing'}` 并不会替你表达应使用 404。

## 同一进程先试三次

旁边新建 `inject.js`，运行 `node inject.js`。

```js
import { create } from './hapi-books.js';

const server = create();
try {
  for (const id of ['1', '2', '9']) {
    const reply = await server.inject({ method: 'GET', url: '/books/' + id });
    console.log(reply.statusCode, reply.headers['x-stack'], reply.result);
  }
} finally {
  await server.stop();
}
```

字符串用 + 拼接地址。`await server.inject(…)` 让 hapi 在程序内部处理一条模拟请求，等待结果。statusCode 是状态码，headers 是响应头集合。名字中有连字符，用方括号加字符串访问。result 在这里是处理结果对象，若想看编码后的正文文字再打印 reply.payload。finally 在正常结束或出错时都尝试关闭服务器资源。

结果应为 200 hapi 库存 2、200 hapi 库存 0、404 hapi missing。这里没有调用 start，所以验证了路由与响应逻辑，尚未验证操作系统端口和网络连接。

## 开始接收真实浏览器请求

另建 `listen.js`，使用刚才同一个工厂。

```js
import { create } from './hapi-books.js';

const server = create();
await server.start();
console.log(server.info.uri);
```

运行 `node listen.js`，在输出地址后加 /books/2 访问。可以用 `curl -i http://127.0.0.1:8401/books/9` 查看 404 与响应头。端口被占用时，先停止上一个 Express 或 Koa 练习。用完按 Ctrl+C。原版 servers.js 的 start(kind, port) 允许测试把端口传成 0 交给系统分配，避免提前假设哪个端口空闲。

## 自己增加能否外借的入口

在 create 中已有的 server.route 后、return server 前，加入对 `/books/{id}/available` 的 GET 处理。2 号书有记录，答案应是 false。9 号书则仍是 404。

<details>
<summary>参考实现与测试方式</summary>

```js
server.route({
  method: 'GET',
  path: '/books/{id}/available',
  handler(request, h) {
    const [code, data] = result(request.params.id);
    if (code !== 200) return h.response(data).code(code);
    return { available: data.stock > 0 };
  }
});
```

把 inject.js 的 url 改为 `'/books/' + id + '/available'`。应分别得到 200 true、200 false、404 missing。新增路由没设置 X-Stack，本例输出中的对应位置会变为 undefined。若要求响应头一致，给两种返回方式都用 h.response 和 header，或另行配置共用步骤。原来那条路由的设置不会自动复制给它。

</details>

[hapi 服务器与路由](https://github.com/hapijs/hapi)　·　[server.inject](https://github.com/hapijs/hapi/blob/master/API.md)

## 换个情况，自己判断

hapi 用 server.inject 对 GET /books/2 返回了预期正文。凭这条测试能确定什么？

- **A**　这条模拟请求的处理符合预期
- **B**　本机某个端口已经能让真实浏览器连接
- **C**　访问任意书号都能查到记录

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** inject 可以在进程内把请求交给应用，适合检验路由和响应行为。

**如果你选了 B**　这个测试无需开启网络监听。实际访问端口要另外验证。

**如果你选了 C**　这次只测试了 2 号书，未知书号的分支还没有执行。

</details>

---

**继续动手**　[Express、Koa 与 hapi 共用一份 HTTP 契约](../practice/01-handlers/README.md)　·　[独立完成一道变式](../practice/01-handlers/README.md#try-b0409)

**原始资料**　[hapijs/hapi](https://github.com/hapijs/hapi/blob/master/API.md)

[← Koa.js](koa.md)　·　[专题目录](README.md)　·　[NestJS →](nestjs.md)
