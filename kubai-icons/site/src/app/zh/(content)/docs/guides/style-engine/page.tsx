import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { StyleCommandNote } from "@/components/style-command-note";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/style-engine/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="风格引擎让同一套线性图标在圆润与锐利之间平滑过渡——在图标库中调好造型，运行一条命令即可应用到整个项目。">
        {page.zhTitle}
      </Title>
      <h2>调节风格</h2>
      <p>打开<Link href="/zh/icons/?style=line">图标库</Link>并切换到线性风格，拖动<strong>风格引擎</strong>滑块，图标便会从默认的圆润造型一路过渡到中性、利落直至锐利。圆角半径、曲率衔接、部件间距与线条端点会随滑块协同变化；如需单独控制某一维度，点击滑块右侧的<strong>分项微调</strong>按钮即可展开各项参数。</p>
      <table>
        <thead><tr><th>预设</th><th>数值</th><th>造型特征</th></tr></thead>
        <tbody>
          <tr><td>圆润 <code>round</code></td><td>0</td><td>默认造型：大半径平滑圆角与圆形端点，线条饱满温和</td></tr>
          <tr><td>中性 <code>neutral</code></td><td>33</td><td>适度收拢圆角半径与曲率过渡，兼顾亲和感与秩序感</td></tr>
          <tr><td>利落 <code>crisp</code></td><td>67</td><td>紧凑统一的圆弧转角与更近的部件间距，贴近常见商务界面图标</td></tr>
          <tr><td>锐利 <code>sharp</code></td><td>100</td><td>干脆的直角转折与平头端点，同时保留云朵、心形等图标原有的弧线</td></tr>
        </tbody>
      </table>
      <p>风格引擎并非简单地将圆角裁成直角，而是按目标参数重新计算每个图标的几何路径：相邻部件之间始终留出足够的间距，细小结构在小字号下依然通透，平头端点也会自动延伸至与圆头相同的视觉长度，外轮廓也保持在原有视觉框内。</p>
      <h2>接入项目</h2>
      <p>请先确认项目已安装 <code>0.32.0</code> 或更高版本的 Kubai 图标包，并从 <code>line</code> 子路径按名导入线性图标（导入方式详见<Link href="/zh/docs/guides/line/">线性风格指南</Link>）。随后在项目根目录执行：</p>
      <Code lang="bash" code="npx kubai-icons-style@latest sharp" />
      <StyleCommandNote />
      <p>CLI 会扫描项目中实际引用的线性图标，按指定风格重新生成几何数据，输出至 <code>src/kubai-line.js</code>（TypeScript 项目为 <code>.ts</code>，Svelte 项目为同名组件目录），并自动将代码中的导入路径改写至该本地模块：</p>
      <Code lang="tsx" code={`- import { Folder, Lock } from "kubai-icons-react/line";
+ import { Folder, Lock } from "./kubai-line.js";`} />
      <p>组件名称、Props 与悬停动效均保持不变，其余业务代码无需改动。请将生成的文件随项目一并提交至版本库，切勿手动编辑——后续再次运行命令时会自动覆盖更新。</p>
      <h2>常用命令</h2>
      <table className="stack-phone">
        <thead><tr><th>场景</th><th>命令</th></tr></thead>
        <tbody>
          <tr><td>预览将要修改的文件，不实际写入磁盘</td><td><code>npx kubai-icons-style@latest sharp --dry-run</code></td></tr>
          <tr><td>切换为任意预设名称或 0–100 之间的数值</td><td><code>npx kubai-icons-style@latest 50</code></td></tr>
          <tr><td>项目新引入线性图标后，按当前风格重新生成</td><td><code>npx kubai-icons-style@latest</code></td></tr>
          <tr><td>分项指定圆角、曲率、间距与端点样式</td><td><code>npx kubai-icons-style@latest --corners 20 --curves 0 --spacing 50 --ends flat</code></td></tr>
          <tr><td>恢复默认的圆润造型，还原导入路径并清理生成文件</td><td><code>npx kubai-icons-style@latest round</code></td></tr>
        </tbody>
      </table>
      <p>在 Monorepo 中可通过 <code>--dir packages/web</code> 指定子项目目录；如需更改生成文件的位置，可通过 <code>--out src/icons/kubai-line</code> 指定输出路径（文件名须保留为 <code>kubai-line</code>）。</p>
      <h2>支持范围</h2>
      <p>命令行重绘目前面向线性图标，支持 React、Vue、Svelte、Solid、React Native 与原生 JavaScript 项目。在网页端的<Link href="/zh/icons/?style=line">图标库</Link>中切换风格后，直接复制或下载的 SVG、PNG 以及 HTML 代码片段同样会按当前所选风格输出，可直接用于 Figma 等设计工具或静态页面。分层图标、双色图标、<code>&lt;kubai-icon&gt;</code> Web Component、<code>kubai-icons-static</code> 静态包以及 Swift、Flutter、Rust、NSH、Go 软件包暂不支持风格重绘，仍保持默认造型。</p>
      <p>由于 CLI 通过静态分析按名导入来收集图标，采用 <code>import * as</code>、动态 <code>import()</code> 或 <code>line/dynamic</code> 加载的图标无法在构建前静态改写，运行时仍显示默认的圆润造型；命令执行结束后会列出涉及此类写法的文件位置，方便排查。</p>
      <h2>版本演进与反馈</h2>
      <p>风格引擎目前处于 Alpha 阶段。随着几何与视觉补偿算法持续精进，同一组参数在后续版本中的局部造型可能会有细微优化。为此引擎维护独立的版本号——在图标库中悬停或点击 alpha 标签即可查看，也会写入生成文件的头部注释，便于随时核对项目中图标对应的引擎版本。若在某个数值下发现图标造型不理想，欢迎前往 <a href="https://github.com/kubai087/kubai-icons/issues">GitHub Issues</a> 反馈。</p>
    </Prose>
  );
}
