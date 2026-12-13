# 看见一个符号，先问它在哪种语言里

[基础课](README.md)　·　[回到专题](../README.md)　·　[专题首页](../../README.md)

按语言整理了 213 个常见写法。比如同一个等号，在 JavaScript 的 `count = 2` 中给变量一个值，在 SQL 的 `WHERE count = 2` 中判断两边是否相等。先认出代码框属于哪种语言，再查符号。表格中的短句用来说明写法，有些需要放回函数、网页或终端中才可运行。

[第一天会遇到的术语](#syntax-core)　·　[JavaScript](#syntax-js)　·　[Node.js 服务端 JavaScript](#syntax-node)　·　[TypeScript 类型](#syntax-ts)　·　[浏览器里的对象和动作](#syntax-browser)　·　[URL 与 HTTP 报文](#syntax-net)　·　[JSON 数据](#syntax-json)　·　[SQL 查询与写入](#syntax-sql)　·　[配置文件与环境变量](#syntax-config)　·　[终端、Bash 与 PowerShell](#syntax-shell)

<a id="syntax-core"></a>

## 第一天会遇到的术语

[从一段完整代码学起](thinking.md)　·　[参考文档](https://developer.mozilla.org/en-US/docs/Glossary)　·　[Python 术语](https://docs.python.org/zh-cn/3/glossary.html)　·　[函数与参数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `源代码` | 程序员写下、可以修改的文字 | `hello.html` | 编辑器里保存的是文件。浏览器读完文件画出页面，按钮被点后的页面可能和文件初始内容不同。 |
| `运行` | 让对应程序读入并执行这些指令 | `python hello.py` | python 是处理这类文件的程序，空格后是交给它的文件名。保存文件与执行文件是两个动作。 |
| `语法` | 某种语言允许的书写规则 | `print("海")` | Python 里这条语句能显示海。少写右括号时语法就不完整，先检查成对的符号和缩进。 |
| `标识符` | 给变量、函数等取的名字 | `bookCount` | 可以读作书的数量。程序靠一致的拼写找到它。多数示例语言把大小写区别开。 |
| `关键字` | 由语言预先规定含义的词 | `return` | 把结果交回调用处。在 JavaScript 函数里可用它返回结果，不能随意用它做变量名。 |
| `值与类型` | 实际数据，及这种数据能怎样使用 | `2 和 "2"` | 左边是数字，右边是一个字符组成的字符串。两者打印出来很像，参与加法的结果可能不同。 |
| `变量与赋值` | 给数据取名字，给名字指定当前的值 | `count = count + 1` | 这里假定 count 原来是 2，先算右边得到 3，最后让左边的 count 代表 3。 |
| `字面量` | 直接写进程序的一个值 | `30、"海"、true` | 这三个 JavaScript 例子分别是数字、文字和布尔值，直接看就知道是哪个值，无需先查变量。 |
| `表达式` | 能算出一个值的代码 | `price * count` | 在单价 30、数量 2 时，这段表达式算出 60。它可以放在赋值的右边，还能作为另一个函数的输入。 |
| `语句与代码块` | 一条完整指令，以及需要一起执行的多条指令 | `if (n > 0) { show(n); }` | JavaScript 里这是一条条件语句，花括号围出满足条件时要执行的块。 |
| `布尔值` | 表示是或否的值 | `2 >= 2` | 问题是二是否至少为二，结果为真。进入 if 对应的分支只说明条件成立，不说明其他操作必然成功。 |
| `字符串与字符` | 有顺序的一段文字，以及里面的一个文字单位 | `"A17"` | 这里有三个简单字符。书号中出现数字也可保留文字形式，避免丢掉开头的零。 |
| `数组与下标` | 顺序放置多个值，按位置取一个 | `["海", "山"][0]` | JavaScript 和 Python 都从编号 0 开始，这里得到海。数组长度为 2，最后的下标是 1。 |
| `对象与属性` | 把相关数据放在一起，按名字取其中一项 | `book.title` | 在 JavaScript 里，book 可以表示一本书，title 是其中一个属性。点号把目标和属性名连起来。 |
| `函数` | 一段可反复执行、能接收输入的步骤 | `twice(3)` | 假设 twice 负责把数字加倍，这次调用传入 3 得到 6。只写下函数定义还没有执行它里面的步骤。 |
| `形参与实参` | 定义时预留的位置和调用时实际交来的值 | `function twice(n) { return n * 2; }` | 这里 n 是形参。调用 twice(3) 时，3 就是实参，本次执行中的 n 代表 3。 |
| `返回值与输出` | 交回给调用者的数据与人能看到的结果 | `const y = twice(3);` | 如果函数返回 6，y 就能接到它。要在控制台看到这个值，还可以写 console.log(y)。 |
| `回调` | 把一个函数交给其他代码，由它决定何时调用 | `button.addEventListener("click", save)` | 登记时传 save 这个函数，点击时才执行。也有回调立即执行，例如数组逐项转换时所用的函数。 |
| `作用域` | 某个名字可以被找到的代码范围 | `function f(x) { return x; }` | 这里的 x 是 f 内部的参数。调用结束后，外面通常不能按这个名字直接读取本次的 x。 |
| `类与实例` | 类描述一类对象，每次按它创建的具体对象叫实例 | `Shelf a = new Shelf(2);` | 这是 Java 写法。再创建一个起始库存为 5 的书架，它和第一个书架可以有各自的库存。 |
| `方法` | 属于对象或类的一项操作 | `shelf.take(1)` | 找出 shelf 这个书架提供的 take 操作，传入 1。能否拿到一本要看方法内部的判断。 |
| `引用` | 通过名字找到一个已有对象的方式 | `const b = a;` | 若 a 指向一个 JavaScript 对象，两者会指向同一对象。经 b 改属性，从 a 读也能看见。 |
| `异常与调用栈` | 程序走到不能按普通路径继续的情况，以及它如何来到这里 | `main → load → parse` | parse 报错时，先读错误类型和消息，再沿调用记录找自己能修改的文件与行号。箭头表示调用顺序。 |
| `模块与包` | 可以引用的一组代码，以及组织、分发代码的单位 | `import math` | 这个 Python 示例让当前文件可以使用 math 模块。一个可安装的包也可能提供好几个模块。 |
| `依赖与版本` | 运行或构建需要借用的其他代码，以及所用的具体版本 | `应用 → A → B` | 应用直接用 A，A 又需要 B。B 可以通过 A 间接影响你的程序，复现实验要留意它们的版本。 |
| `编译与解释` | 将程序转换为另一种表示，或逐步执行它 | `javac Shelf.java` | 这条命令先生成字节码文件。随后由 Java 虚拟机运行，运行中还可能继续编译优化。 |
| `终端与命令行` | 输入命令和读取输出的地方 | `PS …> python --version` | 这里 PS 和箭头是窗口给的提示，只输入后面的命令。网页里的开发者控制台通常接收 JavaScript。 |
| `路径与工作目录` | 文件的位置，以及相对路径从哪儿开始找 | `practice/check.py` | 假设当前就在项目目录，依次找 practice 目录和里面的文件。换了当前目录，同样的文字可能找不到文件。 |
| `环境变量` | 程序启动时能读取的一组外部设置 | `PORT=8000` | 这表示名为 PORT 的设置取值 8000。程序要主动读取并使用才会改变监听端口，各终端的设置写法不同。 |
| `进程与线程` | 正在运行的一份程序和其中执行指令的路径 | `一个服务进程 → 两个工作线程` | 这是可能的一种组织方式。两个线程能共享该进程的数据，因此同时更新一个计数时需要协调。 |
| `客户端与服务器` | 在一次交流中发起请求的一方和提供处理的一方 | `浏览器 → 图书服务` | 浏览器请求书名时是客户端，程序答复时是服务端。服务再向其他程序查询时也会成为客户端。 |
| `地址与端口` | 找到一台主机，再找到其中愿意接收连接的程序 | `http://127.0.0.1:8000/` | 本机回环地址指正在使用的这台电脑。写了端口也得先有程序在本机该端口等请求。 |
| `接口与路由` | 两端约好的调用方式，以及服务如何找到对应的处理程序 | `GET /books/17` | 约定用 GET 读取一本书。服务按方法和路径选择函数，再根据书号找数据。 |
| `请求与响应` | 发过去的问题和收到的答复 | `GET /books/17 → 200 + 书名` | 左边是读取请求。右边用 200 表示成功，实际书名在响应内容里。 |
| `同步与异步` | 发起操作后，当前流程如何等待结果 | `请求书名 → 处理点击 → 展示书名` | 异步发起后可以把执行机会让给其他任务，结果就绪再继续。它本身不保证更快完成。 |
| `状态与事件` | 当前记住的数据和触发一次动作的事情 | `数量 1 → 点击加号 → 数量 2` | 数量是状态，点击是事件，根据新的数量更新文字是渲染的一部分。 |
| `序列化与解析` | 把数据变成可保存或传输的形式，再按规则读回来 | `JSON.parse('{"id":17}')` | 把 JSON 文字读成 JavaScript 对象。读回来后才能用 .id 直接取到数字。 |
| `字节与编码` | 字节是数据单位，编码规定怎样把文字表示为字节 | `"书" → E4 B9 A6` | 这个汉字用 UTF-8 表示为三个字节，右边每两位十六进制数表示一个字节。 |
| `测试与断言` | 给出输入，将实际结果和事先写下的预期比较 | `assert twice(3) == 6` | 用 Python 测这个具体输入。通过后再换成 0、负数和不允许的输入，才能发现更多边界问题。 |

<a id="syntax-js"></a>

## JavaScript

[从一段完整代码学起](thinking.md)　·　[参考文档](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators)　·　[语法基础](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types)　·　[函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)　·　[Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)　·　[Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)　·　[JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)　·　[字符串](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)　·　[Jest](https://jestjs.io/docs/expect)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `const` | 建立绑定，不能重新赋值 | `const price = 30;` | 让 price 代表数字 30。若绑定对象，对象内部的字段仍可能允许修改。 |
| `let` | 声明可以重新赋值的变量 | `let count = 1;` | 开始有一张票，后来可以把 count 改为 2。 |
| `=` | 给名字或属性赋值 | `count = count + 1;` | 读右边的旧数量，加一，最后把新值写回左边。 |
| `' ' 与 " "` | 包住一段文字 | `const id = "017";` | 书号是三个字符，不会自动去掉开头的零。 |
| `;` | 分隔或结束一条语句 | `let n = 0; n = n + 1;` | 第一句设初值，第二句改值。初学时可把这两句分行写。 |
| `+` | 数值相加或连接文字 | `"30" + 2` | 结果是文字 302。两个都是数字时，30 加 2 得 32。 |
| `* / %` | 乘法、除法、求余数 | `7 % 3` | 7 除以 3 余 1。星号用来乘，斜杠用来除。 |
| `+= 与 ++` | 更新当前值 | `count += 2;` | 原数为 1 时变成 3。独立一句 count++ 表示加一。 |
| `=== 与 !==` | 严格相等或严格不相等 | `"2" === 2` | 左边是文本，右边是数字，结果为 false。使用 !== 则是 true。 |
| `> 与 >=` | 比较大小 | `count >= 2` | 数量等于 2 时也满足。若用大于号，恰好 2 就不满足。 |
| `true 与 false` | 布尔值，只能是真或假 | `const full = count >= 2;` | 数量至少为 2 时 full 的值为真，可以据此决定按钮能否继续点。 |
| `!` | 把真值判断反过来 | `!full` | 若 full 是 true，反过来得到 false。两个感叹号常用于转成布尔值。 |
| `&&` | 左侧为真值才继续算右侧 | `id > 0 && id < 10` | 两个比较都成立才为真。若第一个为假就提前停止。 |
| `\|\|` | 左侧为假值才求右侧 | `title \|\| "无题"` | 空字符串会使用默认题名。数字 0 也会触发这项回退。 |
| `??` | 只有空值或未定义时取备用值 | `stock ?? 9` | 库存为 0 就保留 0。是 null 或 undefined 才取 9。 |
| `? :` | 根据条件选一边 | `n > 1 ? 5 : 0` | 先问 n 是否大于 1，是就取 5，否则取 0。两边只执行一边。 |
| `if / else` | 按条件选择执行路径 | `if (n < 2) { n++; }` | 仅当数量小于 2 时执行大括号中的语句。else 可接条件不成立时的动作。 |
| `null / undefined` | 空值与未定义 | `const book = null;` | 这里明确还没有书。读取普通对象中不存在的属性时常得到 undefined。 |
| `{}` | 对象或语句块，结合位置判断 | `const book = {id: 17, title: "海"};` | 等号右边把两个字段合成对象。出现在 if 或函数后面的花括号则常包住多行步骤。 |
| `. 与 [ ]` | 读取属性或按位置取值 | `book.title` | 读名为 title 的属性。写成 book[key] 会先算出 key 的值，再按该值取属性。 |
| `数组` | 按顺序保存多项值 | `const ids = [17, 23];` | ids[0] 是 17，ids[1] 是 23，ids.length 为 2。第一个位置从 0 算。 |
| `?.` | 遇到空值时停止这次访问 | `book?.title` | 若 book 为 null 或 undefined，得到 undefined。它不负责验证其他数据类型。 |
| `function` | 给一段可重复执行的步骤取名 | `function twice(x) { return x * 2; }` | 定义函数 twice，x 是参数。调用 twice(3) 时 x 才拿到 3。 |
| `( )` | 调用、参数列表或指定先算什么 | `total(30, 2)` | 把 30 和 2 按位置交给 total。写 total 只取函数本身，后加括号才调用。 |
| `return` | 结束本次函数调用并交回结果 | `return price * count;` | 单价乘数量，结果回到调用它的位置。后续同一函数中的普通语句不再执行。 |
| `=>` | 箭头函数 | `const twice = x => x * 2;` | 箭头左边是参数，右边这个表达式自动返回。若用一对花括号写多条语句，要显式写 return 才会返回指定值。 |
| `回调` | 交给别人调用的函数 | `setTimeout(show, 500);` | 把 show 交给定时器。至少等一段时间、调度允许时才调用，传入时不写 show()。 |
| `for ... of` | 依次取出每个成员 | `for (const id of [17, 23]) { show(id); }` | 第一轮把 17 交给 show，第二轮再传 23。 |
| `map` | 逐项转换成新的数组 | `[1, 2].map(n => n * 3)` | 每个数乘 3，得到新数组 [3, 6]。原数组仍然有 1 和 2。 |
| `filter` | 按条件保留成员 | `[0, 2, 5].filter(n => n > 1)` | 回调对 2 和 5 返回真，得到 [2, 5]。 |
| `find` | 取第一项符合条件的成员 | `[1, 5, 8].find(x => x > 3)` | 找到 5 就停止，没有符合条件的成员时得到 undefined。 |
| `reduce` | 把每一项并入累计结果 | `[2, 3].reduce((sum, n) => sum + n, 0)` | 从 0 开始，先加 2，再加 3，最后得 5。 |
| `push` | 追加到原数组末尾 | `ids.push(42);` | 修改已有数组。调用本身返回新的长度，不会返回一份新数组。 |
| `...` | 展开，或收集剩余部分 | `const next = [...ids, 42];` | 先在新数组里放入 ids 的成员，再追加 42。这是浅复制，成员中的对象可能仍被共享。 |
| `解构` | 按名字或位置拆取值 | `const {title} = book;` | 从对象取 title，直接给同名变量。数组解构按位置取，如 const [x, y] = pair。 |
| `反引号与 ${ }` | 模板字符串内嵌计算结果 | `` `已选 ${n} 张` `` | 当 n 是 2，结果是文字「已选 2 张」。外层是反引号。 |
| `console.log` | 把值显示在控制台 | `console.log(30 * 2);` | 你会看见 60。打印与函数把结果返回给调用点是不同动作。 |
| `new` | 通过构造器创建一个实例 | `const ids = new Set([1, 1, 2]);` | 这里得到去掉重复值的集合，内含 1 和 2。 |
| `Promise` | 代表将来可能成功或失败的操作 | `load().then(show).catch(report);` | 假定 load 返回 Promise，完成后处理结果，链上出现拒绝则交给 report。 |
| `async / await` | 在异步函数里等操作完成 | `const data = await load();` | 本次后续步骤等到结果就绪再继续。其他可运行的任务仍有机会执行。 |
| `try / catch` | 处理异常和收尾 | `try { run(); } catch (err) { show(err); }` | run 执行过程中若抛出异常，控制流转到 catch。finally 可用于收尾。 |
| `import / export` | 从模块读取或对外提供名字 | `import { add } from "./sum.js";` | 从同目录文件取命名导出 add。默认导入通常省去花括号。 |
| `//` | 写给人的注释 | `const n = 1; // 张数` | 双斜杠后面到行末不执行。在网址字符串里出现的斜杠属于文字。 |
| `String 与 Number` | 把值按文字或数字解释 | `Number("2") + 1` | 先得到数字 2，再加一得 3。反过来 String(2) 会得到文字。空字符串转数字会得到 0。 |
| `typeof` | 取得描述当前值类型的字符串 | `typeof "2"` | 得到文字 string。typeof 2 才得到 number。数组和 null 等情况还要额外判断。 |
| `Math.min / Math.max` | 取几个数中的最小或最大值 | `Math.min(2, n + 1)` | 若 n 已是 2，比较 2 和 3 后取 2。这个写法可以给增长后的数量设上限。 |
| `trim 与 toLowerCase` | 清理两端空白，或将英文字母转小写 | `" Web ".trim().toLowerCase()` | trim 先得到 Web，再从这个结果得到 web，原来的字符串不变。 |
| `includes` | 判断里面是否包含某个值 | `"web 入门".includes("web")` | 这里的字符串包含 web，返回 true。换成 Web 会因大小写不同返回 false。 |
| `join` | 用分隔文字连接数组里的成员 | `["海", "山"].join("、")` | 得到一段文字「海、山」，不再是一个数组。 |
| `Map / set / get / has` | 用键查找值的集合 | `const books = new Map([["2", 0]]);` | books.has("2") 为真，books.get("2") 是 0。数字 2 和字符串 "2" 是不同的键。 |
| `JSON.parse` | 把符合 JSON 格式的文字读成值 | `JSON.parse('{"id":17}').id` | 先得到对象，再读 id，结果为数字 17。文字格式不合法时会抛出异常。 |
| `JSON.stringify` | 把一个值写成 JSON 文本 | `JSON.stringify({id: 17})` | 得到文字 {"id":17}。可在需要文本的地方传送它，并非所有 JavaScript 值都能原样保留。 |
| `setTimeout` | 安排一次稍后执行的函数 | `setTimeout(show, 500);` | 传入 show 函数。500 毫秒是计划等待时间，实际开始还会受到排队和环境限制。 |
| `Error 与 throw` | 把失败原因交给错误处理路径 | `throw new Error("库存不足");` | 创建错误，并停止沿当前普通路径往下走。调用处可以使用 try 和 catch 处理。 |
| `expect` | 测试代码写下「实际值应符合什么」 | `expect(total(30, 2)).toBe(60);` | 在 Jest 测试中，先算实际结果，再与预期 60 核对。这里的 expect 由测试工具提供。 |

<a id="syntax-node"></a>

## Node.js 服务端 JavaScript

[从一段完整代码学起](node-data.md)　·　[参考文档](https://nodejs.org/api/http.html)　·　[模块](https://nodejs.org/api/modules.html)　·　[进程](https://nodejs.org/api/process.html)　·　[二进制数据](https://nodejs.org/api/buffer.html)　·　[事件](https://nodejs.org/api/events.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `require` | 在 CommonJS 中加载模块 | `const http = require("node:http");` | 用 Node 自带的 HTTP 模块。node: 表示内置来源，这个模块无需再单独安装。 |
| `module.exports` | 指定外部能拿到的值 | `module.exports = {sum};` | 其他文件用 require 载入时拿到含 sum 属性的对象，花括号是对象写法。 |
| `process.argv` | 从启动命令取参数 | `node app.js 17` | 普通脚本中，process.argv[2] 读到文字 17。前两个位置通常是运行程序和脚本的路径。 |
| `process.env` | 读取进程的环境变量 | `const port = Number(process.env.PORT ?? 3000);` | 启动时若没传 PORT 就采用 3000。传来的通常是文字，使用前还要核对数字是否合法。 |
| `createServer` | 创建负责处理请求的服务对象 | `http.createServer((req, res) => res.end("hi"))` | 每次来请求就运行这段回调。req 描述请求，res 用于写回结果。还要调用 listen 才开始接收连接。 |
| `listen` | 开始在一个地址和端口等连接 | `server.listen(3000, "127.0.0.1");` | 本机客户端可以向 3000 端口访问。端口已被占用时启动会失败。 |
| `req 与 res` | 本次收到的请求与将写出的响应 | `res.statusCode = 404;` | 给即将发出的响应指定状态码，设置头和正文是另外的步骤。 |
| `end` | 标记响应正文已发送完毕 | `res.end("book");` | 发送最后一段正文并结束本次响应。服务进程仍可以继续处理其他请求。 |
| `on` | 订阅事件 | `stream.on("data", part => show(part));` | 可能会收到多次 data，每次只有一块数据。once 只响应一次。 |
| `Buffer` | 在内存里保存字节 | `Buffer.from("书", "utf8").length` | 这个汉字用 UTF-8 编码占 3 字节，因此得到 3。字节数和字符数要分开看。 |

<a id="syntax-ts"></a>

## TypeScript 类型

[从一段完整代码学起](types.md)　·　[参考文档](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `: 类型` | 在声明处说明什么值可以传给它 | `let n: number = 2;` | n 应保存数字。类型检查器会提示把字符串赋给它的错误。 |
| `type` | 为一个类型起名 | `type Book = {id: number, title: string};` | 这里规定两个必需属性，用 Book 可以复用这份形状。 |
| `interface` | 描述对象需要提供哪些成员 | `interface User { name: string }` | 有字符串类型的 name 才符合这个要求，声明本身不会创建真实用户。 |
| `?` | 属性或参数可以省略 | `type Book = {tag?: string};` | 空对象也可以符合这个类型。实际读取 tag 时要考虑 undefined。 |
| `\|` | 联合类型，几种可能中的一种 | `type State = "new" \| "paid";` | 允许 new 或 paid 两个文字值。处理不同形状时可以用判断缩小范围。 |
| `[]` | 一种元素构成的数组类型 | `const ids: number[] = [7, 9];` | 每项都应是数字。方括号跟在类型名后表示数组，等号右边写出实际成员。 |
| `<T>` | 把所用类型也作为输入 | `function first<T>(xs: T[]): T \| undefined { return xs[0]; }` | 传入字符串数组时，T 代表字符串。空数组取第一项得 undefined，所以返回类型也包含这一种可能。 |
| `as` | 告诉类型检查器按某个类型看待值 | `const b = data as Book;` | 不会自动把数据转换成书，也不会检查服务器真的送来了哪些字段。 |
| `unknown` | 先把不确定的值当作未知 | `if (typeof x === "string") { x.trim(); }` | 先确认是文字，才能安全调用字符串的 trim 方法。它会去掉两端空白。 |
| `=>` | 函数类型里表示返回什么 | `type Price = (n: number) => number;` | 这是对函数输入和输出的约定。运行时的函数体还需要另外实现。 |

<a id="syntax-browser"></a>

## 浏览器里的对象和动作

[从一段完整代码学起](page.md)　·　[参考文档](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector)　·　[事件监听](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)　·　[文本](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)　·　[请求](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)　·　[本地存储](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `document` | 浏览器为当前文档提供的对象 | `document.title` | 读到网页标签上显示的标题。文档中的元素也可以从这个对象开始找。 |
| `querySelector` | 按 CSS 选择器找第一个元素 | `document.querySelector("#qty")` | 找 id 为 qty 的元素。还没生成或名字拼错时得到 null，直接再读属性就可能报错。 |
| `getElementById` | 直接用 id 找元素 | `document.getElementById("qty")` | 这里交给它的是 id 的实际值，不带井号。没找到时也得到 null。 |
| `textContent` | 读取或替换纯文字内容 | `out.textContent = "已借 2 本";` | 把 out 元素里面原有的子节点换成文字，包含尖括号的字符串也按文字处理。 |
| `value 与 checked` | 读控件当前值或选中状态 | `Number(box.value)` | 文本输入框里的 2 读出来是文字，Number 把它转成数字 2。复选框是否勾选看 checked。 |
| `disabled` | 设定控件是否禁用 | `button.disabled = n >= 3;` | 达到三张时禁用。数量变小时需要再执行这句才能取消禁用。 |
| `addEventListener` | 登记某种事件发生时的动作 | `button.addEventListener("click", add);` | 先记住 add。点击这个按钮时浏览器再调用它，并传入事件对象。 |
| `target 与 currentTarget` | 事件来自哪里，监听器绑在哪里 | `event.currentTarget.id` | 监听器绑在按钮上，点击其中的图标时，target 可以是图标，currentTarget 在这次回调中指按钮。 |
| `preventDefault` | 取消事件原本会触发的默认行为 | `event.preventDefault();` | 在可以取消的表单提交事件中使用，可让页面留在原处，由自己的程序处理数据。 |
| `createElement / append` | 建立元素并放进文档树 | `list.append(document.createElement("li"));` | 先创建一个空列表项，再把它放到现有列表末尾。 |
| `classList` | 读写一个元素的类别 | `row.classList.toggle("hot");` | 有 hot 这个类就去掉，没有就加上。CSS 可按类名控制外观。 |
| `fetch` | 向一个地址发请求 | `const r = await fetch("/books");` | 等待响应头到达。收到 404 也可能正常得到响应对象，需要继续检查状态。 |
| `ok / status / json()` | 看 HTTP 结果并解析正文 | `if (r.ok) { const book = await r.json(); }` | 状态码 200 至 299 才进入分支。正文还得能按 JSON 解释，格式错仍会失败。 |
| `localStorage` | 在当前来源下保存少量字符串 | `localStorage.setItem("qty", "2");` | 在允许存储的页面，刷新后通常仍能按 qty 取回。其他网站、浏览器或设备不会自动共享。 |
| `onclick` | 给元素指定点击时运行的处理函数 | `button.onclick = () => show();` | 空括号和箭头组成函数。赋值时只是交给按钮，点击后才调用 show。再次给 onclick 赋值会替换这个属性原来的处理函数。 |
| `new URL` | 把地址拆成可分别读取的部分 | `new URL("https://example.org/books?q=go").searchParams.get("q")` | 先把字符串读成 URL 对象，再到查询参数集合里按名字取值，得到文字 go。 |
| `事件对象 event` | 浏览器调用监听函数时传来的信息 | `button.addEventListener("click", event => show(event.type));` | event 是你给参数取的名字。每次事件发生都会传入对应对象，这里读到 click。 |

<a id="syntax-net"></a>

## URL 与 HTTP 报文

[从一段完整代码学起](network.md)　·　[参考文档](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages)　·　[URL](https://developer.mozilla.org/en-US/docs/Web/URI/Reference)　·　[状态码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `://` | 这里把协议名和主机部分隔开 | `https://example.org/books` | https 表示按 HTTPS 通信，example.org 是目标主机名，/books 是请求路径。 |
| `:端口` | 主机上接收连接的编号 | `http://127.0.0.1:8000/` | 到本机的 8000 端口。上面需要有一个正在运行并监听该端口的服务。 |
| `/` | 路径中的层次 | `/books/17` | 整个路径交给服务处理，服务可以约定最后的 17 表示书号。它未必对应磁盘目录。 |
| `? 与 &` | 查询字符串的开头与常用分隔符 | `/books?q=web&page=2` | 问号后传了两个参数。按常见表单约定，q 的值是 web，page 的值是 2。 |
| `%xx` | 把某个字节写成百分号和两位十六进制 | `?q=web%20api` | 这里 %20 解码后是空格。一个汉字用 UTF-8 编码后通常要写多组三个字符。 |
| `# 片段` | 指向资源内部的位置 | `/guide#intro` | 浏览器可在拿到文档后定位到 intro。这个片段不会随 HTTP 请求目标发给服务器。 |
| `GET / POST` | 请求方法 | `GET /books/17 HTTP/1.1` | 方法、请求目标、协议版本用空格分开。GET 请求读取表示，POST 把数据交给目标按约定处理。 |
| `HTTP/1.1` | 说明通信所遵循的版本 | `HTTP/1.1 200 OK` | 这是 HTTP/1.1 响应的第一行。HTTP/2 在线上传输的格式不同，工具也能把它展示成人能读的字段。 |
| `Host` | 说明要访问哪个主机 | `Host: example.org` | 同一台机器上可能接了多个网站。服务可结合此信息选择如何处理。 |
| `字段名: 值` | HTTP 的头字段 | `Content-Type: application/json` | 说明这次携带的内容应按 JSON 解释。Accept 则用来表达希望收到的媒体类型。 |
| `空行` | 在 HTTP/1.1 中标明头字段结束 | `Content-Length: 2` | 头字段之后还有一个空行，才可能开始正文。这里长度按字节计，两个英文字符和两个汉字通常不同。 |
| `2xx / 4xx / 5xx` | 状态码的首位表示类别 | `HTTP/1.1 404 Not Found` | 2 开头表示成功，4 开头表示客户端错误类，5 开头表示服务端错误类。失败原因还要结合路径和响应正文查。 |
| `ETag 与 If-None-Match` | 用服务给出的标签核对表示的版本 | `If-None-Match: "v1"` | 例如再读同一资源时带上原标签，若仍匹配，服务可能回 304 让客户端复用本地正文。更新时的 If-Match 则要求当前标签匹配指定条件。 |

<a id="syntax-json"></a>

## JSON 数据

[从一段完整代码学起](network.md)　·　[参考文档](https://www.rfc-editor.org/rfc/rfc8259.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `{ }` | 用对象存放多项有名字的数据 | `{"id":17,"title":"海"}` | 一项叫 id，一项叫 title。读取时应该按名字找，不依赖字段顺序。 |
| `"名字": 值` | 冒号分开字段名和值 | `{"code":"017"}` | 冒号左边是双引号包住的字段名，右边是一个字符串。单引号、裸名字不符合标准 JSON 写法。 |
| `[ ]` | 有顺序的数组 | `[{"id":17},{"id":23}]` | 前后两项都是对象。在 JavaScript 或 Python 中解析后，取位置 0 得到第一项。 |
| `,` | 分开相邻的成员 | `["海","山"]` | 两项之间只有一个逗号，最后一项后面不能再留逗号。标准 JSON 也不支持行注释。 |
| `number 与 string` | 数字和数字外观的文字要分开 | `{"id":"17","qty":2}` | 书号当文字，数量当数字。两者在程序中拿来比较、相加时结果可能不同。 |
| `true / false / null` | 布尔值与空值 | `{"paid":false,"due":null}` | paid 明确为假，due 字段存在但值为空。缺少 due 字段又是另一种情况。 |
| `\ 与 \"` | 在字符串中表示特殊字符 | `{"msg":"他说\"好\"\n"}` | 反斜杠让双引号成为正文的一部分。末尾的反斜杠加 n 解析后代表换行。 |

<a id="syntax-sql"></a>

## SQL 查询与写入

[从一段完整代码学起](sql.md)　·　[参考文档](https://www.postgresql.org/docs/current/tutorial-sql.html)　·　[SELECT](https://www.postgresql.org/docs/current/sql-select.html)　·　[事务](https://www.postgresql.org/docs/current/tutorial-transactions.html)　·　[聚合](https://www.postgresql.org/docs/current/functions-aggregate.html)　·　[SQLite 参数](https://docs.python.org/zh-cn/3/library/sqlite3.html)　·　[条件表达式](https://www.postgresql.org/docs/current/functions-conditional.html)　·　[字符类型](https://www.postgresql.org/docs/current/datatype-character.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `表名与列名` | 表存放许多行，列给每项数据取名 | `SELECT title FROM books;` | 从 books 表读出每一行的 title 列。语句中关键词大写是常见习惯。 |
| `;` | 标出一条 SQL 语句结束 | `SELECT 2 + 3;` | 支持直接计算的数据库返回一行一个值 5。程序驱动有时要求一次只传一条语句。 |
| `CREATE TABLE` | 新建表并定义列 | `CREATE TABLE books (id INTEGER, title TEXT);` | 这张表有 id 和 title 两列，还没有任何行。在 SQLite 里 INTEGER 和 TEXT 指定列的类型倾向。 |
| `PRIMARY KEY` | 让一列或几列唯一标识一行 | `id INTEGER PRIMARY KEY` | 在这张书表里，用 id 就能定位一本书。两本不同的书不能共用同一个 id。 |
| `NOT NULL 与 UNIQUE` | 给写入值加限制 | `code TEXT NOT NULL UNIQUE` | 必须提供非空值，并且不能重复。空字符串仍然是字符串，要禁止它还需其他检查。 |
| `REFERENCES` | 把本表中的值和另一张表关联 | `book_id INTEGER REFERENCES books(id)` | 在外键检查开启时，非空书号必须有对应的书，能阻止指向不存在书号的记录。 |
| `CHECK` | 限制一行中允许的情况 | `stock INTEGER NOT NULL CHECK (stock >= 0)` | 非空且不能是负数。把库存写成 -1 会违反检查条件。 |
| `INSERT INTO` | 新增一行或多行 | `INSERT INTO books(id, title) VALUES (1, '海');` | 列的次序和值一一对应，1 放进 id，文字放进 title。SQL 字符串通常用单引号。 |
| `SELECT / FROM` | 选哪些列，从哪里读 | `SELECT id, title FROM books;` | 先看 FROM 找表，再看 SELECT 列出了哪些结果列。实际执行顺序由数据库安排。 |
| `*` | 选全部列或统计全部行 | `SELECT * FROM books;` | 这里展开为表的各列。COUNT(*) 里的星号表示数符合条件的行，两处读法不同。 |
| `WHERE 与 =` | 保留条件为真的行 | `SELECT title FROM books WHERE id = 1;` | 逐行理解时只保留编号等于 1 的书。条件中的单等号在比较两边的值。 |
| `NULL 与 IS NULL` | 用专门的判断查空值 | `SELECT id FROM books WHERE title IS NULL;` | NULL 表示缺少值。写 title = NULL 通常得到未知，WHERE 不会把它当作真。 |
| `AS 与 .` | 给表或列起一个短名字 | `SELECT b.title AS name FROM books AS b;` | b 代表本次查询中的 books，点号说明取它的 title。结果中的列显示为 name，原表没被改名。 |
| `JOIN / ON` | 按条件配对两边的行 | `SELECT b.title, l.qty FROM books b JOIN loans l ON b.id = l.book_id;` | 一本书匹配两笔借阅就产生两行，完全没匹配上的书不会出现在普通内连接结果里。 |
| `LEFT JOIN` | 保留左侧没有匹配项的行 | `FROM books b LEFT JOIN loans l ON l.book_id = b.id` | 没借过的书也有一行，右侧列补 NULL。统计借阅笔数时可数 l.id 的非空值。 |
| `GROUP BY` | 先按相同的键分组，再分别计算 | `SELECT book_id, SUM(qty) FROM loans GROUP BY book_id;` | 同一书号的 2 本和 1 本放在一组，借出总数为 3，其他书号另算。 |
| `COUNT / SUM / AVG` | 数行、求和、求平均等聚合操作 | `SELECT COUNT(*), SUM(qty) FROM loans;` | 借了两笔，分别 2 本和 1 本，得到 2 和 3。没有行时 COUNT 为 0，SUM 通常为 NULL。 |
| `HAVING` | 对已经形成的组做筛选 | `GROUP BY book_id HAVING SUM(qty) >= 3` | 只保留合计至少三本的书号组。WHERE 在分组之前选择原始行。 |
| `ORDER BY 与 LIMIT` | 规定结果顺序和最多取几行 | `ORDER BY stock DESC, id ASC LIMIT 2` | 按库存从多到少，同库存按编号从小到大，取前两行。没有排序时无法依赖固定次序。 |
| `UPDATE / SET` | 给选中的行写新值 | `UPDATE books SET stock = stock - 1 WHERE id = 1 AND stock > 0;` | 只更新 1 号且尚有库存的记录。检查改动行数，没选中任何行就没有成功借出。 |
| `DELETE FROM` | 删除符合条件的行 | `DELETE FROM books WHERE id = 99;` | 只在临时练习表中试。先用同一个 WHERE 查询核对范围，省略条件会让整表的行进入删除范围。 |
| `BEGIN / COMMIT / ROLLBACK` | 把一组操作放进事务 | `BEGIN; UPDATE books SET stock = 5 WHERE id = 1; ROLLBACK;` | 这一组以撤销结束，普通事务表里的修改不保留。想让成功的更新生效就以 COMMIT 提交。 |
| `? 与 $1` | 使用驱动或数据库约定的参数位置 | `db.execute("SELECT title FROM books WHERE id = ?", (17,))` | 这是 Python 的 SQLite 写法。SQL 文本和参数分开传，驱动按位置绑定。其他驱动的符号可能不同。 |
| `COALESCE` | 从左到右选第一个非 NULL 的值 | `COALESCE(SUM(qty), 0)` | 当一个组没有可加的数量时，SUM 可能给出 NULL。报表确认可按零展示时，再用 0 兜底。 |
| `VARCHAR(n)` | 在支持此规则的数据库中声明长度有上限的文字列 | `title VARCHAR(80)` | 在 PostgreSQL 里这里按字符限制长度。换用 SQLite 等系统，要另查是否真正执行这项长度限制。 |

<a id="syntax-config"></a>

## 配置文件与环境变量

[参考文档](https://yaml.org/spec/1.2.2/)　·　[Terraform](https://developer.hashicorp.com/terraform/language/syntax/configuration)　·　[XML](https://www.w3.org/TR/xml/)　·　[NGINX](https://nginx.org/en/docs/beginners_guide.html)　·　[Dockerfile](https://docs.docker.com/reference/dockerfile/)　·　[Kubernetes](https://kubernetes.io/docs/concepts/overview/working-with-objects/kubernetes-objects/)　·　[Spring Boot](https://docs.spring.io/spring-boot/reference/features/external-config.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `键: 值` | YAML 中给一个设置取名 | `replicas: 2` | 冒号后留空格，这里的值是整数 2，具体控制什么由读取它的程序决定。 |
| `缩进` | YAML 用前导空格划分层级 | `  port: 8000` | 前面多出的空格表示它属于上一层。并排项目左边对齐，缩进不要用制表符。 |
| `-` | YAML 列表中一项的开始 | `- name: web` | 短横线后是一项对象，它有名为 name 的属性。下一项用同样缩进的短横线引出。 |
| `" " 与 ' '` | 明确把值当成文字 | `version: "01"` | 这里需要保留两位外观，用引号避免读取时被当成数。双引号还支持特定转义。 |
| `\| 与 >` | YAML 的多行字符串 | `run: \|` | 后面缩进的多行通常保留内部换行。用 > 则通常把相邻的普通文本行折成一行。 |
| `#` | 在设置旁写注释 | `port: 8000  # 本机演示` | YAML、TOML 支持这种说明，标准 JSON 不支持。引号内的井号可以是文字。 |
| `键 = 值` | TOML、属性文件或 HCL 常见的赋值形式 | `port = 8000` | 具体规则看扩展名。TOML 能区分整数和字符串，Java 属性文件通常读出字符串。 |
| `${...}` | 引用配置或进行插值的一种写法 | `server.port=${PORT:8080}` | 在 Spring Boot 的属性文件里，先找 PORT，找不到用 8080。相同符号在不同工具中的默认值写法可能不同。 |
| `<元素>` | XML 用首尾标签包住内容 | `<version>1.0</version>` | 开头和结尾的名字要一致。嵌套时，后打开的元素先关闭。 |
| `{ } 与 ;` | NGINX 配置里的块与指令 | `location /books { proxy_pass http://127.0.0.1:8000; }` | 花括号限定这组配置的范围，分号结束转发指令。这一块要放在恰当的 server 中。 |
| `FROM / COPY / CMD` | 镜像配方中的指令 | `CMD ["node", "app.js"]` | FROM 选基础镜像，COPY 复制文件。示例 CMD 给出容器启动时默认运行的程序和参数，启动时可以覆盖。 |
| `apiVersion / kind / spec` | Kubernetes 资源的版本、种类和期望状态 | `kind: Deployment` | 这是一个部署对象的种类。名字放在 metadata，想运行多少份等目标写在 spec，控制器再尝试满足它。 |
| `var. 与 &&` | Terraform 读取输入变量，并组合验证条件 | `var.copies >= 1 && var.copies <= 5` | 先读取输入的副本数，再要求两侧条件同时成立。若还要整数，可再比较 floor(var.copies) 与原值。 |

<a id="syntax-shell"></a>

## 终端、Bash 与 PowerShell

[从一段完整代码学起](terminal.md)　·　[参考文档](https://www.gnu.org/software/bash/manual/bash.html)　·　[PowerShell 引号](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_quoting_rules)　·　[管道](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines)　·　[环境变量](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables)　·　[npm](https://docs.npmjs.com/cli/v11/commands/npm-run/)　·　[Python 选项](https://docs.python.org/zh-cn/3/using/cmdline.html)　·　[curl](https://curl.se/docs/tutorial.html)

| 名字或写法 | 含义 | 看个例子 | 怎样读 |
| --- | --- | --- | --- |
| `命令 参数` | 先找程序，再看传给它什么 | `python check.py` | 让 Python 读取当前目录下的 check.py。脚本已在其他位置时要给正确路径。 |
| `- 与 --` | 许多命令用它们引出选项 | `node --version` | 询问安装的 Node.js 版本。同一字母在不同程序里可能有不同含义，用对应命令的帮助核实。 |
| `. 与 ..` | 当前目录和上一级目录 | `cd ../practice` | 在 Bash 中先从当前目录找上一级，再进入其中的 practice。不会创建缺少的目录。 |
| `./ 与 .\` | 显式从当前目录查找路径 | `.\.venv\Scripts\python.exe check.py` | 这是 Windows PowerShell 的例子。从当前文件夹里的虚拟环境启动 Python，运行 check.py。 |
| `/ 与 \` | 文件路径中的层次 | `practice/01-demo/index.html` | 先进入 practice，再进入 01-demo，最后找到文件。Windows 常用反斜杠，网页地址使用正斜杠。 |
| `" "` | 把含空格的内容当作一个参数 | `cd "my demo"` | 在 Bash 里目录名有空格也可以一次交给 cd。双引号内仍可展开变量。 |
| `' '` | 尽量按原样传文字 | `printf '%s\n' '$HOME'` | Bash 的单引号让第二个参数保留美元符号，屏幕看到 $HOME。改成双引号就会展开目录值。 |
| `#` | 脚本中的注释 | `pwd  # 看当前目录` | 在 Bash 脚本中，这里的井号及后面文字不会交给 pwd。当成路径或网址的一部分时要认清引号位置。 |
| `NAME=value` | Bash 中设变量或给一次命令提供环境 | `PORT=8000 node app.js` | 这次运行的 Node 进程能读到 PORT。Bash 此处等号两侧不加空格，PowerShell 写法不同。 |
| `$ 与 ${ }` | Bash 展开变量值 | `printf '%s\n' "${name}.txt"` | 如果 name 的值为 book，输出 book.txt。花括号分清变量名到哪里结束。 |
| `$( )` | Bash 把一条命令的输出放在这里 | `here="$(pwd)"` | 先运行 pwd，去掉末尾换行，再把输出保存到 here。使用它时写 "$here"。 |
| `\|` | 管道，把输出交给下一条命令 | `printf 'a\nb\n' \| wc -l` | Bash 中右侧统计收到的换行，得到 2。PowerShell 在自己的命令之间还可传对象。 |
| `> 与 >>` | 把输出写进文件 | `printf 'ok\n' >> demo.log` | 两个大于号会追加。单个大于号可能清空已有文件，只对自己准备的练习文件使用。 |
| `&& 与 \|\|` | Bash 依照前一条命令的成败决定下一条 | `cd demo && pwd` | 进入目录成功才显示路径。双竖线相反，前一条失败才运行后面的命令。 |
| `\ 换行` | Bash 用行末反斜杠续写同一命令 | `curl -i \` | 下一行接网址。反斜杠必须紧挨换行，后面多一个空格可能改变结果。PowerShell 的续行语法不同。 |
| `$?` | Bash 中看上一条命令的退出状态 | `printf '%s\n' "$?"` | 通常 0 表示成功，非零含义查该命令。PowerShell 的 $? 给出成功与否，原生程序的数值退出码看 $LASTEXITCODE。 |
| `Get- / Set-` | PowerShell 命令名常用动词加名词 | `Get-ChildItem -Name` | Get 表示读取，ChildItem 是里面的项目，-Name 让它只列名字。 |
| `-LiteralPath` | PowerShell 按给定文字解释路径 | `Set-Location -LiteralPath ".\practice"` | 把当前位置设为 practice。文件夹名即使含有方括号也按实际字符理解。 |
| `$env:` | 读写 PowerShell 当前进程的环境变量 | `$env:PORT = "8000"` | 之后从这个窗口启动的子程序通常也会收到该值。关闭窗口不会把本例设置永久留给后续窗口。 |
| `&` | PowerShell 按指定路径调用程序 | `& ".\.venv\Scripts\python.exe" --version` | 双引号里的路径是字符串，前面的 & 让 PowerShell 执行它。命令的参数另写在后面。 |
| `npm install` | 根据包名或项目清单准备依赖 | `npm install` | 在含 package.json 的练习目录运行，通常要联网。npm ci 则要求相符的锁文件，并会重建依赖目录。 |
| `npm run` | 执行项目自己定义的脚本 | `npm run build` | 先到 package.json 的 scripts 里找 build，再执行对应命令。不同项目的 build 可能完全不同。 |
| `python -m` | 让当前 Python 运行指定模块 | `python -m pip --version` | 检查这个 Python 使用的包安装工具及其位置。虚拟环境里要核对是否选中了目标解释器。 |
| `curl -i 与 -H` | 向地址请求资源并观察 HTTP 结果 | `curl -i http://127.0.0.1:8000/books` | 服务已启动时，-i 把响应头和正文一起显示。-H 后面可加一条请求头。在旧版 Windows PowerShell 可明确调用 curl.exe。 |
