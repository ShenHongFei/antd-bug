### 问题
v6 development umd (dist/antd.js) 结合 react development 使用时，Form 组件报 hooks 顺序改变错误

最小可复现代码

#### index.tsx
```tsx
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { Form } from 'antd'


createRoot(
    document.querySelector('.root')
).render(<Root />)


function Root () {
    let [_, set_state] = useState(0)
    
    useEffect(() => {
        set_state(1)
    }, [ ])
    
    return <Form />
}
```

#### index.html
```html
<!doctype html>
<html>
    <head>
        <title>antd-bug</title>
        <meta charset='utf-8' />
        <script src='/dayjs.min.js' defer></script>
        <script src='/react.development.js' defer></script>
        <script src='/antd.js' defer></script>
        <script src='/index.js' type='module'></script>
    </head>
    <body>
        <div class='root'></div>
    </body>
</html>
```

调试后发现，其中的 `useFormWarning` hooks 在 development 模式下，第一次渲染走 `if ($[0] === Symbol.for("react.memo_cache_sentinel"))` 分支，第二次走 else 分支，导致调用的 hooks 不一致

![](./images/1.png)
![](./images/2.png)

不使用 umd (dist/antd.js) 而是直接打包整个 antd 则没有这个报错

以下是 dist/antd.js 中编译后的 `useFormWarning` 函数代码

```js
const names = {};
function useFormWarning(t0) {
  const $ = (0,compiler_runtime.c)(4);
  const {
    name
  } = t0;
  let t1;
  if ($[0] === Symbol.for("react.memo_cache_sentinel")) {
    t1 = (0,_util_warning.devUseWarning)("Form");
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  const warning = t1;
  let t2;
  let t3;
  if ($[1] !== name) {
    t2 = () => {
      if (name) {
        names[name] = (names[name] || 0) + 1;
         true ? warning(names[name] <= 1, "usage", "There exist multiple Form with same `name`.") : 0;
        return () => {
          names[name] = names[name] - 1;
        };
      }
    };
    t3 = [name];
    $[1] = name;
    $[2] = t2;
    $[3] = t3;
  } else {
    t2 = $[2];
    t3 = $[3];
  }
  external_root_React_commonjs2_react_commonjs_react_amd_react_.useEffect(t2, t3);
}
```

### 复现
```shell
npm install -g pnpm

git clone https://github.com/ShenHongFei/antd-bug.git

cd antd-bug

pnpm install

node ./start.js

# 打开 devtools 可以看到下面的错误
```

### 错误

![](images/3.png)

```
react.development.js:7578 React has detected a change in the order of Hooks called by Form. This will lead to bugs and errors if not fixed. For more information, read the Rules of Hooks: https://react.dev/link/rules-of-hooks

   Previous render            Next render
   ------------------------------------------------------
1. useContext                 useContext
2. useContext                 useContext
3. useContext                 useContext
4. useContext                 useContext
5. useContext                 useEffect
   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
updateHookTypesDev	@	react.development.js:7578
useEffect	@	react.development.js:26469
（匿名）	@	react.development.js:30238
useFormWarning	@	antd.js:68901
Form_InternalForm	@	antd.js:68960
react_stack_bottom_frame	@	react.development.js:25913
renderWithHooks	@	react.development.js:7671
updateForwardRef	@	react.development.js:9733
beginWork	@	react.development.js:12126
runWithFiberInDEV	@	react.development.js:881
performUnitOfWork	@	react.development.js:17650
workLoopSync	@	react.development.js:17478
renderRootSync	@	react.development.js:17459
performWorkOnRoot	@	react.development.js:16513
performWorkOnRootViaSchedulerTask	@	react.development.js:18966
performWorkUntilDeadline	@	react.development.js:30384
<Form>		
（匿名）	@	react.development.js:28985
Root	@	index.js:3368
react_stack_bottom_frame	@	react.development.js:25913
renderWithHooks	@	react.development.js:7671
updateFunctionComponent	@	react.development.js:10175
beginWork	@	react.development.js:11787
runWithFiberInDEV	@	react.development.js:881
performUnitOfWork	@	react.development.js:17650
workLoopSync	@	react.development.js:17478
renderRootSync	@	react.development.js:17459
performWorkOnRoot	@	react.development.js:16513
performWorkOnRootViaSchedulerTask	@	react.development.js:18966
performWorkUntilDeadline	@	react.development.js:30384
<Root>		
（匿名）	@	react.development.js:28985
（匿名）	@	index.js:3362
（匿名）	@	index.js:3371
```

