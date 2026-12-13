# 03　Sails 用显式路由把请求送入独立 Action

[← 上一章](../02-nest/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-total/README.md)

**验收目标**　看懂配置、路由和动作文件之间的对应关系，能限制自动生成的入口。

**实测**　Sails 1.5，本机实例验证 200、404、库存为零及非预期路由

<details>
<summary>本章文件 · 4 份</summary>

- [api/controllers/books/show.js](api/controllers/books/show.js)
- [app.js](app.js)
- [config/routes.js](config/routes.js)
- [package.json](package.json)

</details>

<a id="learn-b0407"></a>

**先读懂这一步**　[Sails.js](../../learn/sails.md)

<details>
<summary>先修回顾与原始资料 · Sails.js</summary>

**Sails.js**　面向 Node.js 的 MVC 框架。蓝图机制能根据模型、控制器及配置提供常见资源操作的路由与处理逻辑，适合快速验证数据接口。

[sailsjs.com · 1](https://sailsjs.com/documentation/concepts/blueprints)　·　[sailsjs.com · 2](https://sailsjs.com/documentation/reference/blueprint-api/find-one)　·　[独立练习](#try-b0407)

</details>

在本章运行 `npm install`、`npm start`。访问 `http://127.0.0.1:8403/books/1`，应得 stock 2。再试 2、9 与没有书号的 `/books`，应得 0、404、404。调试时从本章目录启动，确保框架能发现 config 和 api。

**[app.js](app.js)**

```js
const {Sails}=require('sails');
const {randomBytes}=require('node:crypto');
const app=new Sails();
app.lift({
  host:'127.0.0.1',
  port:Number(process.env.PORT||8403),
  hooks:{grunt:false,orm:false,sockets:false,pubsub:false},
  session:{secret:randomBytes(32).toString('hex')},
  blueprints:{actions:false,rest:false,shortcuts:false},
  log:{level:'warn'}
},err=>{
  if(err)throw err;
  console.log('Listening on '+app.config.port);
});
```
**[config/routes.js](config/routes.js)**

```js
module.exports.routes={
  'GET /books/:id': {action:'books/show'}
};
```
**[api/controllers/books/show.js](api/controllers/books/show.js)**

```js
const stock=new Map([['1',2],['2',0]]);
module.exports=async function show(req,res){
  const id=req.params.id;
  if(!stock.has(id))return res.status(404).json({error:'missing'});
  return res.json({id,stock:stock.get(id)});
};
```

## 对照三层

Sails 的 lift 负责加载钩子、配置与应用目录并开始监听。这里不需要资源构建、数据库模型和实时连接，因此关闭相应钩子。会话密钥由本次进程生成，只用于无登录态的演示，重启不保留会话。

路由表以 HTTP 方法和路径为键，action 指向相对于 api/controllers 的小写文件路径，去掉扩展名。show.js 导出一个接收 req 和 res 的动作函数。参数取自命中的路径，响应按条件提前 return，避免二次响应。上面是经典请求处理器写法，另有声明 inputs、exits 的 actions2 方式，阅读项目时先确认使用哪一种。

Blueprints 可以按模型与动作约定提供自动化入口。本例未注册模型，同时把自动动作、REST 和快捷方式都关掉。实际系统应把暴露的路径、方法、授权策略与可返回字段逐项核对。去掉默认入口不会自动实现身份认证。

## 新建一个动作

加 `GET /books/:id/available`，让零库存图书返回 200 和 false。不要把两份库存表复制到两个文件。

<details>
<summary>实现提示</summary>

先将 Map 提取到 api/lib/stock.js 并导出，两个动作都从 `../../lib/stock` 导入。新动作放到 api/controllers/books/available.js，在 routes.js 声明 action 为 books/available。重启后用 1、2、9 检查 true、false、404。若报找不到动作，依次检查启动目录、action 名和文件路径大小写。若把数据提到模块级，记得它仍是单进程状态。

</details>

[Sails 路由](https://sailsjs.com/documentation/concepts/routes) · [动作与控制器](https://sailsjs.com/documentation/concepts/actions-and-controllers) · [Blueprints](https://sailsjs.com/documentation/concepts/blueprints)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0407"></a>

### Sails.js

新增 Sails 动作只返回可借状态，保持其他没有声明的入口关闭。

<details>
<summary>核对做法与结果</summary>

在 config/routes.js 显式映射 GET 路径到 api/controllers/books 下的新动作，检查动作标识和文件名。用有货、零库存和不存在的编号验证，再查原本没有开放的集合入口。

[回看讲解](#learn-b0407)

</details>

---

[← 上一章](../02-nest/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-total/README.md)
