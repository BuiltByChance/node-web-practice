# Node.js 服务与数据访问 · 从头学

[专题首页](../README.md)　·　[从保存文件开始](basics/README.md)　·　[查语法](basics/symbols.md)　·　[逐步看](walk.md)　·　[按词找练习](../practice/index.md)　·　[闭卷自测](../practice/quiz.md)

先让一个地址能返回一本书，再把查找、校验、错误和保存拆开，观察不同 Node.js 框架在哪一步接手。

## 先完成一件小事　写一个能返回书名的网址

[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md) → [Node.js、npm、模块和 import](basics/modules.md) → [Node.js 进程、Map、require 与导出](basics/node-data.md) → [Node.js Web 框架](node-web.md) → [Express.js](express.md)

用两个书号分别得到 200 和 404，再把检查逻辑放到正确的位置。

## 逐篇学习

第一次读代码，先按 [基础课目录](basics/README.md) 选择要补的写法。每篇开头给出本篇会用到的基础。遇到长程序先跟一组明确输入，看执行到哪一行时结果发生变化。每篇结尾有一道情境题，先选答案，再展开三种说法的理由，最后独立修改配套程序。

| 顺序 | 这篇解决什么问题 | 动手 |
| ---: | --- | --- |
| 01 | [Node.js Web 框架把普通函数接到了哪里](node-web.md) | [实作 01](../practice/01-handlers/README.md#learn-b0401) · [自己试](../practice/01-handlers/README.md#try-b0401) |
| 02 | [Express 一条请求怎样依次经过 use、get 和 json](express.md) | [实作 01](../practice/01-handlers/README.md#learn-b0402) · [自己试](../practice/01-handlers/README.md#try-b0402) |
| 03 | [Koa 的 await next() 为什么能让外层代码最后执行](koa.md) | [实作 01](../practice/01-handlers/README.md#learn-b0403) · [自己试](../practice/01-handlers/README.md#try-b0403) |
| 04 | [hapi 把一条路由写成对象，先不开端口也能测试](hapi.md) | [实作 01](../practice/01-handlers/README.md#learn-b0409) · [自己试](../practice/01-handlers/README.md#try-b0409) |
| 05 | [NestJS 从一条 GET 路由拆出控制器、提供者和模块](nestjs.md) | [实作 02](../practice/02-nest/README.md#learn-b0406) · [自己试](../practice/02-nest/README.md#try-b0406) |
| 06 | [Sails.js 从 config 路由追到对应文件，自己再添一个动作](sails.md) | [实作 03](../practice/03-sails/README.md#learn-b0407) · [自己试](../practice/03-sails/README.md#try-b0407) |
| 07 | [Total.js 5 中的 install 和 show 分别什么时候运行](totaljs.md) | [实作 04](../practice/04-total/README.md#learn-b0408) · [自己试](../practice/04-total/README.md#try-b0408) |
| 08 | [Socket.IO 用两个窗口分清“这次借成了吗”和“现在还有几本”](socketio.md) | [实作 05](../practice/05-socket/README.md#learn-b0405) · [自己试](../practice/05-socket/README.md#try-b0405) |
| 09 | [Meteor 为什么另一个窗口没点按钮，库存文字却自动变了](meteor.md) | [实作 06](../practice/06-meteor/README.md#learn-b0404) · [自己试](../practice/06-meteor/README.md#try-b0404) |
| 10 | [Prisma 从模型文件生成查书工具，再用事务留下正确的借阅记录](prisma.md) | [实作 07](../practice/07-prisma/README.md#learn-b0705) · [自己试](../practice/07-prisma/README.md#try-b0705) |
| 11 | [TypeORM 把一本书从 A 架挪到 B 架，B 不存在时怎样撤销](typeorm.md) | [实作 08](../practice/08-typeorm/README.md#learn-b0706) · [自己试](../practice/08-typeorm/README.md#try-b0706) |
| 12 | [Sequelize 为什么改了数据库还要 reload，怎样让扣书和登记一起撤销](sequelize.md) | [实作 09](../practice/09-sequelize/README.md#learn-b0707) · [自己试](../practice/09-sequelize/README.md#try-b0707) |

---

[专题首页](../README.md)　·　[从保存文件开始](basics/README.md)　·　[查语法](basics/symbols.md)　·　[逐步看](walk.md)　·　[按词找练习](../practice/index.md)　·　[闭卷自测](../practice/quiz.md)
