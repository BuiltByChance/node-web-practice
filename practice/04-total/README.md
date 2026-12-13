# 04　Total.js 在启动期安装路由，在请求期返回数据

[← 上一章](../03-sails/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-socket/README.md)

**验收目标**　在常规控制器目录创建一条 GET 路由，把框架提供的控制器参数映射到业务查询。

**实测**　Total.js 5 的 total5 包，真实 HTTP 检查三个书号的状态码和 JSON

<details>
<summary>本章文件 · 3 份</summary>

- [app.js](app.js)
- [controllers/books.js](controllers/books.js)
- [package.json](package.json)

</details>

<a id="learn-b0408"></a>

**先读懂这一步**　[Total.js](../../learn/totaljs.md)

<details>
<summary>先修回顾与原始资料 · Total.js</summary>

**Total.js**　基于 Node.js 的 JavaScript 框架，可组织 Web 服务并发起对外 HTTP 请求。第 5 版的 `RESTBuilder` 可以把取消信号传给正在执行的请求。

[totaljs/framework5](https://github.com/totaljs/framework5)　·　[独立练习](#try-b0408)

</details>

进入本章运行 `npm install`、`npm start`。确认 package.json 中依赖是 total5，避免照搬 total.js 旧版或 total4 的入口代码。打开 `http://127.0.0.1:8404/books/1/`。观察库存为 2，改为 `/books/2/` 时为 0，访问 `/books/9/` 时响应体含 missing 且 HTTP 状态应为 404。

**[app.js](app.js)**

```js
const F=require('total5');
F.http({ip:'127.0.0.1',port:Number(process.env.PORT||8404)});
```
**[controllers/books.js](controllers/books.js)**

```js
const books=new Map([['1',2],['2',0]]);

exports.install=function(){
  ROUTE('GET /books/{id}/',show);
};

function show(ctrl){
  const id=ctrl.params.id;
  if(!books.has(id)){
    ctrl.response.status=404;
    return ctrl.json({error:'missing'});
  }
  ctrl.json({id,stock:books.get(id)});
}
```

## 分清加载与调用

程序先加载框架，再调用 http 并指定本地地址和端口。框架按目录发现 controllers/books.js，加载控制器时调用 install，ROUTE 是框架准备的注册函数。不要直接用 `node controllers/books.js` 启动服务。这里注册的是 show 函数引用，若写成 show() 就在安装时提前执行了。

请求到来时框架提供 ctrl。花括号中的 id 在 params 里，未指定类型时按字符串与 Map 键对齐。先设置状态再用 json 输出，一次分支只发送一次响应。返回 JSON 里出现 error 字段不代表 HTTP 状态自动变成 404。执行 `curl -i http://127.0.0.1:8404/books/9/` 分别观察两者。

## 动手检查路由与生命周期

在 install 和 show 中分别加一行日志，启动一次后访问三个书号。然后加一条固定位置 `/summary/` 返回书目数和可借总数。

<details>
<summary>核对</summary>

单进程且未热重载时只需安装一次，每次匹配才执行 show。新增 `ROUTE('GET /summary/', summary)`，在 summary 里对 books.values() 求和，再调用 `ctrl.json({titles:books.size,total})`。两条书目共计 2 本可借，零库存仍计入 titles。若没有命中，核对框架主版本、控制器目录、路由的注册时机和请求方法。

</details>

[Total.js 5 文档](https://docs.totaljs.com/total5/) · [维护方源码](https://github.com/totaljs/framework5)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0408"></a>

### Total.js

给 Total.js 增加 /summary/，输出不同书号数和总库存，验证启动过程与请求处理的区别。

<details>
<summary>核对做法与结果</summary>

在已加载的控制器里注册路由，处理函数按每次请求从数据源求和，用 ctrl.json 输出。启动应用入口后再访问路由。仅执行控制器文件不能代替框架加载过程。

[回看讲解](#learn-b0408)

</details>

---

[← 上一章](../03-sails/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-socket/README.md)
