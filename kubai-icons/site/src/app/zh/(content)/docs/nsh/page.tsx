import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { NSH_PACKAGE, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Native Shell（NSH）动态图标", path: "/zh/docs/nsh/", description: "添加 kubai-icons-nsh 软件包，在 Native Shell（NSH）的 Rust 或 TSX 应用中原生绘制分层、双色和线性图标及其悬停动效。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-nsh</code> 是用于 <a href="https://github.com/longbridge/nsh">Native Shell</a>（NSH）应用的软件包，支持 Rust 和 TSX。分层、双色和线性图标由 NSH 直接绘制，悬停动效与网页版相同，不使用 WebView。</>}>NSH</Title>
      <h2>安装</h2>
      <p>TSX 应用：</p>
      <Code lang="bash" code={`nsh add ${NSH_PACKAGE}`} />
      <p>Rust 应用：</p>
      <Code lang="bash" code={`cargo add ${NSH_PACKAGE}`} />
      <p>要求 NSH 0.11 或更高版本。版本号与 npm 软件包保持一致。</p>
      <h2>在 TSX 中使用</h2>
      <p>每种风格是一个模块，包含一个组件和每个图标对应的常量：<code>alarm-clock</code> 写作 <code>AlarmClock</code> 或 <code>AlarmClockIcon</code>。</p>
      <Code lang="tsx" code={`import { LineIcon, TrashIcon } from "kubai-icons-nsh/line";
import { DuotoneIcon, CameraIcon } from "kubai-icons-nsh/duotone";
import { LayeredIcon, FolderPlusIcon } from "kubai-icons-nsh/layered";

<LineIcon icon={TrashIcon} size={20} strokeWidth={1.5} label="Delete" />
<DuotoneIcon icon={CameraIcon} color="#5a76f2" />
<LayeredIcon icon={FolderPlusIcon} semanticBadge />`} />
      <h2>在 Rust 中使用</h2>
      <p>图标使用 <Link href="/zh/docs/rust/">Rust 包</Link>中的函数：<code>alarm-clock</code> 写作 <code>alarm_clock</code>。名称拼错时无法通过编译。</p>
      <Code lang="rust" code={`use kubai_icons_nsh::{duotone, duotone_icon, layered, layered_icon, line, line_icon};
use nsh_core::prelude::*;

#[component]
fn Icons() -> impl IntoElement {
    view()
        .flex_row()
        .child(line_icon().icon(line::trash()).size(20.0).label("Delete"))
        .child(duotone_icon().icon(duotone::camera()))
        .child(layered_icon().icon(layered::folder_plus()).semantic_badge(true))
}`} />
      <h2>动效</h2>
      <ul>
        <li>分层和双色图标在悬停期间保持姿态，悬停结束后返回。</li>
        <li>线性图标播放一次，循环动效会一直重复到指针离开。</li>
      </ul>
      <p>系统开启“减弱动态效果”时，分层和双色图标直接切换姿态，线性图标保持静止。</p>
      <p>要在悬停按钮时播放其中图标的动效，请把按钮的状态传给 <code>hover</code>：</p>
      <Code lang="tsx" code={`const hovered = signal(false);

<View
  onPress={remove}
  onMouseEnter={() => hovered.set(true)}
  onMouseLeave={() => hovered.set(false)}
>
  <LineIcon icon={TrashIcon} hover={hovered()} />
  <Text>Delete</Text>
</View>`} />
      <h2>属性</h2>
      <table>
        <thead><tr><th>名称</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>宽度和高度，单位为点，默认 24。</td></tr>
          <tr><td><code>color</code></td><td>图标的颜色。未设置时，线性图标使用所在位置的文字颜色，双色图标为 <code>#5A76F2</code>，分层图标为 <code>#5393FF</code>。</td></tr>
          <tr><td><code>hover</code></td><td>为 <code>true</code> 时播放动效。未设置时，动效由鼠标悬停触发。</td></tr>
          <tr><td><code>label</code></td><td>无障碍标签。未设置时，图标视为装饰，对辅助技术隐藏。</td></tr>
          <tr><td><code>variant</code></td><td>分层图标：<code>color</code>（默认）或 <code>soft</code>。线性图标：<code>outline</code>（默认）、<code>line-duo</code>、<code>fill</code> 或 <code>solid-tint</code>。</td></tr>
          <tr><td><code>strokeWidth</code></td><td>线性图标：线条粗细，默认 2。任何大于 0 的粗细都与网页版的绘制结果相同。</td></tr>
          <tr><td><code>lightColor</code></td><td>双色图标：浅色主体的颜色。线性图标：line-duo 变体中浅色部分的颜色。未设置时与网页版一样，由 <code>color</code> 混合得出。</td></tr>
          <tr><td><code>fillColor</code></td><td>线性图标：solid-tint 变体中填充区域的颜色。</td></tr>
          <tr><td><code>badgeColor</code></td><td>角标（例如加号或对勾）的颜色。</td></tr>
          <tr><td><code>semanticBadge</code></td><td>改为按含义给角标上色：添加为绿色，移除为红色。</td></tr>
          <tr><td><code>active</code></td><td>分层图标：切换有开启状态的图标（例如书签）。</td></tr>
        </tbody>
      </table>
      <p>在 Rust 中，属性名改为下划线写法，例如 <code>stroke_width</code>；变体类型为 <code>LineVariant</code> 和 <code>LayeredVariant</code>。</p>
      <h2>应用体积</h2>
      <p>只有代码中用到的图标会打包进应用。</p>
      <h2>与网页版的差异</h2>
      <ul>
        <li>未设置颜色的线性图标使用文字颜色，其中的浅色部分是该颜色的半透明效果；网页版则是与白色混合。</li>
        <li>有几十个图标包含文字，例如 <code>calendar</code> 和 <code>languages</code>。这些文字用 Go Bold 字体的轮廓绘制，与网页版使用的系统字体略有不同。</li>
      </ul>
      <h2>更新</h2>
      <p>新图标随新版本发布。要更新，请在 <code>nsh.json</code>（TSX）或 <code>Cargo.toml</code>（Rust）中调高 <code>kubai-icons-nsh</code> 的版本号。</p>
      <p>软件包支持 NSH 0.11 及之后的所有版本，NSH 每次发布新版本后都会进行测试。</p>
      <p>每次发布时，软件包都会从主仓库的 <a href={`${REPO}/tree/master/packages/nsh`}>packages/nsh</a> 发布出来。问题请提交到主仓库。</p>
    </Prose>
  );
}
