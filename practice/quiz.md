# Node.js 服务与数据访问 · 自测

[回到专题首页](../README.md)　·　[按词找练习](index.md)

先回答，再展开核对。能解释原理后，回到对应小节，改动一个输入或条件，预测并检查结果。

[改错挑战 · 查不到书、刚好零本、上游暂时不可用，页面如何区分](challenge/README.md)

<a id="quiz-01"></a>

## [01　Express、Koa 与 hapi 共用一份 HTTP 契约](01-handlers/README.md)

**1**　把 Express 换成 Koa 后，哪些基础能力依然由 Node.js 提供？

<details>
<summary>展开核对</summary>

**[Node.js Web 框架（Nodejs Web Framework）](01-handlers/README.md#learn-b0401)**　Node.js 的 `node:http` 提供请求、响应和流等底层能力。框架在其上组织路由、中间件、参数解析、错误处理等重复工作。

对 `GET /books/42`，框架可将路径匹配到查书函数并提取编号，函数再调用仓库，决定返回图书或缺失提示。

运行时、HTTP 框架、实时通信库解决的问题不同。需要接收普通请求时先看路由，持续推送则另看连接与事件语义。

[用具体任务验证](01-handlers/README.md#try-b0401)

</details>

**2**　服务端打印了请求日志，后续路由却没有执行，首先要检查日志中间件的哪个分支？

<details>
<summary>展开核对</summary>

**[Express.js](01-handlers/README.md#learn-b0402)**　按注册顺序组织中间件和路由。匹配的处理函数可以修改请求、结束响应，或调用 `next()` 把控制权交给后面的处理逻辑。

把日志中间件注册在图书路由之前。它写完请求记录后调用 `next()`，后面的路由再用 `res.json(book)` 返回结果。

没有发送响应也没有继续传递的分支会让请求挂起。发送响应后仍继续进入其他写响应的处理器，又可能造成重复写入。

[用具体任务验证](01-handlers/README.md#try-b0402)

</details>

**3**　为什么把 `await next()` 换成直接调用 `next()`，计时结果可能突然变短？

<details>
<summary>展开核对</summary>

**[Koa.js](01-handlers/README.md#learn-b0403)**　中间件通过 `ctx` 访问请求与响应。外层执行 `await next()` 把控制权交给内层，待下游完成后从等待点继续执行。

外层先记录起点，内层查询书目并赋值给 `ctx.body`，随后外层计算耗时。正常顺序为外层进入、内层完成、外层退出。

漏掉 `await` 或等价的等待逻辑，外层就可能在数据库返回前计算耗时。还需考虑异常路径，可用 `finally` 记录。

[用具体任务验证](01-handlers/README.md#try-b0403)

</details>

**4**　为什么路由能成功匹配 `/books/abc` 却不能说明这是有效的数字编号？

<details>
<summary>展开核对</summary>

**[hapi（Hapi.js）](01-handlers/README.md#learn-b0409)**　Node.js 服务框架，用包含 HTTP 方法、路径和处理函数的配置对象注册路由。路径参数、输入验证等选项可以和路由一起声明。

注册 `GET /books/{id}` 后访问 `/books/42`，处理函数通过 `request.params.id` 取得路径参数，未转换时是字符串 `"42"`。

路径占位符只负责匹配。若业务只接受正整数，应增加明确的验证与转换规则，再去查询数据库。

[用具体任务验证](01-handlers/README.md#try-b0409)

</details>

<a id="quiz-02"></a>

## [02　NestJS 把路径、数据转换与库存服务放进模块](02-nest/README.md)

**5**　服务类已标注可注入，为什么另一个模块的控制器仍可能无法得到它？

<details>
<summary>展开核对</summary>

**[NestJS（Nest.js）](02-nest/README.md#learn-b0406)**　通过模块组织控制器与提供者。控制器处理路由，服务和仓库等对象作为提供者注册，依赖注入机制负责把它们传给使用方。

将 `LoansService` 加入模块的 `providers`，控制器通过构造器接收服务。测试时可以给同一依赖标识提供一个替代实现。

加上 `@Injectable()` 后仍需正确注册提供者。跨模块使用时，还要检查所属模块是否导出、消费模块是否导入。

[用具体任务验证](02-nest/README.md#try-b0406)

</details>

<a id="quiz-03"></a>

## [03　Sails 用显式路由把请求送入独立 Action](03-sails/README.md)

**6**　为何能自动生成图书查询接口，仍需手写“借出一本书”的处理逻辑？

<details>
<summary>展开核对</summary>

**[Sails.js](03-sails/README.md#learn-b0407)**　面向 Node.js 的 MVC 框架。蓝图机制能根据模型、控制器及配置提供常见资源操作的路由与处理逻辑，适合快速验证数据接口。

按默认命名建立 `Book` 模型及对应控制器并启用 REST 蓝图后，`GET /book/42` 可调用内置的单条查询操作。

通用查询只了解模型和标识符。借阅资格、库存扣减与记录写入的先后关系需要专门实现，并检查哪些自动路由确实应开放。

[用具体任务验证](03-sails/README.md#try-b0407)

</details>

<a id="quiz-04"></a>

## [04　Total.js 在启动期安装路由，在请求期返回数据](04-total/README.md)

**7**　用户离开页面后取消了网络请求，能否据此推断远端一定没有处理它？

<details>
<summary>展开核对</summary>

**[Total.js](04-total/README.md#learn-b0408)**　基于 Node.js 的 JavaScript 框架，可组织 Web 服务并发起对外 HTTP 请求。第 5 版的 `RESTBuilder` 可以把取消信号传给正在执行的请求。

查书时还要向外部服务读取封面简介。将同一任务的 `AbortSignal` 传给请求构建器，取消任务后就能停止本地等待并处理取消结果。

取消本地请求不保证远端没有收到请求。涉及写入时仍需明确远端结果，且旧版本示例应与所用框架版本核对。

[用具体任务验证](04-total/README.md#try-b0408)

</details>

<a id="quiz-05"></a>

## [05　Socket.IO 两个窗口共享一本书的库存变化](05-socket/README.md)

**8**　页面显示已重新连接，为什么仍需主动核对当前库存？

<details>
<summary>展开核对</summary>

**[Socket.IO](05-socket/README.md#learn-b0405)**　在客户端和服务端之间提供双向事件通信，可使用 WebSocket 等传输方式，另有事件封装和重连逻辑。可与普通 HTTP 路由配合使用。

服务端发出 `bookReturned` 事件，在线客户端更新可借数量。断线重连后再查询一次库存，校正断线期间遗漏的变化。

原生 WebSocket 客户端无法直接理解 Socket.IO 协议。默认投递语义也不保证所有错过的事件都会补发。

[用具体任务验证](05-socket/README.md#try-b0405)

</details>

<a id="quiz-06"></a>

## [06　Meteor 由服务器发布数据，让两个客户端自动同步](06-meteor/README.md)

**9**　为什么不能先向所有客户端发布完整借阅表，再靠界面筛选个人记录？

<details>
<summary>展开核对</summary>

**[Meteor.js](06-meteor/README.md#learn-b0404)**　全栈 JavaScript 框架。服务端可发布满足条件的一组文档，客户端订阅后通过本地集合读取数据，响应式视图可随数据变化而更新。

发布函数只返回当前读者的有效借阅记录。另一终端办理归还后，已订阅页面中的有效借阅列表可随之变化。

界面隐藏字段时，数据可能已经传到客户端。发布端应先校验访问范围，并只发送需要的记录和字段。

[用具体任务验证](06-meteor/README.md#try-b0404)

</details>

<a id="quiz-07"></a>

## [07　Prisma 从 schema 生成客户端，验证借阅与回滚](07-prisma/README.md)

**10**　只想展示几列借阅信息，如何避免把关联对象的全部字段带回？

<details>
<summary>展开核对</summary>

**[Prisma ORM（Node.js 与 TypeScript）](07-prisma/README.md#learn-b0705)**　以 Prisma ORM 6 为例，生成的 Prisma Client 可按模型声明查询所需字段与关联，并根据查询形状推断 TypeScript 返回类型。

查图书列表时，`include` 可带回借阅记录。若只需读者编号，可在不需要其他字段的关联层内用 `select` 缩小结果集。

一次客户端调用可能对应联结查询或多次数据库查询。要核对版本、数据库支持、加载策略和 SQL 日志，不能只数方法调用。

[用具体任务验证](07-prisma/README.md#try-b0705)

</details>

<a id="quiz-08"></a>

## [08　TypeORM 用一个事务把书从 A 架移到 B 架](08-typeorm/README.md)

**11**　为什么在事务内保存新书时要从事务管理器重新取得仓库？

<details>
<summary>展开核对</summary>

**[TypeORM（Node.js 与 TypeScript）](08-typeorm/README.md#learn-b0706)**　以实体为中心提供仓库接口。`EntityManager` 可操作多类实体，`Repository` 则把常用查询与保存操作限定在某个具体实体上。

用 `dataSource.getRepository(Book)` 获得图书仓库，调用 `findOneBy` 查出图书。先判断结果是否存在，再修改书名并等待 `save` 完成。

事务回调中应使用回调传入的管理器或从它取得的仓库。随手使用外层仓库，操作可能落到另一条连接上。

[用具体任务验证](08-typeorm/README.md#try-b0706)

</details>

<a id="quiz-09"></a>

## [09　Sequelize 用 PostgreSQL 验证两张表一起回滚](09-sequelize/README.md)

**12**　调试器中已经能看到图书对象，为何重新打开数据库仍找不到这条记录？

<details>
<summary>展开核对</summary>

**[Sequelize（Node.js）](09-sequelize/README.md#learn-b0707)**　以 Sequelize 6 为例，模型描述表的字段与行为，模型实例代表具体记录。构建实例与将其持久化是两个可分开的步骤。

`Book.build(data)` 先创建内存对象，`await book.save()` 才写入新行。希望一次完成两步时可用 `await Book.create(data)`。

修改已加载对象的属性后要等保存成功再报告结果。忽略异步保存返回的 Promise，会让后续逻辑过早运行。

[用具体任务验证](09-sequelize/README.md#try-b0707)

</details>
