# Node.js 中的 Map、require、process 和一次失败怎样读

[← 上一篇](network.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](types.md)

[先猜结果，再一步步核对](../walk.md#walk-map)

同一份目录，有的文件第一行是 import，有的是 require。接口可能把书号当文字，有的又写成数字。先在两个短文件里弄清 Node.js 是怎样拿到输入、找到另一份文件、区分两种书号的。安装 Node.js 24，在一个空目录的终端执行 `node --version` 确认。

## 新建两个 .cjs 文件

第一个文件叫 `store.cjs`，负责查书。

```js
const books = new Map([['1', 2], ['2', 0]]);

function lookup(id) {
  if (!books.has(id)) return [404, { error: 'missing' }];
  return [200, { id, stock: books.get(id) }];
}

module.exports = { lookup };
```

第二个文件叫 `read.cjs`，负责拿输入、显示结果。

```js
const { lookup } = require('./store.cjs');
const id = process.argv[2];
const [code, data] = lookup(id);
console.log(typeof id, code, JSON.stringify(data));
```

在该目录执行 `node read.cjs 1`、`node read.cjs 2` 和 `node read.cjs 9`。

| 命令最后的参数 | typeof id | code | data 转为 JSON 后 |
| --- | --- | ---: | --- |
| 1 | string | 200 | `{"id":"1","stock":2}` |
| 2 | string | 200 | `{"id":"2","stock":0}` |
| 9 | string | 404 | `{"error":"missing"}` |

这里没有启动任何 HTTP 服务。200、404 只是普通数字，等稍后交给 Web 框架才会成为真正的响应状态码。typeof 查看值的类型。

## 同一行里出现的三种括号

`new Map([['1', 2], ['2', 0]])` 创建一个按键找值的集合。最外面的圆括号向 Map 传入初始数据。里面的一对方括号把两个条目组织成数组。每个条目又是一个长度为二的数组，先键后值。键 '1' 是文字，值 2 是数字。`const` 让变量本身不能再被指向别处，集合的内容仍可以用 set 修改。

`books.has(id)` 问键是否存在，`books.get(id)` 读取对应值。`!` 表示取反。若用 `if (!books.get(id))`，值为数字 0 时也会误报缺失。`{ id, stock: … }` 是对象，单独写 id 相当于 `id: id`。外面的 `[200, …]` 则是数组，第一个位置放数字，第二个位置放对象。读文件中的 `[code, data]` 按位置把两项分别取到变量里，这叫数组解构。

## 文件和进程

.cjs 指明使用 CommonJS 模块。`module.exports = { lookup }` 把装有 lookup 函数的对象交给其他文件。require 从相对当前模块的路径加载它。`const { lookup } = …` 按属性名取出函数，叫对象解构，和按位置从数组取值不同。`exports.lookup = lookup` 也可用来向初始导出对象加属性，直接给局部变量 exports 重新赋值却不会替换 module.exports。

在另一些项目会看到 .mjs 或 package.json 里的 `"type":"module"`，它们使用 ES 模块的 import 与 export。先按对应文件格式阅读，跨格式加载有额外规则，入门时不要在同一个示例里随意互换。

process 代表这次运行中的 Node.js 进程。process.argv 是一串启动参数，在这里第 0 项是执行程序路径，第 1 项是脚本，第 2 项才是自己写的书号。输入 1 读到的是文字 '1'。把获取输入那行临时改成 `const id = Number(process.argv[2]);`，再次传入 1。类型变 number，结果变 404。因为 Map 的键 '1' 与数字 1 不相同。恢复原行。

`process.env.PORT` 从本次进程的环境变量取文字。写 `Number(process.env.PORT || 8401)` 会在没有设置或值为空串时取 8401，再转换成数字。端口要是可用的整数，随意输入 abc 会得到特殊数值 NaN，服务无法按预期启动。`process.exitCode = 1` 则约定程序正常结束时用非零退出码报告失败，方便脚本判断。

<details>
<summary>自己改　不给书号时希望提示用法，不能把“没输入”当成“没有这本书”</summary>

保留 read.cjs 的前两行，后面换为以下内容。

```js
if (id === undefined) {
  console.error('用法 node read.cjs 书号');
  process.exitCode = 1;
} else {
  const [code, data] = lookup(id);
  console.log(code, data);
}
```

`===` 要求值按严格相等规则匹配。省略书号时访问不存在的数组位置得到 undefined，进入提示分支。传入 9 则进入查书分支，得到 404。

</details>

[Node.js 的 CommonJS 模块](https://nodejs.org/api/modules.html)　·　[启动参数与环境](https://nodejs.org/api/process.html#processargv)　·　[JavaScript Map](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Map)

---

[先猜结果，再一步步核对](../walk.md#walk-map)　·　[← 上一篇](network.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](types.md)
