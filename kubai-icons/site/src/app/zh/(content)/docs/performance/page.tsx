import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "性能", path: "/zh/docs/performance/", description: "Kubai Icons 的软件包如何影响打包体积和运行开销：每个图标一个模块，支持摇树优化，动效代码只在图标运动时运行。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={"本页说明这些软件包对打包体积和运行开销的影响，以及如何渲染大量图标。"}>
        性能
      </Title>
      <div className="my-5 space-y-5">
          <h2>图标的加载与运行</h2>
          <ul>
            <li><strong>每个图标一个模块。</strong>图标模块没有副作用，打包工具会移除未导入的图标。压缩并 gzip 后，第一个 React 或 Vue 图标约增加 4 KB（含共享运行时），之后每个图标约增加 0.6 KB。</li>
            <li><strong>预渲染的 SVG 代码。</strong>静止状态以字符串形式发布，无论在服务器还是浏览器中，首次绘制前都无需计算。</li>
            <li><strong>按需运行动效。</strong>动效代码只在图标运动时运行，动效结束即停止。静止的图标不运行任何代码：只有鼠标移上来、点击或键盘聚焦时，动效才开始。</li>
            <li><strong>共享代码。</strong>所有图标共用一个几何模块，所有动态图标共用一个运行时，因此浏览器和 CDN 只需缓存一份。</li>
            <li><strong>用 CSS 控制颜色。</strong>更改整页图标的颜色只需改动一处 CSS，图标不会重新渲染。</li>
          </ul>
          <h2>大量图标</h2>
          <p>每个图标都使用 SVG 滤镜生成阴影和高光。如果要展示数百个图标，请只渲染可见的行，或者在 <code>&lt;img&gt;</code> 标签中使用<Link href="/zh/docs/static/">静态 SVG 文件</Link>，浏览器只需将其光栅化一次。</p>
          <h2>侧边栏、工具栏和图标墙</h2>
          <p>分层图标的阴影和高光由 SVG 滤镜生成，图标每次重绘时，浏览器都要重新计算这些滤镜。绘制在同一个合成层里的图标会一起重绘，因此只要有一个图标在运动，或者父元素不断重绘，旁边的图标也会一起重绘。10 到 30 个动态图标排得很近时需要注意这一点，例如侧边栏、导航列表、工具栏和图标墙。</p>
          <p>让每个图标使用独立的合成层：在包裹图标的元素上设置 <code>will-change: transform</code>，例如导航项里放图标的元素或网格的单元格，并且始终保留这条样式。</p>
        </div>
      <Code lang="tsx" code={`import { Folder } from "kubai-icons-react";

export function NavItem() {
  return (
    <a href="/files" className="nav-item">
      <span className="icon-slot">
        <Folder size={20} trigger="auto" />
      </span>
      Files
    </a>
  );
}`} />
      <Code lang="css" code={`.icon-slot {
  display: inline-flex;
  will-change: transform;
}`} />
      <div className="my-5 space-y-5">
          <p>不要把 <code>will-change</code> 设置在 <code>&lt;svg&gt;</code> 本身。带滤镜的 SVG 单独成为一个合成层时，Safari 绘制出的位置会有不到一像素的偏差；如果只在图标运动时添加合成层，阴影和高光会在动效开始和结束时各偏移一次。Chromium 按整像素放置合成层，因此包裹元素的尺寸不是整数时，两个图标之间的间距可能相差 1px，图标本身仍然清晰。</p>
          <p>然后检查是什么让这个区域不断重绘：</p>
          <ul>
            <li>图标上方或旁边的元素使用了 <code>backdrop-filter</code>；</li>
            <li>折叠或展开的过渡改变的是 <code>width</code>，而不是 <code>transform</code>；</li>
            <li>一直运行的动画，与图标绘制在同一个合成层里。</li>
          </ul>
          <p><Link href="/zh/docs/guides/line/">线性</Link>和<Link href="/zh/docs/guides/duotone/">双色</Link>风格不使用滤镜，悬停动效与分层图标相同，重绘开销小得多，适合密集列表里的小图标。</p>
          <h2>深层导入</h2>
          <p>开发服务器通常会加载整个包的入口文件，而入口文件引用了所有图标。为避免此情况，请从各图标自身的文件导入：</p>
        </div>
      <Code lang="ts" code={`import Folder from "kubai-icons-react/icons/folder";`} />
    </Prose>
  );
}
