# 05　Socket.IO 两个窗口共享一本书的库存变化

[← 上一章](../04-total/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-meteor/README.md)

**验收目标**　让发送者得到操作结果，观察者收到同一份新状态，并在重连后恢复当前库存。

**实测**　Socket.IO 4.8 的服务端、Node 客户端与 Chrome 双标签页。验证确认、房间广播、断开后重订阅及库存不足

<details>
<summary>本章文件 · 5 份</summary>

- [check.js](check.js)
- [index.html](index.html)
- [package.json](package.json)
- [server.js](server.js)
- [stock.js](stock.js)

</details>

<a id="learn-b0405"></a>

**先读懂这一步**　[Socket.IO](../../learn/socketio.md)

<details>
<summary>先修回顾与原始资料 · Socket.IO</summary>

**Socket.IO**　在客户端和服务端之间提供双向事件通信，可使用 WebSocket 等传输方式，另有事件封装和重连逻辑。可与普通 HTTP 路由配合使用。

[socket.io · 1](https://socket.io/docs/v4/)　·　[socket.io · 2](https://socket.io/docs/v4/delivery-guarantees/)　·　[独立练习](#try-b0405)

</details>

执行 `npm install`、`npm test`、`npm start`。在两个标签页 A、B 打开 `http://127.0.0.1:8405/`。各自应显示余 2 本、版本 0。A 借一本，两页都变为 1、版本 1，只有 A 收到自己的成功提示。关掉 B，A 再借一本。重开 B 得到 0、版本 2，再借提示 empty。

## 一条指令和一条通知

**[stock.js](stock.js)**

```js
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {Server} from 'socket.io';
import {once} from 'node:events';

export async function start(port=0){
  const page=readFileSync(new URL('index.html',import.meta.url));
  const http=createServer((req,res)=>{
    if(req.url!=='/'){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    res.end(page);
  });
  const io=new Server(http);
  let state={left:2,version:0};
  io.on('connection',socket=>{
    socket.on('watch',(id,reply)=>{
      if(typeof reply!=='function')return;
      if(id!=='1')return reply({ok:false,error:'missing'});
      socket.join('book:1');
      reply({ok:true,state});
    });
    socket.on('borrow',reply=>{
      if(typeof reply!=='function')return;
      if(!socket.rooms.has('book:1'))return reply({ok:false,error:'watch first'});
      if(!state.left)return reply({ok:false,error:'empty'});
      state={left:state.left-1,version:state.version+1};
      io.to('book:1').emit('stock',state);
      reply({ok:true,state});
    });
  });
  http.listen(port,'127.0.0.1');
  await once(http,'listening');
  return {url:'http://127.0.0.1:'+http.address().port,
          close:()=>new Promise(resolve=>io.close(resolve))};
}
```

连接建立后，服务端为每个 socket 绑定监听。watch 校验目标后让连接加入 book:1，确认回调返回最新快照。borrow 校验订阅和库存，执行一次更新后，房间广播 stock 给所有观察者，再把操作结果交给发起者。房间只是连接分组。真实服务需要独立认证、逐操作授权、持久化与跨进程协调，不能凭加入房间即授予业务权限。

Socket.IO 有自己的事件和确认协议，也能使用多种底层传输。标准 WebSocket 客户端不能直接把它当普通文本协议。打开 Network，观察握手、可能的轮询与 WebSocket 升级。这里浏览器客户端库由同一服务提供。

**[index.html](index.html)**

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>库存通知</title><h1>一号书架</h1>
<p id="state">正在连接</p><button disabled>借一本</button><output></output>
<script src="/socket.io/socket.io.js"></script>
<script>
const socket=io();
const btn=document.querySelector('button');
const note=document.querySelector('output');
let version=-1;
function render(s){
  if(s.version<version)return;
  version=s.version;
  document.querySelector('#state').textContent='余 '+s.left+' 本 · v'+version;
}
socket.on('stock',render);
socket.on('disconnect',()=>{btn.disabled=true;note.textContent='已离线'});
socket.on('connect',async()=>{
  try{
    const r=await socket.timeout(3000).emitWithAck('watch','1');
    if(!r.ok)throw Error(r.error);
    version=-1;
    render(r.state);note.textContent='';btn.disabled=false;
  }catch{note.textContent='订阅失败，请刷新'}
});
btn.onclick=async()=>{
  btn.disabled=true;
  try{
    const r=await socket.timeout(3000).emitWithAck('borrow');
    note.textContent=r.ok?'借阅成功':r.error;
    btn.disabled=!socket.connected;
  }catch{note.textContent='结果未知，请刷新核对'}
};
</script></html>
```

## 重连和超时不能混淆

每次 connect 都重发 watch，补回断线期错过的最终状态。stock 监听器只注册一次，避免每次重连增加一份。当前页面用版本号拒绝较旧通知。本章在单一内存进程和默认房间适配器内演示，服务器重启会重置版本与库存，重新订阅需要接受新快照。

emitWithAck 搭配 timeout 给请求设置等待上限。超时只能说明发起者没有按时取得确认，扣减可能已经完成。若直接重发不带唯一编号的借阅，可能扣两次。需要可靠重试时，给操作分配持久请求 ID，由服务器在同一事务内判断是否已处理。若要求补齐每一条事件，需要持久事件记录和游标。

**[check.js](check.js)**

```js
import test from 'node:test';
import {strict as assert} from 'node:assert';
import {once} from 'node:events';
import {io} from 'socket.io-client';
import {start} from './stock.js';

test('two subscribers and a returning client',{timeout:15000},async t=>{
  const s=await start();
  const a=io(s.url,{forceNew:true});
  const b=io(s.url,{forceNew:true});
  t.after(async()=>{a.close();b.close();await s.close()});
  const send=(c,...args)=>c.timeout(3000).emitWithAck(...args);
  assert.equal((await send(a,'borrow')).error,'watch first');
  assert.equal((await send(a,'watch','1')).state.left,2);
  await send(b,'watch','1');
  const next=once(b,'stock');
  await send(a,'borrow');
  assert.deepEqual((await next)[0],{left:1,version:1});
  b.disconnect();
  assert.equal((await send(a,'borrow')).state.left,0);
  b.connect();
  assert.deepEqual((await send(b,'watch','1')).state,{left:0,version:2});
  assert.equal((await send(b,'borrow')).error,'empty');
});
```

## 自己加入第二本书

让 A 只看第一本，B 只看第二本。操作第一本时 B 不应更新。再让 B 切到第一本并取得正确余额。

<details>
<summary>设计检查</summary>

用 Map 按书号保存状态和版本。watch 校验新书号，离开旧房间，再加入新房间并返回快照。服务器记录当前书号，通知包含 id。页面只接受当前订阅对应的信息，切换时重置该书的版本基线。测试先对两个房间分别记录事件，再切换、重连，确认没有遗留的旧房间通知。

</details>

[事件与确认](https://socket.io/docs/v4/emitting-events/) · [房间](https://socket.io/docs/v4/rooms/) · [交付保证](https://socket.io/docs/v4/delivery-guarantees/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0405"></a>

### Socket.IO

在 Socket.IO 连接未 watch 前借阅，成功 watch 后再借一次。另开一个观察页面并重连。

<details>
<summary>核对做法与结果</summary>

未加入对应房间应收到 watch first。加入后发送者得到 ack，观察者收到 stock，两者同一版本。重连重新订阅并读快照。ack 超时不能单独证明扣减失败。

[回看讲解](#learn-b0405)

</details>

---

[← 上一章](../04-total/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-meteor/README.md)
