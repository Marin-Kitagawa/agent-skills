import { pageMeta } from "@/lib/seo";
import { Prose, Title, Code } from "@/components/docs/prose";
import { FLUTTER_PACKAGE, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Flutter 动态图标", path: "/zh/docs/flutter/", description: "添加 kubai_icons 软件包，在 Flutter 应用中原生绘制分层、双色和线性图标并播放动效，支持所有平台。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai_icons</code> 是一个 Flutter 软件包，直接绘制分层、双色和线性图标，动效与网页版相同。它不使用 SVG 文件和图标字体，也没有任何第三方依赖。</>}>Flutter</Title>
      <h2>安装</h2>
      <Code lang="bash" code={`flutter pub add ${FLUTTER_PACKAGE}`} />
      <p>要求 Flutter 3.32 或更高版本。版本号与 npm 软件包保持一致。</p>
      <h2>使用</h2>
      <p>每种风格有各自的组件和图标列表：</p>
      <Code lang="dart" code={`import 'package:kubai_icons/kubai_icons.dart';

const KubaiIcon(KubaiIcons.folder, color: kubaiBlue)
const KubaiDuotoneIcon(KubaiDuotoneIcons.folder, color: kubaiIndigo)
const KubaiLineIcon(KubaiLineIcons.folder)`} />
      <p>名称是网站上的图标名称改为驼峰写法：<code>alarm-clock</code> 写作 <code>alarmClock</code>。名称拼错时无法通过编译。</p>
      <h2>动效</h2>
      <p>鼠标悬停在图标上时播放动效，点按图标时播放一次。要在其他情况下播放：</p>
      <Code lang="dart" code={`// With the button around it
KubaiMotionArea(
  child: FilledButton.icon(
    onPressed: save,
    icon: const KubaiLineIcon(KubaiLineIcons.download),
    label: const Text('Save'),
  ),
)

KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)       // while your state is true
KubaiDuotoneIcon(KubaiDuotoneIcons.bell, trigger: unread)    // once per change
KubaiIcon(KubaiIcons.folder, progress: animation.value)      // held at a point, from 0 to 1
const KubaiIcon(KubaiIcons.folder, interactive: false)       // not at all`} />
      <ul>
        <li><code>KubaiMotionArea</code>：它的任意位置被悬停、点按或获得键盘焦点时，里面的图标都会播放动效。它只监听事件，不影响里面的按钮。</li>
        <li><code>active</code>：分层和双色图标在值为 true 时播放进入动效，变为 false 时返回，适合开关和选中的标签页。线性图标在值每次变为 true 时播放一次，循环动效会一直重复到值变为 false。</li>
        <li><code>trigger</code>：值每变化一次，动效播放进入并返回一次，例如未读消息数变化时。</li>
        <li><code>progress</code>：让图标停在动效中的某个位置，0 为静止状态，1 为动效完全进入。</li>
      </ul>
      <p>系统开启“减弱动态效果”后，分层和双色图标会直接切换到每个姿态，线性图标保持静止。</p>
      <h2>选项</h2>
      <table>
        <thead><tr><th>参数</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>宽度和高度。不设置时使用 <code>IconTheme</code> 的尺寸，通常为 24。</td></tr>
          <tr><td><code>color</code></td><td>主色，图标中的所有颜色都由它生成。不设置时使用 <code>IconTheme</code> 的颜色。<code>kubaiBlue</code> 和 <code>kubaiIndigo</code> 是本站使用的颜色。</td></tr>
          <tr><td><code>badgeColor</code></td><td>角标（例如加号或对勾）的颜色。不设置时使用 <code>color</code>。</td></tr>
          <tr><td><code>semanticBadge</code></td><td>改为按含义给角标着色：添加为绿色，移除为红色。</td></tr>
          <tr><td><code>semanticLabel</code></td><td>无障碍标签。不设置时，图标视为装饰性内容，辅助技术不会读出。</td></tr>
          <tr><td><code>variant</code></td><td>分层图标：<code>KubaiIconVariant.color</code>（默认）或 <code>.soft</code>。线性图标：<code>KubaiLineVariant.outline</code>（默认）、<code>.lineDuo</code>、<code>.fill</code> 或 <code>.solidTint</code>。</td></tr>
          <tr><td><code>selected</code></td><td>分层图标：点按切换的图标（例如书签）是否为开启状态。点按改变状态时会调用 <code>onSelectedChanged</code>。</td></tr>
          <tr><td><code>lightColor</code></td><td>双色图标：浅色调。不设置时与网页版一样，由 <code>color</code> 混合得出。</td></tr>
          <tr><td><code>strokeWidth</code></td><td>线性图标：线条粗细，默认为 2。任何大于 0 的值都与网页版的绘制结果相同。</td></tr>
        </tbody>
      </table>
      <p>投影会稍微超出图标的尺寸，请在图标周围留出一点空间。</p>
      <h2>应用体积</h2>
      <p>只有代码中用到的图标会打包进应用。</p>
      <p>制作图标选择器时，<code>package:kubai_icons/catalog.dart</code> 列出了所有图标及其分类和标签。使用其中的列表，会把该风格的所有图标打包进应用。</p>
      <h2>与网页版的差异</h2>
      <p>有几十个图标包含文字，例如 <code>calendar</code> 和 <code>languages</code>。这些文字用 Go Bold 字体的轮廓绘制，与网页版使用的系统字体略有不同。</p>
      <h2>更新</h2>
      <p>新图标随新版本发布。要更新，请运行 <code>flutter pub upgrade --major-versions kubai_icons</code>。</p>
      <p>每次发布时，软件包都会从主仓库的 <a href={`${REPO}/tree/master/packages/flutter`}>packages/flutter</a> 发布出来。问题请提交到主仓库。</p>
    </Prose>
  );
}
