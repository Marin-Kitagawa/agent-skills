import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "静态 SVG 图标", path: "/zh/docs/static/", description: "每个 Kubai 图标的独立 SVG 文件，颜色固定，可用于图片标签、设计工具和不使用 JavaScript 的页面。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-static</code> 将每个图标提供为一个独立的 SVG 文件。颜色直接写入文件，无需脚本或样式表。</>}>
        静态 SVG
      </Title>
      <h2>安装</h2>
      <Code lang="bash" code="npm install kubai-icons-static" />
      <div className="my-5 space-y-5">
          <h2>文件</h2>
          <p>
            <code>svg/</code> 包含全部分层图标的默认蓝色（#5393FF）版本，<code>svg-soft/</code> 为蓝灰色的柔和（soft）变体；<code>svg-duotone/</code> 为默认配色的双色图标，<code>svg-duotone-mono/</code> 为使用 <code>currentColor</code>（浅色主体 40% 不透明度）的单色源双色图标；<code>svg-line/</code> 为 2px 线宽、使用 <code>currentColor</code> 的线性图标。
          </p>
          <p>
            分层图标文件为投影留出了额外边距：要与 24px 的动态分层图标视觉大小一致，请以 28px 显示。文件中的每个 <code>id</code> 都包含图标名称，因此同一页面可以内联多个图标。
          </p>
          <h2>CDN</h2>
          <p>也可通过 CDN 直接引用这些文件：</p>
        </div>
      <Code lang="html" code={`<img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/folder.svg" width="28" height="28" alt="" />`} />
      <div className="my-5 space-y-5">
        <h2>任意颜色</h2>
        <p>上面的文件只有两种颜色。需要其他主色时，可以通过 URL 请求图标，无法安装软件包的 Agent 和工具也能使用。</p>
      </div>
      <Code lang="html" code={`<img src="https://icons.kubai.design/api/icon/folder.svg?color=EC4899" width="28" height="28" alt="" />`} />
      <div className="my-5 space-y-5">
        <ul>
          <li><code>color</code>：六位十六进制颜色值，可带或不带 <code>#</code>，默认 5393FF。</li>
          <li><code>variant</code>：<code>color</code> 或 <code>soft</code>。</li>
          <li><code>badge</code>：带角标的图标使用，可填 <code>semantic</code> 或十六进制颜色值。</li>
          <li><code>size</code>：宽高像素，范围 16 到 2048，默认 96。</li>
        </ul>
      </div>
      <div className="my-5 space-y-5">
          <p>jsDelivr 会长期缓存指定确切版本的 URL。指定主版本的 URL（例如 <code>@0</code>）则会定期刷新，从而获取新版本。</p>
          <h2>自定义颜色</h2>
          <p>在<Link href="/zh/icons/">图标库</Link>中，可以选择颜色和样式，将图标下载为 SVG 或 PNG。这些文件使用普通的十六进制颜色值，Figma 等设计工具可以正确读取。</p>
          <h2>元数据</h2>
          <p><code>icons.json</code>、<code>duotone.json</code> 和 <code>line.json</code> 分别列出三种风格中每个图标的分类与标签（带角标的图标还包含基础图标与角标类型），<code>categories.json</code> 列出所有分类。</p>
          <h2>Xcode 与 Apple 平台</h2>
          <p>Xcode 的 Asset Catalog 和 <code>NSImage</code> 使用 Apple 自带的渲染器绘制 SVG 文件，它会以低分辨率渲染蒙版（mask），并且不显示投影。大多数分层图标文件（包括柔和样式），以及部分线性和双色文件都用到了蒙版，因此在 Xcode 中放大后会显得模糊。</p>
          <p>开发 SwiftUI 应用时，建议改用 <Link href="/zh/docs/swift/">Swift 软件包</Link>。它原生绘制全部三种风格的图标，在任何尺寸下都保持清晰，并带有动效。</p>
        </div>
      <div className="my-5 space-y-5">
        <h2>Iconify</h2>
        <p>线性图标和双色图标也收录在 <a href="https://iconify.design/">Iconify</a> 中，分别是 <a href="https://icon-sets.iconify.design/kubai-line/">kubai-line</a> 和 <a href="https://icon-sets.iconify.design/kubai-duotone/">kubai-duotone</a>。每次发布后，Iconify 会从这个软件包同步更新。Iconify 提供的是静态图标；需要悬停动效时，请使用<Link href="/zh/docs/">框架软件包</Link>。</p>
      </div>
      <Code lang="tsx" code={`import { Icon } from "@iconify/react";

<Icon icon="kubai-line:folder" width={24} />
<Icon icon="kubai-duotone:folder" width={24} />`} />
      <div className="my-5 space-y-5">
        <p>在构建时读取图标数据的工具，例如 UnoCSS、Tailwind CSS 的 Iconify 插件和 Astro Icon，使用 <code>@iconify-json/kubai-line</code> 和 <code>@iconify-json/kubai-duotone</code>。</p>
        <p>这些工具、Iconify API 和 Iconify 的 Figma 插件的具体用法见 <Link href="/zh/docs/guides/iconify/">Iconify 指南</Link>。</p>
      </div>
    </Prose>
  );
}
