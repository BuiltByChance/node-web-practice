# 改错挑战 · 查不到书、刚好零本、上游暂时不可用，页面如何区分

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)

**目标**　实现只读库存接口，用真实 HTTP 请求检查状态码、方法限制和 JSON 内容。

**实测**　Node.js 24。已验证初始实现触发失败，参考实现通过同一套 7 项检查。

## 先复现失败

工作目录 `practice/challenge`。运行环境为 Node.js 24，无需 npm 安装。初始文件特意保留了问题，第一次出现失败属于预期。只改 [work.cjs](work.cjs)，保留 [检查程序](check.cjs) 作为对照。

真实书号 17 的库存为 0，未知书号没有记录，另一本由于下游出错暂时查不到库存。三个场景都被前端显示为「无此书」。检查程序临时开启仅本机可访问的 HTTP 服务，请求完成后主动关闭，不需要数据库。

```sh
node check.cjs
```

修好后用 `node check.cjs --answer` 对照。

## 写下预测后再改

1. 函数接收异步 `lookup(id)` 并返回请求处理器。查到时结果是非负整数，未知书号返回 null，暂时故障通过抛错表示。
2. 识别 `/books/正整数`，忽略查询参数。不符合这个路径返回 404 和 `{error:'missing'}`。路径正确但方法不是 GET，返回 405，设置 `Allow: GET` 和 `{error:'method'}`。以上不得调用仓库。
3. 给查到的书返回 200 与 `{id,stock}`，id 保持字符串。查无记录返回相同的 404 结构，抛错返回 503 与 `{error:'unavailable'}`。每次只完成一份 JSON 响应，正文不含内部异常。

**[work.cjs](work.cjs)**

```js
module.exports = function handler(lookup) {
  return async (req,res) => {
    const id = req.url.split('/').at(-1);
    let stock;
    try { stock = await lookup(id); }
    catch { stock = null; }
    res.writeHead(stock ? 200 : 404,{'Content-Type':'application/json'});
    res.end(JSON.stringify(stock ? {id,stock} : {error:'missing'}));
  };
};
```

## 对照答案

<details>
<summary>先尝试自己修好，再展开看原因和参考代码</summary>

先解析 pathname，再匹配路由。显式判断 null 才能保住合法的零值。每个提前结束的分支都返回，防止后续代码第二次写头。练习中的仓库契约把异常限定为暂时不可用。生产环境需要按具体错误类别做转换并在服务端保留适当诊断。

**[answer.cjs](answer.cjs)**

```js
module.exports = function handler(lookup) {
  return async (req,res) => {
    const send = (status,body) => {
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    };
    const path = new URL(req.url,'http://127.0.0.1').pathname;
    const match = /^\/books\/([1-9]\d*)$/.exec(path);
    if (!match) return send(404,{error:'missing'});
    if (req.method !== 'GET') {
      res.setHeader('Allow','GET');
      return send(405,{error:'method'});
    }
    const id = match[1];
    let stock;
    try { stock = await lookup(id); }
    catch { return send(503,{error:'unavailable'}); }
    if (stock === null) return send(404,{error:'missing'});
    return send(200,{id,stock});
  };
};
```

</details>

## 再加一条测试

为不存在的书增加一次带查询参数的访问，检查仓库只调用一次。接到第一章任选一个框架后复用这些黑盒请求。框架可能自动支持 HEAD，若 API 允许该方法，应同时相应更新契约与 Allow。

[Node HTTP](https://nodejs.org/api/http.html)　·　[405 与 Allow](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405)

**回到对应章节**　[01-handlers](../01-handlers/README.md)　·　[02-nest](../02-nest/README.md)　·　[07-prisma](../07-prisma/README.md)

---

**全部文件**　[answer.cjs](answer.cjs)　·　[check.cjs](check.cjs)　·　[work.cjs](work.cjs)

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)
