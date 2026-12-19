import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/iconify/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="线性图标和双色图标也收录在 Iconify 中，所以支持 Iconify 图标集的工具都可以使用它们：Iconify 组件、Tailwind CSS 和 UnoCSS 的 CSS 插件、Iconify API，以及 Iconify 的 Figma 插件。Iconify 提供的是静态图标，动效需要使用本图标库自己的软件包。">
        {page.zhTitle}
      </Title>
      <h2>两个图标集</h2>
      <table>
        <thead><tr><th>风格</th><th>Iconify 图标集</th><th>名称示例</th></tr></thead>
        <tbody>
          <tr><td>线性</td><td><a href="https://icon-sets.iconify.design/kubai-line/">kubai-line</a></td><td><code>kubai-line:folder</code></td></tr>
          <tr><td>双色</td><td><a href="https://icon-sets.iconify.design/kubai-duotone/">kubai-duotone</a></td><td><code>kubai-duotone:folder</code></td></tr>
        </tbody>
      </table>
      <p>Iconify 的图标名称由图标集前缀和图标名组成，中间用冒号连接。图标名与本图标库一致，所以 <code>kubai-icons-react/line</code> 中的 <code>Folder</code> 对应 <code>kubai-line:folder</code>。Iconify 从 <Link href="/zh/docs/static/">kubai-icons-static</Link> 软件包读取这两个图标集，并在每次发布后更新。分层风格没有收录到 Iconify：它的图标用到了渐变、滤镜，有些还包含文字，而 Iconify 图标集不支持这些内容。</p>
      <h2>颜色</h2>
      <p>两个图标集都使用 <code>currentColor</code>，所以图标会跟随周围文字的颜色，Iconify 的各种工具也都可以设置颜色。</p>
      <ul>
        <li><strong>kubai-line</strong> 是 <code>outline</code> 变体，线宽 2px。</li>
        <li><strong>kubai-duotone</strong> 只用一种颜色的两种深浅：点缀部分为原色，主体为 40% 不透明度。在白色背景上，它与双色软件包的默认效果相同；在其他背景上，主体会透出背景色。</li>
      </ul>
      <h2>Web Component</h2>
      <p>Iconify 的 <code>&lt;iconify-icon&gt;</code> 元素可以在纯 HTML 和大多数框架中使用。它从 Iconify API 加载图标数据，并在 Shadow DOM 中渲染 SVG：</p>
      <Code lang="html" code={`<script src="https://code.iconify.design/iconify-icon/3.0.0/iconify-icon.min.js"></script>

<iconify-icon icon="kubai-line:folder" width="24" style="color: #5A76F2"></iconify-icon>
<iconify-icon icon="kubai-duotone:folder" width="24"></iconify-icon>`} />
      <p>使用打包工具时，可以运行 <code>npm install iconify-icon</code>，再 <code>import &quot;iconify-icon&quot;</code>，代替 script 标签。如果想在不使用构建工具的情况下获得带悬停动效的同款图标，请使用<Link href="/zh/docs/guides/no-build/">本图标库的 <code>&lt;kubai-icon&gt;</code></Link>。</p>
      <h2>React、Vue 和 Svelte</h2>
      <p>Iconify 的组件同样会在首次渲染图标时从 API 加载图标数据：</p>
      <Code lang="bash" code="npm install @iconify/react" />
      <Code lang="tsx" code={`import { Icon } from "@iconify/react";

<Icon icon="kubai-line:folder" width={24} />
<Icon icon="kubai-duotone:folder" width={24} style={{ color: "#5A76F2" }} />`} />
      <p>Vue 使用 <code>@iconify/vue</code>（<code>import {"{ Icon }"} from &quot;@iconify/vue&quot;</code>），Svelte 使用 <code>@iconify/svelte</code>（<code>import Icon from &quot;@iconify/svelte&quot;</code>），<code>icon</code> 属性的写法相同。React 组件只在浏览器中绘制图标，Vue 和 Svelte 组件也不是为服务端渲染设计的。在 Next.js、Nuxt 等使用服务端渲染的项目中，Iconify 建议使用 Web Component；下面的 CSS 插件也可以使用。</p>
      <h2>不依赖 Iconify API</h2>
      <p>如果想把图标数据打包进项目，而不是在运行时加载，可以安装图标集的数据包，并把它添加到组件中：</p>
      <Code lang="bash" code="npm install @iconify-json/kubai-line" />
      <Code lang="tsx" code={`import { Icon, addCollection } from "@iconify/react";
import { icons } from "@iconify-json/kubai-line";

addCollection(icons);

<Icon icon="kubai-line:folder" width={24} />`} />
      <p>这样会打包整个图标集。如果只想包含用到的图标，可以使用下面的 CSS 插件在构建时生成。</p>
      <h2>Tailwind CSS</h2>
      <p>Iconify 的 Tailwind CSS 4 插件会为用到的每个图标生成一个 <code>icon-[…]</code> 类。类名中的前缀和图标名之间用两个连字符连接：</p>
      <Code lang="bash" code="npm install -D @iconify/tailwind4 @iconify-json/kubai-line @iconify-json/kubai-duotone" />
      <Code lang="css" code={`@import "tailwindcss";
@plugin "@iconify/tailwind4";`} />
      <Code lang="html" code={`<span class="icon-[kubai-line--folder] size-6 text-blue-500"></span>
<span class="icon-[kubai-duotone--folder] size-6"></span>`} />
      <p>图标以 CSS 遮罩的形式渲染，填充色是文字颜色，所以文字颜色类可以直接改变图标颜色，双色图标的主体也会保持 40% 不透明度。Tailwind CSS 3 需要使用 Iconify 的另一个插件 <code>@iconify/tailwind</code>。</p>
      <h2>UnoCSS</h2>
      <p>UnoCSS 的图标预设读取同样的数据包。这个预设内置了一份 Iconify 图标集列表，目前还没有包含这两个图标集，所以需要在 <code>iconifyCollectionsNames</code> 中列出：</p>
      <Code lang="bash" code="npm install -D @unocss/preset-icons @iconify-json/kubai-line @iconify-json/kubai-duotone" />
      <Code lang="ts" code={`import { defineConfig } from "unocss";
import presetIcons from "@unocss/preset-icons";

export default defineConfig({
  presets: [presetIcons({ iconifyCollectionsNames: ["kubai-line", "kubai-duotone"] })],
});`} />
      <Code lang="html" code={`<span class="i-kubai-line-folder"></span>
<span class="i-kubai-duotone:folder"></span>`} />
      <p><code>i-kubai-line-folder</code> 和 <code>i-kubai-line:folder</code> 两种写法都可以。</p>
      <h2>通过 URL 获取 SVG</h2>
      <p>Iconify API 可以把任意图标输出为 SVG 文件，用于 <code>&lt;img&gt;</code>、CSS 背景，以及能从 URL 导入图片的工具。作为图片加载的 SVG 无法继承文字颜色，所以需要传入 <code>color</code>，其中的 <code>#</code> 要写成 <code>%23</code>：</p>
      <Code lang="text" code={`https://api.iconify.design/kubai-line/folder.svg?color=%235A76F2&height=24`} />
      <ul>
        <li><code>color</code>：替换 <code>currentColor</code>。不设置时图标为黑色。</li>
        <li><code>width</code> 和 <code>height</code>：尺寸。只设置其中一个时，另一个按比例计算。</li>
        <li><code>box=1</code>：添加一个与图标同样大小的空白矩形，避免 Sketch 等设计工具裁掉图标周围的空白。</li>
        <li><code>download=1</code>：让浏览器下载文件。</li>
      </ul>
      <p>分层风格请使用本站自己的地址 <code>https://icons.kubai.design/api/icon/folder.svg</code>，说明见<Link href="/zh/docs/guides/figma/">在设计工具中使用</Link>。</p>
      <h2>Figma</h2>
      <p><a href="https://www.figma.com/community/plugin/735098390272716381/iconify">Iconify 的 Figma 插件</a>由 Iconify 开发，可以免费使用。它以矢量形式导入图标，可以在 Figma、Figma Slides 和 FigJam 中使用。</p>
      <ol>
        <li>打开插件的 Community 页面，点击 <strong>Open in Figma</strong>。之后可以在任意文件的 <strong>Plugins</strong>（插件）菜单中启动它。</li>
        <li>在插件主页的图标集列表中打开 <strong>Kubai Line</strong> 或 <strong>Kubai Two-tone</strong>，也可以搜索图标名，例如 <em>folder</em>。插件会打开上次访问的页面，所以下次启动时会回到这个图标集。</li>
        <li>点击图标将其选中。两个图标集都是单色的，所以底部会显示颜色选择器，其中有最近使用的颜色和文件中的颜色样式。请在导入前选好颜色。</li>
        <li>点击 <strong>Import Icon</strong>，或者把图标拖到画布上。图标的信息按钮中也有快捷按钮，可以把它导入为组件或框架。</li>
      </ol>
      <p>线性图标导入后是描边，可以在 Figma 中调整线宽。双色图标会使用你选择的颜色，主体为 40% 不透明度。插件从 Iconify API 加载图标，所以需要联网。分层图标，或者插件无法实现的颜色（例如单独设置浅色），请按<Link href="/zh/docs/guides/figma/">在设计工具中使用</Link>中的方法，从图标库复制或下载。</p>
      <h2>Iconify 与软件包的区别</h2>
      <table>
        <thead><tr><th></th><th>Iconify</th><th>Kubai Icons 软件包</th></tr></thead>
        <tbody>
          <tr><td>悬停动效</td><td>无</td><td>有</td></tr>
          <tr><td>风格</td><td>线性和双色</td><td>分层、双色和线性</td></tr>
          <tr><td>线性图标</td><td>outline 变体，线宽 2px</td><td>任意线宽和四种变体</td></tr>
          <tr><td>双色图标的颜色</td><td>一种颜色，主体为 40% 不透明度</td><td>主色和单独的浅色（<code>--kd-b</code>）</td></tr>
          <tr><td>设计工具</td><td>Iconify 的 Figma 插件</td><td>从图标库复制或下载</td></tr>
        </tbody>
      </table>
      <p>需要动效时，请安装对应框架的软件包：<Link href="/zh/docs/react/">React</Link>、<Link href="/zh/docs/vue/">Vue</Link>、<Link href="/zh/docs/svelte/">Svelte</Link>、<Link href="/zh/docs/solid/">Solid</Link> 或 <Link href="/zh/docs/javascript/">JavaScript 和 Web Component</Link>。图标名称不变，所以从 Iconify 迁移只需要更换组件。另请参阅<Link href="/zh/docs/guides/line/">线性风格</Link>和<Link href="/zh/docs/guides/duotone/">双色风格</Link>。</p>
      <p>开发 iOS 和 macOS 应用时，可以使用 <Link href="/zh/docs/swift/">Swift 软件包</Link>，它在 SwiftUI 中原生绘制全部三种风格的图标，动效与网页版相同。</p>
      <Faq
        heading="常见问题"
        items={[
          { q: "为什么新图标还没有出现在 Iconify 上？", a: "Iconify 从 npm 上的 kubai-icons-static 软件包读取图标集，并按自己的节奏更新，所以新图标会在发布后一段时间才出现。在此之前，请通过软件包或静态文件使用这个图标。" },
          { q: "Iconify 上的图标可以用于商业项目吗？", a: "可以。两个图标集都采用 MIT 许可证，与软件包相同。Iconify 在每个图标集的页面上都标明了许可证。" },
          { q: "为什么双色图标在深色背景上看起来不一样？", a: "它的主体是图标颜色的 40% 不透明度，所以会透出背景色。在白色背景上，它与双色软件包的效果一致。如果需要固定的浅色，请使用软件包并设置 --kd-b。" },
        ]}
      />
    </Prose>
  );
}
