import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { SharedWall } from "@/learn/style-walls";

const HREF = "/docs/guides/styles/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="本页说明三种图标风格的外观、适用场景和切换方法。">
        {page.zhTitle}
      </Title>
      <SharedWall />
      <h2>风格对比</h2>
      <table className="stack-phone">
        <thead><tr><th>风格</th><th>外观</th><th>适用场景</th><th>专有设置</th></tr></thead>
        <tbody>
          <tr><td className="whitespace-nowrap"><Link href="/zh/docs/customize/">分层</Link>（默认）</td><td>同一颜色的多级色调，分层叠放</td><td>营销页和大尺寸图标</td><td><code>variant</code> 切换 color 或 soft 样式，<code>badgeColor</code> 设置角标颜色</td></tr>
          <tr><td><Link href="/zh/docs/guides/duotone/">双色</Link></td><td>16 网格的实心图形，浅色主体加主色点缀</td><td>导航、按钮、列表和标签页，16–48 像素</td><td><code>--kd-b</code> 设置浅色</td></tr>
          <tr><td><Link href="/zh/docs/guides/line/">线性</Link></td><td>24 网格的圆角描边</td><td>和文字并排的界面图标，16–32 像素</td><td><code>strokeWidth</code>、四种变体和<Link href="/zh/docs/guides/style-engine/">风格引擎</Link></td></tr>
        </tbody>
      </table>
      <h2>通过 import 路径切换风格</h2>
      <p>图标库有三种风格：分层、双色和线性。同一个图标在各风格中的名称和参数相同，切换风格只需修改一行 import。每个软件包都提供 <code>duotone</code> 和 <code>line</code> 路径：</p>
      <Code lang="tsx" code={`// 分层
import { Folder, BellOff } from "kubai-icons-react";
// 双色
import { Folder, BellOff } from "kubai-icons-react/duotone";
// 线性
import { Folder, BellOff } from "kubai-icons-react/line";

<Folder size={24} color="#5A76F2" />`} />
      <table className="stack-phone">
        <thead><tr><th>软件包</th><th>分层</th><th>双色</th><th>线性</th></tr></thead>
        <tbody>
          <tr><td>React</td><td><code>kubai-icons-react</code></td><td><code>kubai-icons-react/duotone</code></td><td><code>kubai-icons-react/line</code></td></tr>
          <tr><td>Vue</td><td><code>kubai-icons-vue</code></td><td><code>kubai-icons-vue/duotone</code></td><td><code>kubai-icons-vue/line</code></td></tr>
          <tr><td>Svelte</td><td><code>kubai-icons-svelte</code></td><td><code>kubai-icons-svelte/duotone</code></td><td><code>kubai-icons-svelte/line</code></td></tr>
          <tr><td>Solid</td><td><code>kubai-icons-solid</code></td><td><code>kubai-icons-solid/duotone</code></td><td><code>kubai-icons-solid/line</code></td></tr>
          <tr><td>React Native</td><td><code>kubai-icons-react-native/layered</code></td><td><code>kubai-icons-react-native/duotone</code></td><td><code>kubai-icons-react-native/line</code></td></tr>
          <tr><td>JavaScript</td><td><code>kubai-icons</code></td><td><code>kubai-icons/duotone</code></td><td><code>kubai-icons/line</code></td></tr>
          <tr><td>Web Component</td><td>不写 <code>icon-style</code></td><td><code>icon-style=&quot;duotone&quot;</code></td><td><code>icon-style=&quot;line&quot;</code></td></tr>
          <tr><td>静态 SVG</td><td><code>svg/folder.svg</code></td><td><code>svg-duotone/folder.svg</code></td><td><code>svg-line/folder.svg</code></td></tr>
        </tbody>
      </table>
      <p>静态文件位于 <code>kubai-icons-static</code> 中。双色与线性图标的总数少于含角标变体的分层图标，其中大部分与分层图标同名，少数只存在于单一风格。完整列表见 <code>kubai-icons/duotone/icons.json</code> 和 <code>kubai-icons/line/icons.json</code>，仅在单一风格中提供的图标标有 <code>only: true</code>。线性图标还支持粗细调节、四种变体，以及从圆润到锐利的<Link href="/zh/docs/guides/style-engine/">风格引擎</Link>，详见<Link href="/zh/docs/guides/line/">线性风格</Link>。</p>
      <h2>Swift、Flutter、Rust 和 Go</h2>
      <p>这些软件包包含全部三种风格，用不同的名称调用：</p>
      <table className="stack-phone">
        <thead><tr><th>软件包</th><th>分层</th><th>双色</th><th>线性</th></tr></thead>
        <tbody>
          <tr><td><Link href="/zh/docs/swift/">Swift</Link></td><td><code>KubaiIcon</code></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiLineIcon</code></td></tr>
          <tr><td><Link href="/zh/docs/flutter/">Flutter</Link></td><td><code>KubaiIcon</code></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiLineIcon</code></td></tr>
          <tr><td><Link href="/zh/docs/rust/">Rust</Link></td><td><code>layered::folder()</code></td><td><code>duotone::folder()</code></td><td><code>line::folder()</code></td></tr>
          <tr><td><Link href="/zh/docs/nsh/">NSH</Link></td><td><code>{"<LayeredIcon icon={Folder} />"}</code></td><td><code>{"<DuotoneIcon icon={Folder} />"}</code></td><td><code>{"<LineIcon icon={Folder} />"}</code></td></tr>
          <tr><td><Link href="/zh/docs/mygo/">MyGo</Link></td><td><code>kubai.Folder()</code></td><td><code>duotone.Folder()</code></td><td><code>line.Folder()</code></td></tr>
          <tr><td><Link href="/zh/docs/nsgo/">NSGo</Link></td><td><code>kubai.Folder()</code></td><td><code>duotone.Folder()</code></td><td><code>line.Folder()</code></td></tr>
        </tbody>
      </table>
      <p>以 <code>folder-plus</code> 为例，在 Swift 和 Flutter 中写作 <code>folderPlus</code>，在 Rust 中写作 <code>folder_plus</code>，在 Go 中写作 <code>FolderPlus</code>。</p>
      <Faq
        heading="常见问题"
        items={[
          { q: "一个页面中能否混用不同风格？", a: "可以，但建议每个区域只用一种风格，例如工具栏用线性图标、宣传页用分层图标。同一物体在两种风格中名称相同，把某个区域换成另一种风格只需修改一行 import。" },
          { q: "为什么有的图标没有三种风格？", a: "双色和线性图标优先覆盖常用的界面功能。可暂时使用其他风格的同名图标，或用 kubai-duotone、kubai-line Skill 自行绘制。" },
          { q: "不使用 JavaScript 能否使用这些图标？", a: "可以。标记在服务端渲染，`kubai-icons-static` 中每种风格的每个图标都有独立的文件。只有悬停动效需要脚本。" },
        ]}
      />
    </Prose>
  );
}
