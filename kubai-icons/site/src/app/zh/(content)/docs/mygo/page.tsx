import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "MyGo 动态图标", path: "/zh/docs/mygo/", description: "添加 Kubai Icons 的 Go 模块，在 MyGo 应用中原生绘制分层、双色和线性图标及其悬停动效，不使用 Web View。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<>Kubai Icons for MyGo 是用于 <a href="https://github.com/egoist/mygo">MyGo</a> 原生界面的 Go 模块。分层、双色和线性图标都由 MyGo 自己绘制，悬停动效与网页版相同，不使用 Web View。</>}>MyGo</Title>
      <p>它由 <a href="https://github.com/houko">@houko</a>（小莫）开发，最早以 <a href="https://github.com/yldm-tech/mygo-kubai-icons">yldm-tech/mygo-kubai-icons</a> 发布，是图标的第一个 Go 移植，现已并入 Kubai Icons 主仓库。见<a href="#credits">致谢</a>。</p>
      <h2>安装</h2>
      <Code lang="bash" code="go get github.com/kubai087/kubai-icons/packages/mygo/kubai@latest" />
      <p>需要 Go 1.27.3 和 MyGo v0.8.3 或更高版本。版本号与 npm 软件包一致，同一版本对应同一次 Kubai Icons 发布中的图标。</p>
      <p>模块包含全部三种风格，各在一个包里：<code>kubai</code> 是<Link href="/zh/docs/customize/">分层图标</Link>的彩色和柔和两种变体，<code>duotone</code> 是<Link href="/zh/docs/guides/duotone/">双色图标</Link>，<code>line</code> 是<Link href="/zh/docs/guides/line/">线性图标</Link>。一次 <code>go get</code> 即可添加整个模块。</p>
      <h2>用法</h2>
      <p>每个图标是一个函数，返回 <code>*kubai.Icon</code>。<code>View</code> 显示图标，指针悬停时播放动效：</p>
      <Code lang="go" code={`import (
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

func sidebar(c *ui.Context) {
	ui.Row(c).Gap(8).Children(func() {
		kubai.Folder().View(c, kubai.Options{Size: 24})
		ui.Text(c, "Documents")
	})
}`} />
      <p>函数名是网站上的图标名称改写成 MixedCaps：<code>folder-plus</code> 是 <code>FolderPlus</code>，<code>wifi-off</code> 是 <code>WifiOff</code>。带角标和斜杠的图标也有各自的函数，例如 <code>FolderCheck</code> 和 <code>BellOff</code>。</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>字段</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>宽高，单位 DIP，默认 24。投影会略超出这个范围。</td></tr>
          <tr><td><code>Color</code></td><td>主色，默认 <code>kubai.DefaultColor</code>（#5393FF）。图标的所有颜色都由它推导，与网页版相同。</td></tr>
          <tr><td><code>Variant</code></td><td><code>kubai.Color</code>（默认）或 <code>kubai.Soft</code>，与网页版的变体相同。</td></tr>
          <tr><td><code>BadgeColor</code></td><td>角标圆底的颜色。不设置时为深灰色。</td></tr>
          <tr><td><code>SemanticBadge</code></td><td>改为按含义给角标上色：添加是绿色，删除是红色。</td></tr>
          <tr><td><code>Hovered</code></td><td>按悬停状态播放动效，让按钮等父元素来控制：<code>{"Options{Hovered: button.Hovered()}"}</code>。</td></tr>
          <tr><td><code>Still</code></td><td>无论指针怎样移动都保持静止。<code>Hovered</code> 仍然可以让它播放动效。</td></tr>
          <tr><td><code>Active</code></td><td>点击切换类图标的选中状态，例如已收藏的书签。<code>Icon.Tap()</code> 返回图标是否可以点击切换。</td></tr>
          <tr><td><code>NoShadow</code></td><td>不画投影。</td></tr>
          <tr><td><code>Label</code></td><td>无障碍标签。不设置时，图标视为装饰，辅助技术会忽略它。</td></tr>
        </tbody>
      </table>
      <p>动效时长 460 ms，曲线与网页版相同。开启减少动态效果后，图标直接切换到各个状态，不播放动画。</p>
      <p>菜单图标、托盘图标这类只接受 SVG、不接受视图的地方，用 <code>Icon.SVG(options, hovered)</code> 取得静止状态或悬停结束状态的 <code>*ui.SVG</code>（不含投影）。</p>
      <h2>双色和线性图标</h2>
      <p><code>duotone</code> 和 <code>line</code> 两个包的用法与 <code>kubai</code> 相同：每个图标是一个与网站上同名的函数，<code>View</code> 在指针悬停时播放动效。每个包有自己的 <code>Options</code>：</p>
      <Code lang="go" code={`import (
	"github.com/kubai087/kubai-icons/packages/mygo/duotone"
	"github.com/kubai087/kubai-icons/packages/mygo/line"
)

duotone.Folder().View(c, duotone.Options{Size: 24})
line.Folder().View(c, line.Options{Size: 24})
line.Folder().View(c, line.Options{Size: 24, Variant: line.Fill})
line.Folder().View(c, line.Options{Size: 24, Variant: line.SolidTint, StrokeWidth: 1.5})`} />
      <table>
        <thead><tr><th>字段</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>宽高，单位 DIP，默认 24。</td></tr>
          <tr><td><code>Color</code></td><td>双色：主色，默认 #5A76F2。线性：描边颜色，默认黑色。</td></tr>
          <tr><td><code>Light</code></td><td>双色：浅色主体的颜色。线性：线性双色（line-duo）变体里浅色部分的颜色。不设置时由 <code>Color</code> 调出，与网页版相同。</td></tr>
          <tr><td><code>FillColor</code></td><td>线性：面性填充（solid-tint）变体里填色区域的颜色。不设置时由 <code>Color</code> 调出，与网页版相同。</td></tr>
          <tr><td><code>BadgeColor</code></td><td>角标（如加号、对勾）的颜色。不设置时与 <code>Color</code> 相同。</td></tr>
          <tr><td><code>Variant</code></td><td>线性：<code>line.Outline</code>（默认）、<code>line.LineDuo</code>、<code>line.Fill</code> 或 <code>line.SolidTint</code>，与网页版的四种变体相同。</td></tr>
          <tr><td><code>StrokeWidth</code></td><td>线性：描边宽度，默认 2。大于 0 的任意宽度都按网页版的方式绘制。</td></tr>
          <tr><td><code>Fill</code></td><td>线性：等同于 <code>Variant: line.Fill</code>。</td></tr>
          <tr><td><code>Hovered</code></td><td>按悬停状态播放动效，让按钮等父元素来控制。</td></tr>
          <tr><td><code>Still</code></td><td>无论指针如何，图标都保持静止。<code>Hovered</code> 仍然可以让它动。</td></tr>
          <tr><td><code>Label</code></td><td>无障碍标签。</td></tr>
        </tbody>
      </table>
      <p>双色图标保持悬停姿态，直到指针离开。线性动效播放一次后回到静止状态；循环动效（例如 Wi-Fi 信号格）在指针停留时重复，并在一个周期结束时停下。开启「减少动态效果」后，图标不播放动画。</p>
      <p>线性图标提供与网页版相同的四种变体，描边宽度不限。<code>Icon.SVG(options, false)</code> 返回静止状态的 <code>*ui.SVG</code>。</p>
      <h2>文件大小</h2>
      <p>没有用到的图标不会进入可执行文件。一个基础图标和它带角标、斜杠的版本共用一块压缩数据，第一次显示其中任意一个时才解码。<code>all</code> 包按名称列出全部分层图标，适合图库和选择器；导入它会把所有分层图标都打包进可执行文件。双色和线性图标同样只打包用到的。</p>
      <p>每块数据的中位数是 1.2 KB，最大不到 16 KB。导入 <code>all</code> 后，一个测试程序增大了 3.3 MB。</p>
      <h2>图库</h2>
      <p>图库示例展示全部图标，运行方式：</p>
      <Code lang="bash" code="go run github.com/kubai087/kubai-icons/packages/mygo/examples/gallery@latest" />
      <p>可以按分类浏览，用中文或英文名称搜索，选择主色、柔和变体和尺寸，悬停图标播放动效。点击图标可以查看大图预览和对应的 Go 代码。图库也可以用 <code>GOOS=js GOARCH=wasm</code> 编译到浏览器中运行。</p>
      <h2>与网页版的差异</h2>
      <p>MyGo 的 SVG 渲染器不支持滤镜和文字，因此：</p>
      <ul>
        <li>图形顶边那道很淡的高光边缘是硬的，网页版的边缘是渐隐的。</li>
        <li>几十个图标里的文字，例如 <code>calendar</code> 和 <code>languages</code>，用 Go Bold 字体的轮廓绘制，和网页版使用的系统字体略有不同。</li>
        <li>键盘聚焦不会自动播放动效。需要时，把聚焦控件的状态传给 <code>Hovered</code>。</li>
      </ul>
      <p>双色和线性图标与网页版看起来一致。</p>
      <h2>实现原理</h2>
      <p>Go 版图标由本仓库中的图标生成。分层图标由生成器用本库自己的代码，沿动效在关键帧处绘制；关键帧的位置保证相邻两帧之间按直线插值时，与实际动效的误差不超过 0.04 个画布单位。运行时，软件包在关键帧之间插值，把每一帧交给界面框架的 SVG 渲染器绘制。</p>
      <p>双色和线性两个包保存每个图标的图形和本库定义的动效，运行时用 Go 版的动效代码计算每一帧，所以弹簧、循环和依次开始的部件都与网页版一致。测试会把它们的姿态与本库自己的结果逐一比较。</p>
      <h2>更新</h2>
      <p>新图标会随新版本发布。更新时，再次对模块运行带 <code>@latest</code> 的 <code>go get</code>。</p>
      <p>模块位于主仓库的 <a href={`${REPO}/tree/master/packages/mygo`}>packages/mygo</a>，每次发布时打标签。问题请在那里反馈。</p>
      <h2 id="credits">致谢</h2>
      <p>Kubai Icons for MyGo 由 <a href="https://github.com/houko">@houko</a>（小莫）开发，包括生成器、运行时、投影、字形表和图库。它的提交历史保留在 Kubai Icons 仓库中，<Link href="/zh/docs/nsgo/">NSGo 软件包</Link>也基于它的生成器。你可以在 GitHub 上<a href="https://github.com/sponsors/houko">赞助 houko</a>。</p>
      <p>两个 Go 模块里的双色和线性包由 <a href="https://github.com/Peek-A-Booo">@Peek-A-Booo</a>（Ethan） 开发，他把本库的动效代码移植到了 Go。</p>
    </Prose>
  );
}
