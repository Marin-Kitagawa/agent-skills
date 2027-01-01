import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "简介", path: "/zh/docs/", description: "安装 Kubai Icons 分层 SVG 图标库，并在 React、Vue、Svelte、Solid、React Native、SwiftUI、Flutter、Rust、Go 和原生 JavaScript 中使用；也可直接使用静态 SVG。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={"Kubai Icons 是带悬停动效的开源分层 SVG 图标库。本页列出各个软件包，并说明图标的命名和版本规则。"}>
        简介
      </Title>
      <div className="my-5 space-y-5">
          <p>
            每个图标的各级色调都来自同一个主色。悬停时，图标呈现相应实物的运动：文件夹打开，信封拆开。每个图标都是一个独立的 ES 模块，其中包含静止状态的 SVG 代码和悬停动效。
          </p>
          <p>
            除了默认的分层图标外，各个软件包还提供 16 网格的<Link href="/zh/docs/guides/duotone/">双色面性图标</Link>（位于 <code>/duotone</code>）以及 24 网格、粗细可调且包含四种变体的<Link href="/zh/docs/guides/line/">线性图标</Link>（位于 <code>/line</code>）。各风格共用图标名称和悬停参数，区别见<Link href="/zh/docs/guides/styles/">选择风格</Link>。
          </p>
          <h2>软件包</h2>
          <table className="stack-phone">
            <thead><tr><th>包名</th><th>适用场景</th><th>文档</th></tr></thead>
            <tbody>
              <tr><td><code>kubai-icons-react</code></td><td>React 18+ 和 Next.js，支持服务端渲染</td><td><Link href="/zh/docs/react/">React 包</Link></td></tr>
              <tr><td><code>kubai-icons-vue</code></td><td>Vue 3.3+ 和 Nuxt</td><td><Link href="/zh/docs/vue/">Vue 包</Link></td></tr>
              <tr><td><code>kubai-icons-svelte</code></td><td>Svelte 5.20+ 和 SvelteKit</td><td><Link href="/zh/docs/svelte/">Svelte 包</Link></td></tr>
              <tr><td><code>kubai-icons-solid</code></td><td>Solid 1.9+ 和 SolidStart</td><td><Link href="/zh/docs/solid/">Solid 包</Link></td></tr>
              <tr><td><code>kubai-icons</code></td><td>原生 JavaScript 和 <code>&lt;kubai-icon&gt;</code> Web Component</td><td><Link href="/zh/docs/javascript/">JavaScript 包</Link></td></tr>
              <tr><td><code>kubai-icons-static</code></td><td>SVG 文件，用于 <code>&lt;img&gt;</code> 标签、设计工具和不使用 JavaScript 的页面</td><td><Link href="/zh/docs/static/">静态 SVG 包</Link></td></tr>
              <tr><td><code>kubai-icons-react-native</code></td><td>React Native 0.79+ 和 Expo，提供全部三种风格</td><td><Link href="/zh/docs/react-native/">React Native 包</Link></td></tr>
              <tr><td><code>KubaiIcons</code>（Swift）</td><td>iOS、macOS、visionOS、tvOS 和 watchOS 上的 SwiftUI，提供全部三种风格</td><td><Link href="/zh/docs/swift/">Swift 包</Link></td></tr>
              <tr><td><code>kubai_icons</code>（Flutter）</td><td>Flutter 支持的所有平台，提供全部三种风格</td><td><Link href="/zh/docs/flutter/">Flutter 包</Link></td></tr>
              <tr><td><code>kubai-icons</code>（Rust）</td><td>为任何 Rust 程序输出 SVG 画面，提供全部三种风格</td><td><Link href="/zh/docs/rust/">Rust 包</Link></td></tr>
              <tr><td><code>kubai-icons-nsh</code>（NSH）</td><td>基于 Native Shell（NSH）的 Rust 和 TSX 应用，提供全部三种风格</td><td><Link href="/zh/docs/nsh/">NSH 包</Link></td></tr>
              <tr><td><code>packages/mygo</code>（Go）</td><td>MyGo 原生界面，提供全部三种风格</td><td><Link href="/zh/docs/mygo/">MyGo 包</Link></td></tr>
              <tr><td><code>packages/nsgo</code>（Go）</td><td>桌面端、移动端和网页上的 NSGo 原生界面，提供全部三种风格</td><td><Link href="/zh/docs/nsgo/">NSGo 包</Link></td></tr>
            </tbody>
          </table>
          <p>如需在其他语言或框架中使用，请参阅非官方的<Link href="/zh/docs/community/">社区软件包</Link>。</p>
          <h2>快速上手</h2>
          <p>本例使用 React，其他环境请查看上面列出的软件包。首先安装：</p>
        </div>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>然后导入需要的图标：</p>
      <Code lang="tsx" code={`import { Folder, MailPlus } from "kubai-icons-react";

export default function App() {
  return (
    <>
      <Folder />                                 {/* 24px, in the text color */}
      <MailPlus size={32} color="#EC4899" />     {/* any CSS color */}
    </>
  );
}`} />
      <p>没有导入的图标，不会出现在用户下载的代码里：页面用到哪些图标，就只加载哪些。</p>
      <div className="my-5 space-y-5">
          <h2>图标名称</h2>
          <p>
            图标名称采用英文 kebab-case 格式：<code>folder</code>、<code>cloud-rain</code>、<code>arrow-up-right</code>。JavaScript、React、Vue、Svelte 和 Solid 包以 PascalCase 形式导出，例如 <code>CloudRain</code>；React、Vue、Svelte 和 Solid 还会同时导出 <code>CloudRainIcon</code>。静态文件保留 kebab-case 名称。<Link href="/zh/icons/">图标库</Link>可以按名称和标签搜索。
          </p>
          <p>
            许多基础图标还提供带角标的版本，例如 <code>folder-plus</code>、<code>user-check</code> 和 <code>calendar-clock</code>。表示可关闭功能的图标另有带斜线的版本，例如 <code>bell-off</code>。
          </p>
          <h2>版本规则</h2>
          <p>
            各个软件包遵循语义化版本规范，并同时发布。重命名或移除图标属于破坏性变更，重新绘制图标则不算。发布说明见 <a href={`${REPO}/releases`}>GitHub</a>。
          </p>
          <h2>更新</h2>
          <p>新图标随新版本发布。要使用新图标，请更新项目安装的软件包：</p>
        </div>
      <Code lang="bash" code={`npm install kubai-icons-react@latest    # React
npm install kubai-icons-vue@latest      # Vue
npm install kubai-icons-svelte@latest   # Svelte
npm install kubai-icons-solid@latest    # Solid
npm install kubai-icons@latest          # JavaScript and the web component
npm install kubai-icons-static@latest   # static SVG files
npm install kubai-icons-react-native@latest   # React Native`} />
      <div className="my-5 space-y-5">
          <p>
            Swift 软件包在 Xcode 中选择 <strong>File › Packages › Update to Latest Package Versions</strong> 更新。
          </p>
          <p>
            Flutter 软件包运行 <code>flutter pub upgrade --major-versions kubai_icons</code> 更新。
          </p>
          <p>
            Rust 软件包在 <code>Cargo.toml</code> 中调高 <code>kubai-icons</code> 的版本号来更新。
          </p>
          <p>
            Go 软件包再次对模块运行带 <code>@latest</code> 的 <code>go get</code> 即可更新。
          </p>
          <p>
            使用 <code>@0</code> 的 CDN 链接（例如 <code>kubai-icons@0</code>）会加载最新的 0.x 版本，不用改代码就能用上新图标。新版本发布后，CDN 可能需要一段时间才会切换过去。
          </p>
          <p>
            在<Link href="/zh/icons/">图标库</Link>中，“新增”分类列出最新版本加入的图标，每个新图标的详情面板会注明需要哪个版本。
          </p>
        </div>
    </Prose>
  );
}
