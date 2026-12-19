import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "Svelte 动态图标", path: "/zh/docs/svelte/", description: "安装 kubai-icons-svelte，在 Svelte 5 和 SvelteKit 中使用 SVG 动态图标组件。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-svelte</code> 将每个图标封装为一个 Svelte 组件，要求 Svelte 5.20 或更高版本。</>}>Svelte</Title>
      <h2>安装</h2>
      <Code lang="bash" code="npm install kubai-icons-svelte" />
      <h2>用法</h2>
      <p>按名称导入图标，然后在模板中使用：</p>
      <Code lang="svelte" code={`<script>
  import { Folder, BellOff } from "kubai-icons-svelte";
</script>

<Folder size={28} color="#6366F1" />
<BellOff variant="soft" title="Muted" />`} />
      <h2>Props</h2>
      <p>Svelte 图标的 props 与 <Link href="/zh/docs/react/#props">React props 表格</Link>相同，CSS 类使用 <code>class</code>。切换型图标支持 <code>active</code>、<code>defaultActive</code> 和 <code>onActiveChange</code>。</p>
      <Code lang="svelte" code={`<script>
  import { Bookmark } from "kubai-icons-svelte";
  let active = $state(false);
</script>

<Bookmark bind:active />`} />
      <p>如果要决定每次切换是否生效，改为绑定一对 getter 和 setter。图标每次切换都会调用 setter，只有值真正改变时才会切换：</p>
      <Code lang="svelte" code={`<script>
  import { Bookmark } from "kubai-icons-svelte";
  let active = $state(false);
  let locked = $state(false);
</script>

<Bookmark bind:active={() => active, (value) => { if (!locked) active = value; }} />`} />
      <h2>风格与导入路径</h2>
      <p>从包根路径导入分层图标，从 <code>/duotone</code> 导入双色图标，从 <code>/line</code> 导入线性图标。线性图标还支持 <code>strokeWidth</code>。</p>
      <Code lang="svelte" code={`<script>
  import { Folder } from "kubai-icons-svelte";
  import { Folder as TwoToneFolder } from "kubai-icons-svelte/duotone";
  import { Folder as LineFolder } from "kubai-icons-svelte/line";
</script>

<Folder />
<TwoToneFolder />
<LineFolder strokeWidth={1.75} variant="line-duo" />`} />
      <h2>由父元素触发</h2>
      <p>要在悬停于整个按钮或按钮获得键盘焦点时播放动效，请在按钮上添加 <code>data-kubai-trigger</code>，并在图标上设置 <code>trigger=&quot;parent&quot;</code>：</p>
      <Code lang="svelte" code={`<script>
  import { Trash } from "kubai-icons-svelte";
</script>

<button data-kubai-trigger>
  <Trash size={18} trigger="parent" />
  Delete
</button>`} />
      <p>不想标记按钮时，可以设置 <code>trigger=&quot;auto&quot;</code>：图标会从外层最近的按钮、链接、tab、菜单项、开关或列表选项触发。哪些图标会保持静止，见<Link href="/zh/docs/guides/button-hover/#auto">由按钮触发动效</Link>。</p>
      <h2>按名称使用图标</h2>
      <p>在任意风格路径后添加 <code>/dynamic</code> 即可使用 <code>DynamicIcon</code>。它在服务端渲染一个空的占位元素，到浏览器中才加载图标。</p>
      <Code lang="svelte" code={`<script>
  import { DynamicIcon } from "kubai-icons-svelte/dynamic";
  let { name } = $props();
</script>

<DynamicIcon {name} />`} />
      <h2>服务端渲染</h2>
      <p>在 SvelteKit 中，按名称导入的图标在服务端渲染 SVG，动效在浏览器中添加，无需仅在客户端渲染的包装组件。</p>
      <h2>深层导入</h2>
      <p>在任意风格路径后添加 <code>/icons/&lt;name&gt;</code>，以默认导出形式导入单个图标：</p>
      <Code lang="js" code={`import Folder from "kubai-icons-svelte/icons/folder";
import LineFolder from "kubai-icons-svelte/line/icons/folder";`} />
      <p>Svelte 软件包由 <a href="https://github.com/smile-alive">@smile-alive</a> 贡献。</p>
    </Prose>
  );
}
