# TypeScript 第一眼，冒号、问号、竖线与尖括号怎样读

[← 上一篇](node-data.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](sql.md)

[先猜结果，再一步步核对](../walk.md#walk-types)

当你看到 `function show(book: Book): string`，先试着读成一句话。「这个函数名叫 show，接收一本符合 Book 约定的书，应该交回一段文字。」TypeScript 能让我们在执行前描述值的形状，并让检查工具发现许多不相符的用法。下面全部例子都可以在 [TypeScript 官方练习页](https://www.typescriptlang.org/play) 中逐段接着写。左边放 TypeScript，查看检查提示和转换后的 JavaScript，再运行观察输出。只使用本课虚构数据。

## 先给一个变量写明类型

```ts
let count: number = 2;
const title: string = '小城';
const available: boolean = true;
console.log(title, count, available);
```

等号负责把值交给左边的名字，冒号在这里先说明名字可以接收什么类型。number 是数字，string 是文字，boolean 是真假值。临时加一行 `count = '2'`。单引号内的 2 是字符串，类型检查会指出问题。删掉错误行再继续。

如果写 `let price = 30`，工具从给出的值也能推断 price 可以接收数字，这叫类型推断。你不需要给每一个局部名字都重复写上类型。

## 同一个冒号，位置不同含义也不同

```ts
type Book = {
  title: string;
  price: number;
  note?: string;
};

const first: Book = { title: '小城', price: 30 };

function show(book: Book): string {
  const note = book.note ?? '还没写读后感';
  return book.title + ' / ' + note;
}
console.log(show(first));
```

- type 给一种类型取名字。花括号内列出要有的字段。这里的 `price: number` 表示要求价格是数字，没给任何书设定具体价格。
- `first: Book` 要求 first 满足刚才的约定。等号右边 `price: 30` 是 JavaScript 对象里的实际属性和值。
- `note?: string` 中一个问号标记字段可以不提供。访问缺失的 note 得到 undefined。`??` 左边若是 null 或 undefined 就使用右边的默认值。因此这里输出「小城 / 还没写读后感」。如果 note 明确写成空字符串，它会保留空字符串。
- 参数列表里的冒号说明 book 要接什么，圆括号后的冒号说明函数交回什么。若改成 `return 30`，工具会指出返回类型冲突。

## 一条竖线表示可以有几种结果

```ts
type SearchResult =
  | { ok: true; book: Book }
  | { ok: false; reason: string };

function message(result: SearchResult): string {
  if (result.ok) {
    return result.book.title;
  }
  return result.reason;
}
console.log(message({ ok: true, book: first }));
console.log(message({ ok: false, reason: '没有找到' }));
```

这是联合类型。竖线分开两种允许的形状。第一种 ok 只能取 true，才带 book。第二种 ok 只能取 false，才带 reason。判断 ok 后，工具就能缩小可能性，这叫类型收窄。若在 if 前直接读 result.book，失败那种结果根本没有 book。这是工具要提醒你的事。

## 两种方式表示一组书

```ts
const shelf: Book[] = [first];
const sameShelf: Array<Book> = shelf;

function firstOf<T>(items: T[]): T | undefined {
  return items[0];
}
console.log(firstOf(sameShelf)?.title);
console.log(firstOf([10, 20]));
console.log(firstOf<string>([]));
```

`Book[]` 和 `Array<Book>` 都表示每项都应符合 Book 的数组。尖括号把某种类型交给一个能重复使用的类型或函数。firstOf 后的 `<T>` 声明一个临时类型名 T，称为类型参数。它在这里表达「给我哪一种元素的数组，我就可能还给你哪一种元素」。这叫泛型。

第一次 T 根据输入推断成 Book，第二次是 number，第三次显式说 T 是 string。由于空数组可能取不到第一项，返回类型还允许 undefined。`?.title` 表示前面的结果若是 null 或 undefined 则停止并得到 undefined，否则继续取 title。以上依次输出小城、10、undefined。

## 再认识一个常见误会

```ts
const received: unknown = JSON.parse('{"price":"30"}');
if (typeof received === 'object' && received !== null && 'price' in received) {
  console.log(typeof received.price);
}
```

unknown 表示值虽然来了，暂时不能假设它的形状。typeof 检查运行时的类型。`&&` 要求左侧条件满足才接着检查右边。先排除 null，再问对象里有没有 price，最后看到 price 实际是 string。直接写 `received as Book` 只是向类型系统表达自己的判断，不会补上缺失的书名，也不会把字符串转换成数字。进入程序的外部数据仍需真正检查。

<details>
<summary>自己改　给 Book 增加可选的折扣金额。没给就按 0 处理，给出 0 也要保留它。</summary>

在类型中加 `discount?: number`。可用 `const finalPrice = first.price - (first.discount ?? 0)`。给 first 增加 `discount: 5` 后结果为 25。再试一个大于书价的值。类型正确也会出现负价，需要按实际业务补上范围检查。

</details>

[基本类型与函数](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)　·　[类型收窄](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)　·　[泛型](https://www.typescriptlang.org/docs/handbook/2/generics.html)

---

[先猜结果，再一步步核对](../walk.md#walk-types)　·　[← 上一篇](node-data.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](sql.md)
