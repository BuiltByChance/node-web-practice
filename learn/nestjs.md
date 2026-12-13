# NestJS 从一条 GET 路由拆出控制器、提供者和模块

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-nest/README.md)　·　[独立练习](../practice/02-nest/README.md#try-b0406)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[TypeScript 类型、联合、泛型与可选值](basics/types.md)　·　[Node.js 进程、Map、require 与导出](basics/node-data.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[Express.js](express.md)　·　[TypeScript](https://github.com/BuiltByChance/frontend-engineering-review/blob/main/learn/typescript.md)

先记住问题。一张 Map 用数字 1 做键，浏览器地址却只能传来文字 '1'。我在参数旁标了 `: number`，它会自动变成数字吗？这次把同一个请求送三次，分别观察没有转换、有转换、查不到数据的结果。

## 先让 TypeScript 程序运行起来

在 `practice/02-nest` 的练习副本中用 Node.js 24 执行 `npm install` 和 `npm test`。确认原版通过，打开 package.json。`npm run build` 会调用 tsc，把 src 中的 TypeScript 源码转换成 dist 中的 JavaScript。`npm start` 在这里运行 `node dist/main.js`。改动 .ts 后每次都要重新构建并启动。

打开 tsconfig.json。`outDir` 指定生成位置，experimentalDecorators 与 emitDecoratorMetadata 为本项目的装饰器及运行时类型信息提供支持。装饰器是写在类、方法或参数前的 `@…` 说明，框架根据这些说明安排工作。类型检查和运行时转换则是两件事。

## 第一轮，只用一个控制器

练习副本先保留 src/books.ts 不动，另存一份 src/main.ts 的原文到 src 以外。把 src/main.ts 暂时全部改成下面的内容。

```ts
import 'reflect-metadata';
import { Controller, Get, Module, Param } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

@Controller('books')
class Tiny {
  @Get(':id')
  show(@Param('id') id: number) {
    const stock = new Map([[1, 2], [2, 0]]);
    return { id, kind: typeof id, known: stock.has(id) };
  }
}

@Module({ controllers: [Tiny] })
class TinyModule {}

async function run() {
  const app = await NestFactory.create(TinyModule);
  await app.listen(8402, '127.0.0.1');
}

run().catch(error => console.error(error));
```

这轮只运行 `npm run build` 和 `npm start`。浏览器打开 `http://127.0.0.1:8402/books/1`，你会看到 `{"id":"1","kind":"string","known":false}`。按 Ctrl+C 停止。这里即使原来那份 npm test 通过，也无法说明新入口有效，因为测试代码明确启动的是原来的 AppModule。

从文件底部读。run 是异步函数，调用后创建应用、等待监听成功。NestFactory 以 TinyModule 为起点查找登记的内容。`@Module({ controllers: [Tiny] })` 接收一个配置对象，其中 controllers 是控制器列表，里面放的是类 Tiny。类上的 books 与方法上的 :id 拼出实际路径。`@Param('id')` 要求从请求中取这个参数。

为什么 known 为 false？TypeScript 的 `id: number` 描述你希望程序收到的类型。这里没有安排把请求路径中的字符转成数字。Map 的键是整数，查到的 id 实际是文字，类型不一致所以失败。

## 第二轮，专门加上转换

将从 @nestjs/common 导入的清单增加 ParseIntPipe，把方法第一行改成下面这一行。其他部分保持不变。

```ts
show(@Param('id', ParseIntPipe) id: number) {
```

重新构建启动，访问 /books/1，结果中 kind 变为 number，known 为 true。访问 /books/abc，框架返回 400。Pipe 可理解为在方法调用前处理输入的一步，它要么交给方法一个转换后的值，要么提前拒绝。访问 /books/9，这个教学版只报告 known 为 false，状态仍为 200，因为我们还没有决定不存在时如何返回错误。

## 第三轮，把查询从控制器移到一个单独的类

恢复原有 main.ts 并打开 books.ts。这个项目把协议处理和业务查询拆开了。顺着下列关系读源码。

| 角色 | 主要语法 | 本例的工作 |
| --- | --- | --- |
| 模块 AppModule | `@Module({controllers: […], providers: […]})` | 声明本区域能创建和使用哪些组件 |
| 提供者 Inventory | `@Injectable()` 和 providers 登记 | 保存库存，按数字书号查询 |
| 控制器 BooksController | `@Controller('books')`、@Get | 取输入，调用查询对象并返回结果 |
| 管道 ParseIntPipe | 放在 @Param 的第二个位置 | 处理运行时的字符串到整数转换 |

`constructor(private readonly inventory: Inventory) {}` 是 TypeScript 的参数属性写法。它在接收一个 Inventory 对象的同时，把它保存成实例字段。private 限制类外直接访问，readonly 限制再次赋值，不会自动冻结里面的 Map。这里由 Nest 提供这个对象，称为构造器依赖注入。若模块没登记 Inventory，也没有从其他模块获得它，创建控制器时就可能报告无法解析依赖。

`this.books.get(id)!` 末尾的叹号是 TypeScript 非空断言，向编译器表示此处值不会是 null 或 undefined。它不会在运行时替你检查。真正的检查来自之前的 `if (!this.books.has(id)) throw new NotFoundException('missing')`。开头的叹号才是运行时的逻辑取反。返回之前 String(id) 将书号统一变回接口约定的文字。

重新运行 `npm test` 和 `npm start`。此时 /books/2 是 200 余 0，/books/abc 是 400，/books/9 是 404。前两轮已经让你看到每个行为分别来自哪一步。

<details>
<summary>独立拆模块　让 Inventory 由 CatalogModule 提供，AppModule 只使用它</summary>

把 books.ts 最后原来的 AppModule 声明和装饰器换成下列内容，其他类保持不变。再次运行 npm test。

```ts
@Module({ providers: [Inventory], exports: [Inventory] })
export class CatalogModule {}

@Module({ imports: [CatalogModule], controllers: [BooksController] })
export class AppModule {}
```

Nest 的 providers 表示本模块提供哪些对象，exports 允许其他模块使用，imports 引入提供这些能力的模块。这里的 exports 和文件最左边的 TypeScript export 分属两个机制。去掉模块内的 exports，保留 TypeScript export，试着运行应能看到依赖解析错误。恢复后确认测试通过，避免又在 AppModule 重复登记 Inventory。

</details>

[第一步与默认 HTTP 适配器](https://docs.nestjs.com/first-steps)　·　[控制器](https://docs.nestjs.com/controllers)　·　[转换管道](https://docs.nestjs.com/pipes)　·　[模块导入导出](https://docs.nestjs.com/modules)

## 换个情况，自己判断

NestJS 路径传来文字 '1'，Map 用数字 1 作键。没有自动转换配置，只写 id: number，为什么还是查不到？

- **A**　必须把所有书号都换成数组下标查找
- **B**　Map 会把数字 1 自动改成字符串 '01'
- **C**　路径参数没有在运行时转成整数

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** TypeScript 标注帮助检查源码。路径中的字符串和 Map 的数字键不同，可用 ParseIntPipe 在运行时解析。

**如果你选了 A**　这里按键查询恰好适用。修正入口处的值类型即可继续用 Map。

**如果你选了 B**　Map 保留放进去的键类型，无法靠补零解决类型不一致。

</details>

---

**继续动手**　[NestJS 把路径、数据转换与库存服务放进模块](../practice/02-nest/README.md)　·　[独立完成一道变式](../practice/02-nest/README.md#try-b0406)

**原始资料**　[docs.nestjs.com · 1](https://docs.nestjs.com/providers)　·　[docs.nestjs.com · 2](https://docs.nestjs.com/modules)

[← hapi](hapi.md)　·　[专题目录](README.md)　·　[Sails.js →](sails.md)
