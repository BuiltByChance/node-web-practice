# Node.js Web 框架把普通函数接到了哪里

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-handlers/README.md)　·　[独立练习](../practice/01-handlers/README.md#try-b0401)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)

**需要时回看**　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)　·　[HTTP](https://github.com/BuiltByChance/web-protocols-review/blob/main/learn/http.md)

从图书馆借书，最简单的查询只有一句话。「给我书号，我告诉你还剩几本。」程序可以做到，但读者在浏览器输入网址，不会在你的终端里调用函数。先在 Node.js 中手工把请求接到函数上，就能看出 Express、Koa 和 hapi 各自省了哪些步骤。

## 让查询能单独运行

准备 Node.js 24。在 `practice/01-handlers` 副本打开终端。package.json 中 `"type": "module"` 表示这里的 .js 文件使用 ES 模块。先打开已有的 catalog.js，忽略空格和行距，它的逻辑如下。

```js
const books = new Map([['1', 2], ['2', 0]]);

export function result(id) {
  if (!books.has(id)) return [404, { error: 'missing' }];
  return [200, { id, stock: books.get(id) }];
}
```

Map 的两对数据分别表示 1 号书有 2 本，2 号书有 0 本。两个书号都带引号，是文字。has 先问存不存在，get 才读数量。数组中第一个位置是状态码，第二个是对象。export 允许其他文件按名字导入函数。旁边新建 `ask.js` 并执行 `node ask.js`。

```js
import { result } from './catalog.js';

for (const id of ['1', '2', '9']) {
  const [code, data] = result(id);
  console.log(id, code, data);
}
```

for…of 依次取出三个书号。`[code, data]` 将两项按位置解开放进变量。预期是 200 余 2、200 余 0、404 missing。这里还没有 HTTP。别急着安装框架，这一步只用到了 Node.js 和同目录的一份文件。

## 一个不依赖第三方库的服务器

在同一目录新建 `plain.js`。

```js
import { createServer } from 'node:http';
import { result } from './catalog.js';

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const parts = url.pathname.split('/');
  const matched = parts.length === 3 && parts[1] === 'books' && parts[2] !== '';
  const [code, data] = req.method === 'GET' && matched
    ? result(parts[2])
    : [404, { error: 'route' }];

  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
});

server.listen(8400, '127.0.0.1', () => console.log('可以打开 8400 端口了'));
```

运行 `node plain.js`，看到提示后浏览器打开 `http://127.0.0.1:8400/books/2?lang=zh`。应看到 id 为文字 2，stock 为数字 0 的 JSON。把书号改为 9 得到 missing，再把 books 改为 book 得到 route。最后两次状态都是 404，错误字段能区分书目不存在和地址未匹配。在开发者工具 Network 可以看状态码。按 Ctrl+C 停止。

### 服务器收到请求之后

1. `node:http` 是 Node.js 自带的模块。`createServer((req, res) => { … })` 创建服务器并登记一个回调。箭头左边两个名字分别指向请求和响应对象。每次收到请求，Node.js 会把新的这一对交给函数。
2. req.url 在这里是 `/books/2?lang=zh`。URL 构造函数需要基准地址才能解析这一段相对信息，因此给它一个本地基准。读 pathname 得到 `/books/2`，问号后的信息已分开。这里在做文字解析，没有重新发网络请求。
3. `split('/')` 按斜线分割，得到 `['', 'books', '2']`。开头第一条斜线之前没有文字，所以第 0 项为空。`===` 判断严格相等，`!==` 判断严格不相等，`&&` 要求各项成立。这样能排除缺书号和多一层路径。
4. `条件 ? 结果甲 : 结果乙` 只计算选中的一边。GET 且匹配时查询书，其他情况用简化的错误结果。正式接口还需要考虑方法不允许、路径编码等细节。
5. 状态码写进 res.statusCode，响应头说明正文是什么格式。JSON.stringify 把 JavaScript 对象转成 JSON 文字。`res.end` 写出并结束这次响应。要让服务器持续等待下一次请求，使用底部 listen。它与结束单个响应不冲突。

## 框架从哪一步接手

每多加一个查询、借阅或归还入口，我们都需要重复解析路径、根据方法选择处理函数、组织响应和处理错误。框架用一套规则把这些反复出现的工作组织起来。这里的**路由**就是把一种方法加一类路径对应到处理函数。**中间件**是在请求处理途中运行的函数，例如检查输入、设置头或记耗时。

回到配套项目，执行 `npm install` 和 `npm test`。三个框架使用同一份 result，contract.test.js 分别用真实 HTTP 检验它们。它们都能给出上面三本书的结果，但路径声明、传递控制权和响应的写法不同。后面三篇每次只换其中一个部分。

<details>
<summary>练习　把 result(parts[2]) 改为 result(Number(parts[2]))，再查已知的书号 1，会去哪条分支？</summary>

地址仍匹配，进入 result。Number 将文字 '1' 变成整数 1，Map 中的键却是文字。has 返回 false，得到 404 missing。若得到的是 route，应先查路径拆分。恢复原来的文字键，再在 result 前打印 `typeof parts[2]` 确认。

</details>

[Node.js HTTP 请求和响应](https://nodejs.org/api/http.html)　·　[URL 的 pathname](https://nodejs.org/api/url.html#urlpathname)　·　[测试运行器](https://nodejs.org/api/test.html)

## 换个情况，自己判断

查书函数在终端里能返回库存。浏览器请求 /books/1 却得不到结果。还要由 Web 层完成哪组工作？

- **A**　打印一次库存到服务器的终端
- **B**　解析输入、查书并写回响应
- **C**　把函数名字改成和网址里的 books 完全一致

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 函数能计算结果，只有把输入和输出接到请求、响应上，浏览器才能收到这次查询的答复。

**如果你选了 A**　终端中的输出能帮助开发者观察程序。浏览器读取的是网络响应。

**如果你选了 C**　普通 JavaScript 函数没有自动对应网址，仍要匹配请求并调用它。

</details>

---

**继续动手**　[Express、Koa 与 hapi 共用一份 HTTP 契约](../practice/01-handlers/README.md)　·　[独立完成一道变式](../practice/01-handlers/README.md#try-b0401)

**原始资料**　[nodejs.org](https://nodejs.org/api/http.html)　·　[expressjs.com](https://expressjs.com/en/guide/using-middleware.html)

[专题目录](README.md)　·　[Express.js →](express.md)
