# Node.js 服务与数据访问实战笔记

先让一个地址能返回一本书，再把查找、校验、错误和保存拆开，观察不同 Node.js 框架在哪一步接手。

**第一次学**　[从保存文件、运行命令开始](learn/basics/README.md)　·　[看懂术语和符号](learn/basics/symbols.md)　·　[逐步看](learn/walk.md)　·　[第 1 篇　Node.js Web 框架把普通函数接到了哪里](learn/node-web.md)　·　[全部 12 篇讲解](learn/README.md)

**短路线**　[写一个能返回书名的网址](learn/README.md)　用两个书号分别得到 200 和 404，再把检查逻辑放到正确的位置。

从 `GET /books/1` 这一份图书库存契约开始。先比较常用 HTTP 框架的路由与生命周期，再让两个页面同步，最后证明一次借阅的两条写入一起提交或一起回滚。每章拥有自己的目录和测试数据，可以按技术直接进入。

**运行环境**　以 Node.js 24 与 npm 为主。先进入章节文件夹执行安装命令，每次只启动相应的练习服务。Meteor 章使用独立开发工具，最后一章需要本机 PostgreSQL。浏览器读到的库存不可直接作为数据库扣减依据。

**推荐顺序**　只做一条完整路线，可选择第 1、5、7 章，再尝试下面的联合作业。准备比较框架，可先固定请求和预期结果，再替换不同请求处理器。

