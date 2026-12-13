# 02　NestJS 把路径、数据转换与库存服务放进模块

[← 上一章](../01-handlers/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-sails/README.md)

**验收目标**　沿着 Module → Controller → Provider 找到具体实现，解释为何把参数写成 number 还不够。

**实测**　NestJS 11 和 TypeScript 5，编译并测试容器取值、有效数字、无效参数和不存在的图书

<details>
<summary>本章文件 · 5 份</summary>

- [package.json](package.json)
- [src/books.ts](src/books.ts)
- [src/check.ts](src/check.ts)
- [src/main.ts](src/main.ts)
- [tsconfig.json](tsconfig.json)

</details>

<a id="learn-b0406"></a>

**先读懂这一步**　[NestJS](../../learn/nestjs.md)

<details>
<summary>先修回顾与原始资料 · NestJS</summary>

**NestJS（Nest.js）**　通过模块组织控制器与提供者。控制器处理路由，服务和仓库等对象作为提供者注册，依赖注入机制负责把它们传给使用方。

[docs.nestjs.com · 1](https://docs.nestjs.com/providers)　·　[docs.nestjs.com · 2](https://docs.nestjs.com/modules)　·　[独立练习](#try-b0406)

</details>

使用 Node.js 24。执行 `npm install`、`npm test`、`npm start`。test 会先调用 tsc，单独调试时可先 `npm run build`。分别访问 `http://127.0.0.1:8402/books/2`、`/books/abc`、`/books/9`，预期库存 0、400 与 404。修改 TS 后要先重新编译，再启动 JS。

**[tsconfig.json](tsconfig.json)**

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2022",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": [
    "src/*.ts"
  ]
}
```
**[src/books.ts](src/books.ts)**

```ts
import {Controller,Get,Injectable,Module,NotFoundException,Param,ParseIntPipe} from '@nestjs/common';

@Injectable()
export class Inventory {
  private readonly books=new Map([[1,2],[2,0]]);
  read(id:number){
    if(!this.books.has(id))throw new NotFoundException('missing');
    return {id:String(id),stock:this.books.get(id)!};
  }
}

@Controller('books')
export class BooksController {
  constructor(private readonly inventory: Inventory){}
  @Get(':id')
  show(@Param('id', ParseIntPipe) id:number){
    return this.inventory.read(id);
  }
}

@Module({controllers:[BooksController],providers:[Inventory]})
export class AppModule {}
```
**[src/main.ts](src/main.ts)**

```ts
import 'reflect-metadata';
import {NestFactory} from '@nestjs/core';
import {AppModule} from './books';

async function boot(){
  const app=await NestFactory.create(AppModule);
  await app.listen(Number(process.env.PORT || 8402),'127.0.0.1');
}
boot().catch(error=>{console.error(error.message);process.exitCode=1});
```

## 先读注册关系

装饰器与类型元数据让框架知道如何发现控制器并解析构造器参数。Inventory 在本模块的 providers 中，BooksController 在 controllers 中。NestFactory.create 读取模块图并创建应用，默认使用此处安装的 Express 适配器。若报依赖不可解析，查提供者是否注册、其他模块是否导出它以及当前模块是否导入。TypeScript 的纯接口在运行时不存在，用它作依赖要提供显式 token。

## 参数进入服务前发生了什么

@Param 读到的是 URL 信息，TypeScript 的 number 标注只参与编译检查。ParseIntPipe 对运行时输入执行转换和校验。abc 在进入方法前被拒绝。书号 9 是合法整数，进入服务后找不到才抛 NotFoundException。对照响应会发现框架内置错误体与上一章的 `{error:"missing"}` 不完全一样。若接口约定连字段也要求统一，需要显式返回定义好的异常体或接入统一异常过滤器。

**[src/check.ts](src/check.ts)**

```ts
import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import {NestFactory} from '@nestjs/core';
import {AppModule,Inventory} from './books';

test('provider and HTTP conversion',async t=>{
  const app=await NestFactory.create(AppModule,{logger:false});
  t.after(()=>app.close());
  assert.deepEqual(app.get(Inventory).read(1),{id:'1',stock:2});
  await app.listen(0,'127.0.0.1');
  const url=(await app.getUrl())+'/books/';
  const r=await fetch(url+'2');
  assert.deepEqual(await r.json(),{id:'2',stock:0});
  assert.equal((await fetch(url+'abc')).status,400);
  assert.equal((await fetch(url+'9')).status,404);
});
```

测试先从应用容器取 Inventory，验证纯业务结果，再开启本机临时端口。直接调 provider 无法验收参数管道，所以必须检查真实路由。结束时 app.close() 释放监听。先将 ParseIntPipe 暂时移除，观察字符串传入数字键的 Map 时哪些断言会变红。

## 独立题

新建 CatalogModule，把 Inventory 注册并导出，主模块只导入 CatalogModule 并保留控制器。如何确认没有悄悄产生两个库存实例？

<details>
<summary>检查点</summary>

CatalogModule 使用 `providers:[Inventory], exports:[Inventory]`，AppModule 使用 `imports:[CatalogModule]`，移除主模块原来的 providers 项。给 Inventory 增加仅用于测试的实例标识，检查同一应用里消费者拿到同一对象。若重复注册或改成请求级作用域，结论可能变化，业务状态不要无条件绑定在默认单例上。

</details>

[控制器](https://docs.nestjs.com/controllers) · [提供者](https://docs.nestjs.com/providers) · [类型转换管道](https://docs.nestjs.com/pipes) · [模块](https://docs.nestjs.com/modules)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-b0406"></a>

### NestJS（Nest.js）

把 NestJS 的 Inventory 挪入独立模块，再请求 /books/abc 与 /books/9。

<details>
<summary>核对做法与结果</summary>

新模块在 providers 注册并 exports，调用方 imports。ParseIntPipe 在进入服务前拒绝非数字参数，返回 400。合法整数找不到数据由服务抛出 404。TS 类型本身不转换 URL。

[回看讲解](#learn-b0406)

</details>

---

[← 上一章](../01-handlers/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-sails/README.md)
