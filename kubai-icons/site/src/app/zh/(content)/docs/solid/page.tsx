import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Solid 动态图标", path: "/zh/docs/solid/", description: "安装 kubai-icons-solid，在 Solid 1.9+ 和 SolidStart 中使用带悬停动效的 SVG 组件。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-solid</code> 提供带动效的 SVG 组件，适用于 Solid 1.9+ 和 SolidStart。</>}>
        Solid
      </Title>
      <h2>安装</h2>
      <Code lang="bash" code="npm install kubai-icons-solid" />

      <h2>用法</h2>
      <Code lang="tsx" code={`import { Folder } from "kubai-icons-solid";

<Folder size={28} color="#6366F1" />`} />

      <h2>风格与导入路径</h2>
      <div data-scrollbar className="overflow-x-auto">
        <table>
          <thead><tr><th>风格</th><th>导入路径</th></tr></thead>
          <tbody>
            <tr><td>分层</td><td><code>kubai-icons-solid</code></td></tr>
            <tr><td><Link href="/zh/docs/guides/duotone/">双色</Link></td><td><code>kubai-icons-solid/duotone</code></td></tr>
            <tr><td><Link href="/zh/docs/guides/line/">线性</Link></td><td><code>kubai-icons-solid/line</code></td></tr>
          </tbody>
        </table>
      </div>
      <p>在任一风格的导入路径后加上 <code>/icons/&lt;name&gt;</code>，即可使用单独图标的默认导出。线性图标还支持 <code>strokeWidth</code>。</p>

      <h2>动效与服务端渲染</h2>
      <p>具名图标在服务端渲染 SVG，在浏览器中绑定悬停动效。用 <code>trigger="parent"</code> 或 <code>trigger="auto"</code> 从外层按钮触发动效，或通过 <code>hover</code> 控制。切换型图标支持 <code>active</code> 和 <code>onActiveChange</code>。</p>
      <p>如果图标名称要到运行时才能确定，在对应的导入路径后加上 <code>/dynamic</code>，使用 <code>DynamicIcon</code>。它在服务端显示占位内容，到浏览器中再加载图标。</p>
      <Code lang="tsx" code={`import { DynamicIcon } from "kubai-icons-solid/dynamic";

<DynamicIcon name="folder" size={28} />`} />
    </Prose>
  );
}