[下载源码与笔记 ZIP](https://github.com/BuiltByChance/node-web-practice/archive/refs/heads/main.zip)　·　[首次运行指南](https://github.com/BuiltByChance/web-protocols-review/blob/main/GETTING_STARTED.md)　·　[按词查找](practice/index.md)　·　[闭卷自测](practice/quiz.md)　·　[离线阅读](https://github.com/BuiltByChance/node-web-practice/raw/refs/heads/main/workshop.html)　·　[18 个专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)

**9 章 · 12 个条目 · 12 道分项练习与对应解法 · 1 道改错挑战 · 1 项综合验收**

## 按技术从头看

先看讲解中的例子，做篇末情境题，对照三种说法的理由。再合上答案自己改一个条件，到配套实作对照源码。

**01　Express、Koa 与 hapi 共用一份 HTTP 契约**

[Node.js Web 框架](learn/node-web.md)　·　[Express.js](learn/express.md)　·　[Koa.js](learn/koa.md)　·　[hapi](learn/hapi.md)

**02　NestJS 把路径、数据转换与库存服务放进模块**

[NestJS](learn/nestjs.md)

**03　Sails 用显式路由把请求送入独立 Action**

[Sails.js](learn/sails.md)

**04　Total.js 在启动期安装路由，在请求期返回数据**

[Total.js](learn/totaljs.md)

**05　Socket.IO 两个窗口共享一本书的库存变化**

[Socket.IO](learn/socketio.md)

**06　Meteor 由服务器发布数据，让两个客户端自动同步**

[Meteor.js](learn/meteor.md)

**07　Prisma 从 schema 生成客户端，验证借阅与回滚**

[Prisma ORM](learn/prisma.md)

**08　TypeORM 用一个事务把书从 A 架移到 B 架**

[TypeORM](learn/typeorm.md)

**09　Sequelize 用 PostgreSQL 验证两张表一起回滚**

[Sequelize](learn/sequelize.md)

## 第一次动手

从仓库下载 ZIP 并解压。准备 Node.js 24 与 npm，进入 [practice/01-handlers](practice/01-handlers/README.md)。

`npm install`，再执行 `npm test`

**通过条件**　Express、Koa 和 hapi 都能区分有货、零库存和书目不存在。

## 改错挑战

**[查不到书、刚好零本、上游暂时不可用，页面如何区分](practice/challenge/README.md)**　实现只读库存接口，用真实 HTTP 请求检查状态码、方法限制和 JSON 内容。

在 `practice/challenge` 中先运行检查，观察失败再改代码。初始版本故意保留问题。Node.js 24。已验证初始实现触发失败，参考实现通过同一套 7 项检查。

## 用同一组请求验收不同服务框架与数据访问方式

各章以对应的章节文件夹为工作目录。先预测结果，再运行示例。完成章末的改写任务后，用下方综合练习检验自己能否脱离原代码。

| 章节 | 完成时能验证什么 | 验证范围 |
| --- | --- | --- |
| [01　Express、Koa 与 hapi 共用一份 HTTP 契约](practice/01-handlers/README.md) | 能在三种请求生命周期中定位参数、运行共享逻辑、设置头和状态码，用一套测试验收。 | 实测 |
| [02　NestJS 把路径、数据转换与库存服务放进模块](practice/02-nest/README.md) | 沿着 Module → Controller → Provider 找到具体实现，解释为何把参数写成 number 还不够。 | 实测 |
| [03　Sails 用显式路由把请求送入独立 Action](practice/03-sails/README.md) | 看懂配置、路由和动作文件之间的对应关系，能限制自动生成的入口。 | 实测 |
| [04　Total.js 在启动期安装路由，在请求期返回数据](practice/04-total/README.md) | 在常规控制器目录创建一条 GET 路由，把框架提供的控制器参数映射到业务查询。 | 实测 |
| [05　Socket.IO 两个窗口共享一本书的库存变化](practice/05-socket/README.md) | 让发送者得到操作结果，观察者收到同一份新状态，并在重连后恢复当前库存。 | 实测 |
| [06　Meteor 由服务器发布数据，让两个客户端自动同步](practice/06-meteor/README.md) | 分开编写共享集合、服务端发布和业务方法，观察一次扣减如何反映到另一个窗口。 | 实测 |
| [07　Prisma 从 schema 生成客户端，验证借阅与回滚](practice/07-prisma/README.md) | 从模型建立两张关联表，用一次交互式事务保证库存变更与借阅记录成对出现。 | 实测 |
| [08　TypeORM 用一个事务把书从 A 架移到 B 架](practice/08-typeorm/README.md) | 掌握实体定义、DataSource 生命周期、Repository 与事务专用管理器。 | 实测 |
| [09　Sequelize 用 PostgreSQL 验证两张表一起回滚](practice/09-sequelize/README.md) | 创建模型与关联，让一次借阅同时更新库存与写记录，再主动抛异常确认两者都能撤销。 | 实测 |

## 独立验收

从一种 HTTP 框架、一种实时方案和一种数据访问方案中各挑一个，做出一套「借到最后一本」流程。新库初始 1 本，两页同时尝试借，只有一次成功。失败者收到冲突或明确的业务错误。关闭浏览器再打开看到 0。

<details>
<summary>验收清单</summary>

先独立验证数据库条件扣减和事务内写记录。查询能区分未知书号与库存 0。HTTP 入口校验参数，提交成功后再通知观察者。让第二个页面暂时离线，重新进入时通过最新快照恢复。即使推送丢失，重新查库仍为库存 0、借阅记录 1。若目标是重试不重复扣减，再用唯一的操作编号测试重复提交。保留至少一条失败回滚的自动测试。

</details>

## 怎样核对

每章开头注明实际验证的环境和边界。章内可展开概念回顾和原始资料。示例使用练习数据，真实系统还需根据版本、权限、容量与部署环境核对。

**离线复习**　解压后打开 `workshop.html`，点「入门 → 动手改代码」试运行简单的网页。可以在代码旁查语法、选择情境题答案并查看理由、在本机记录进度。首次装依赖和查阅外部资料可能需要网络。

## 接着练

[03　查询、推送与远程调用](https://github.com/BuiltByChance/api-communication-practice)　·　[12　关系型、文档型与分布式数据库](https://github.com/BuiltByChance/data-systems-review)

[跨专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)　·　[双窗口综合项目](https://github.com/BuiltByChance/web-protocols-review/blob/main/practice/project/README.md)
