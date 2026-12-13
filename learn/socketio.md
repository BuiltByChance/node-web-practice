# Socket.IO 用两个窗口分清“这次借成了吗”和“现在还有几本”

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/05-socket/README.md)　·　[独立练习](../practice/05-socket/README.md#try-b0405)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[Node.js Web 框架](node-web.md)　·　[实时通信](https://github.com/BuiltByChance/api-communication-practice/blob/main/learn/real-time.md)

A 和 B 在看同一本书。A 点「借一本」，A 想知道自己的操作有没有成功，B 没有点击，却也想及时看到新的库存。这是两种不同的信息。Socket.IO 提供有名字的事件、确认回调和按组发送，适合把这两件事分开。

先认识事件。你可以给一条消息取名字，比如 watch、borrow、stock。`on` 表示以后收到这个名字的消息要做什么，`emit` 表示发出一条消息。双方需要事先约定名字和数据。Socket.IO 有自己的通信协议，底层可以使用 WebSocket 等传输方式。原生 WebSocket 客户端不能只靠同一个地址就直接听懂 Socket.IO 的事件。

## 先在服务端与一个脚本之间做问答

在 `practice/05-socket` 的副本用 Node.js 24 运行 `npm install`。新建 `hello.js` 并执行 `node hello.js`。这里用一个进程同时创建服务器和客户端，它们仍通过本机网络连接。

```js
import { Server } from 'socket.io';
import { io as connect } from 'socket.io-client';
import { once } from 'node:events';
import { createServer } from 'node:http';

const http = createServer();
const io = new Server(http);

io.on('connection', socket => {
  socket.on('ask', (id, reply) => {
    reply({ id, stock: 2 });
  });
});

http.listen(0, '127.0.0.1');
await once(http, 'listening');
const client = connect('http://127.0.0.1:' + http.address().port);
try {
  const data = await client.timeout(3000).emitWithAck('ask', '1');
  console.log(data);
} finally {
  client.close();
  io.close();
}
```

Server 是服务端的类。客户端库也有一个名叫 io 的导出，此处用 as 将它在本文件改叫 connect。createServer 准备 HTTP 服务器，new Server 将 Socket.IO 接在上面。`listen(0, …)` 用 0 让系统分配空闲端口。`once(http, 'listening')` 返回一个等到监听成功时完成的 Promise。

客户连接后，服务端的 connection 回调得到代表这一条连接的 socket。它为这条连接登记 ask 事件。客户端发送事件名 ask 和参数文字 1，并要求得到确认。服务器接到的第二个参数 reply 是一个用于回复这次请求的函数。调用它后，客户端的 await 得到包含 id 和 stock 的对象。它只回答这次提问。这里所有书号都答 2，只用于观察通信。

timeout 的 3000 是等待确认的毫秒上限。最后在 finally 关闭连接和服务器，否则脚本可能保持运行。把 ask 监听里的 reply 暂时改成只打印 id，重新运行，等待超时会报错。这只能说明确认没按时到达，不能推断服务端一定没做事。

## 再把场景放进两个真实网页

现在运行配套的 `npm test`，再运行 `node server.js`，打开两个浏览器窗口，都访问 `http://127.0.0.1:8405/`。把 A、B 并排放。初始应为「余 2 本 · v0」。打开 stock.js 和 index.html，按这个顺序找代码。

| 时刻 | 谁发什么 | 谁得到什么 |
| --- | --- | --- |
| A 和 B 刚连接 | 各自发 watch 和书号 '1' | 各自收到当前快照，加入同一房间 |
| A 点击借一本 | A 发 borrow | 服务器把 2 改为 1，版本 0 变 1 |
| 服务器发送 stock | 发送给房间 book:1 | A 和 B 都获得新库存 1 |
| 服务器回复 borrow | 用此次的 reply | A 显示借阅成功，B 没有借阅成功提示 |
| B 关闭，A 再借 | 只剩 A 在线 | 服务器库存 0、版本 2 |
| B 重新打开 | 再发 watch | 接收当下快照 0，不依赖补齐之前的每条消息 |

`socket.join('book:1')` 将这个连接放进一组，称为房间。`io.to('book:1').emit('stock', state)` 给这一组在线连接发消息。名字里的冒号只是房间名的一部分。`reply({ok:true,state})` 是给触发操作的那条请求回复。代码对未加入房间或库存为 0 的情况提前返回错误。这个房间用于分组，没有提供真实用户身份校验。

## 为什么还要写 version

`state = {left: state.left - 1, version: state.version + 1}` 同时生成新的余量与版本号。版本记录变更顺序。浏览器的 render 会丢弃比已显示版本更旧的快照。它用完整状态覆盖显示，因此同一版本重复出现不会再多扣一次。每次连接建立后重新 watch，可以读取当前数据。单进程示例重启后值会从头开始，版本也不是跨进程持久的。

Socket.IO 保证到达的消息按发送顺序交付，但默认的交付语义并不承诺掉线期间每条事件都能补到。重新读取快照很适合「现在有几本」，若要保存「每个人何时借过」，还要持久化业务记录。

<details>
<summary>练习　A 刚点完就断网，没有收到确认。为什么不能自动再借一次？</summary>

可能服务器尚未接到消息，也可能已经扣减但确认在路上丢了。再次发送同一业务动作可能扣两本。当前小项目选择提示结果未知，让读者刷新核对库存。更完善的系统会给一次借阅分配独立请求标识，服务端识别重复操作并能查回该次结果。仅靠库存变少也不能确定一定是 A 借走，因为 B 也能借。

</details>

[发事件与确认](https://socket.io/docs/v4/emitting-events/)　·　[房间](https://socket.io/docs/v4/rooms/)　·　[交付保证](https://socket.io/docs/v4/delivery-guarantees/)

## 换个情况，自己判断

A 和 B 在线看同一本书。A 点击借阅后只给 A 发确认回调，B 的页面仍显示旧库存。怎样同时满足两人的需要？

- **A**　单独确认给 A，另向相关连接发库存
- **B**　让 B 在收到 A 的新库存时也发一次借阅请求
- **C**　只把确认回调里的数据写得更完整

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 一次操作的答复和共享状态的变化有不同的接收者。B 需要能收到并处理第二类事件。

**如果你选了 B**　B 只需要更新显示。再次借阅会导致一次额外的业务操作。

**如果你选了 C**　确认仍然只返回这次调用的一方。增加字段不会让 B 自动收到事件。

</details>

---

**继续动手**　[Socket.IO 两个窗口共享一本书的库存变化](../practice/05-socket/README.md)　·　[独立完成一道变式](../practice/05-socket/README.md#try-b0405)

**原始资料**　[socket.io · 1](https://socket.io/docs/v4/)　·　[socket.io · 2](https://socket.io/docs/v4/delivery-guarantees/)

[← Total.js](totaljs.md)　·　[专题目录](README.md)　·　[Meteor.js →](meteor.md)
