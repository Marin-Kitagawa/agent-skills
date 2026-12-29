import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO, SWIFT_REPO } from "@/lib/site";
import { PACKAGE_VERSION } from "@/lib/version";

export const metadata = pageMeta({ title: "SwiftUI 动态图标", path: "/zh/docs/swift/", description: "添加 KubaiIcons Swift 软件包，在 iOS、macOS、visionOS、tvOS 和 watchOS 的 SwiftUI 中原生绘制 Kubai 图标并播放动效。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>KubaiIcons</code> 是一个 Swift 软件包，用 SwiftUI 原生绘制图标，动效与网页版相同。它不使用 Web View，也不依赖 SVG 渲染器，没有任何第三方依赖。</>}>Swift</Title>
      <h2>安装</h2>
      <p>在 Xcode 中选择 <strong>File › Add Package Dependencies…</strong>，然后输入软件包地址：</p>
      <Code lang="text" code={SWIFT_REPO} />
      <p>也可以在 <code>Package.swift</code> 中添加：</p>
      <Code lang="swift" code={`dependencies: [
    .package(url: "${SWIFT_REPO}", from: "${PACKAGE_VERSION}"),
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "KubaiIcons", package: "kubai-icons-swift"),
    ]),
]`} />
      <p>要求 iOS 17、macOS 14、tvOS 17、watchOS 10 或 visionOS 1。版本号与 npm 软件包保持一致。</p>
      <p>三种风格的图标数据压缩后约 1.7 MB。每种风格的数据在第一次绘制该风格的图标时读取。</p>
      <h2>风格</h2>
      <p>每种风格有各自的视图和名称列表。软件包目前包含以下风格：</p>
      <table>
        <thead><tr><th>风格</th><th>视图</th><th>名称</th></tr></thead>
        <tbody>
          <tr><td><Link href="/zh/docs/customize/">分层</Link>（默认）</td><td><code>KubaiIcon</code></td><td><code>KubaiIconName</code></td></tr>
          <tr><td><Link href="/zh/docs/guides/duotone/">双色</Link></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiDuotoneName</code></td></tr>
          <tr><td><Link href="/zh/docs/guides/line/">线性</Link></td><td><code>KubaiLineIcon</code></td><td><code>KubaiLineName</code></td></tr>
        </tbody>
      </table>
      <h2>分层图标</h2>
      <p>导入模块，传入图标名称：</p>
      <Code lang="swift" code={`import KubaiIcons

KubaiIcon(.folder)                              // plays while the pointer is over it
KubaiIcon(.folder, isActive: dropTarget)        // runs in while true, back when false
KubaiIcon(.bell, trigger: unreadCount)          // plays in and back once per change
KubaiIcon(.bookmark, isOn: saved)               // tap icons: the saved state
KubaiIcon(.folderPlus, color: .green, variant: .soft, badge: .semantic)
KubaiIcon(.folder, progress: 0.5)               // a still, halfway into its motion`} />
      <table className="props-phone">
        <thead><tr><th>参数</th><th>默认值</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>宽度和高度，单位为 pt。设为 <code>nil</code> 时填满给定的 frame。</td></tr>
          <tr><td><code>color</code></td><td><code>.kubaiBlue</code></td><td>主色，默认为 #5393FF。图标中的所有颜色都由它生成，与网页版相同。</td></tr>
          <tr><td><code>variant</code></td><td><code>.color</code></td><td><code>.color</code> 或 <code>.soft</code>，与网页版的样式相同。</td></tr>
          <tr><td><code>isOn</code></td><td><code>nil</code></td><td>点按切换的图标（例如 <code>.bookmark</code>）的开启状态。不设置时，点按会切换图标状态。</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>角标颜色：<code>.primary</code>、<code>.semantic</code> 或 <code>.custom(Color)</code>。使用 <code>.semantic</code> 时，加号和对勾为绿色，减号和叉号为红色。</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>无障碍标签。不设置时，图标视为装饰性内容，VoiceOver 不会读出。</td></tr>
        </tbody>
      </table>
      <p>投影会稍微超出 frame，请在图标周围留出一点空间。</p>
      <p>分层图标和其他风格一样由 SwiftUI 绘制。它的动效在 JavaScriptCore（Apple 自带的脚本引擎）中运行每个图标在网页上的定义，因此与网页版逐帧一致：JavaScriptCore 计算每一帧的图形，再由 SwiftUI 绘制。它不是 web view，没有网页，也不会单独启动进程，在图标第一次播放动效时才启动。watchOS 没有 JavaScriptCore，分层图标在 watchOS 上以静止状态绘制，没有动效；双色和线性图标在 watchOS 上仍有动效。</p>
      <h2>双色图标</h2>
      <Code lang="swift" code={`import KubaiIcons

KubaiDuotoneIcon(.folder)                                  // plays while the pointer is over it
KubaiDuotoneIcon(.bell, isActive: isOn)                    // runs in while true, back when false
KubaiDuotoneIcon(.bell, trigger: unreadCount)              // plays in and back once per change
KubaiDuotoneIcon(.calendarCheck, size: 32, badge: .semantic)
KubaiDuotoneIcon(.heart, color: .pink, label: "Favorite")
KubaiDuotoneIcon(.download, progress: 0.5)                 // held halfway into its motion`} />
      <table className="props-phone">
        <thead><tr><th>参数</th><th>默认值</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>宽度和高度，单位为 pt。设为 <code>nil</code> 时填满给定的 frame。</td></tr>
          <tr><td><code>color</code></td><td><code>.kubaiPrimary</code></td><td>主色，默认为 #5A76F2。</td></tr>
          <tr><td><code>light</code></td><td><code>color</code> 以 40% 叠在白色上</td><td>主体的浅色调。</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>角标颜色：<code>.primary</code>、<code>.semantic</code> 或 <code>.custom(Color)</code>。使用 <code>.semantic</code> 时，加号和对勾为绿色，减号和叉号为红色。</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>无障碍标签。不设置时，图标视为装饰性内容，VoiceOver 不会读出。</td></tr>
        </tbody>
      </table>
      <h2>线性图标</h2>
      <p>线性图标和网页版一样，可以设置线条粗细和变体：</p>
      <Code lang="swift" code={`import KubaiIcons

KubaiLineIcon(.bell)                                       // plays when the pointer arrives
KubaiLineIcon(.wifi, isActive: searching)                  // a looping motion runs while true
KubaiLineIcon(.bell, trigger: unreadCount)                 // plays once per change
KubaiLineIcon(.bell, strokeWidth: 1.5, variant: .lineDuo, color: .indigo)
KubaiLineIcon(.globe, progress: 0.3)                       // a still, 30% into its motion`} />
      <table className="props-phone">
        <thead><tr><th>参数</th><th>默认值</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>宽度和高度，单位为 pt。设为 <code>nil</code> 时填满给定的 frame。</td></tr>
          <tr><td><code>strokeWidth</code></td><td><code>2</code></td><td>线条粗细，可以是任何大于 0 的值。</td></tr>
          <tr><td><code>variant</code></td><td><code>.outline</code></td><td><code>.outline</code>、<code>.lineDuo</code>、<code>.fill</code> 或 <code>.solidTint</code>，对应网页上的<Link href="/zh/docs/guides/line/">线性变体</Link> <code>outline</code>、<code>line-duo</code>、<code>fill</code> 和 <code>solid-tint</code>。</td></tr>
          <tr><td><code>color</code></td><td><code>.primary</code></td><td>线条颜色，默认跟随文字颜色。</td></tr>
          <tr><td><code>background</code></td><td><code>nil</code></td><td><code>.lineDuo</code> 和 <code>.solidTint</code> 的浅色调和填充色向哪种颜色混合。不设置时为白色，深色模式下为黑色。</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>角标颜色：<code>.primary</code>、<code>.semantic</code> 或 <code>.custom(Color)</code>。使用 <code>.semantic</code> 时，加号和对勾为绿色，减号和叉号为红色。</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>无障碍标签。不设置时，图标视为装饰性内容，VoiceOver 不会读出。</td></tr>
        </tbody>
      </table>
      <h2>动效</h2>
      <p>分层和双色图标会保持悬停姿态，直到指针离开。线性图标的动效播放一次后回到静止状态；循环播放的动效（例如 Wi-Fi 信号条）在指针停留期间重复，并在一轮结束时停下。</p>
      <p>默认情况下，指针悬停在图标上时播放动效，适用于 Mac 和连接了指针设备的 iPad。iPhone 没有指针，需要用自己的状态来触发动效：</p>
      <ul>
        <li><code>isActive</code>：分层和双色图标在值为 true 时播放进入动效，变为 false 时返回，适合开关和选中的标签页。线性图标在值每次变为 true 时播放一次，循环动效会一直重复到值变为 false。</li>
        <li><code>trigger</code>：值每变化一次，动效播放进入并返回一次，例如未读消息数变化时。</li>
        <li><code>progress</code>：让图标停在动效中的某个位置，0 为静止状态，1 为动效完全进入。</li>
      </ul>
      <p>开启“减弱动态效果”后，图标会直接切换到每个姿态，不播放动画。</p>
      <h2>图标名称</h2>
      <p>名称是网站上的图标名称改为驼峰写法：<code>alarm-clock</code> 写作 <code>.alarmClock</code>。名称拼错时无法通过编译。<code>KubaiIconName(rawValue: &quot;alarm-clock&quot;)</code>、<code>KubaiDuotoneName(rawValue: &quot;alarm-clock&quot;)</code> 和 <code>KubaiLineName(rawValue: &quot;alarm-clock&quot;)</code> 可以按网页上的名称查找图标，<code>allCases</code> 列出一种风格的所有图标，每个都带有 <code>category</code> 和 <code>tags</code>。</p>
      <h2>为什么不用 SVG 文件</h2>
      <p>Xcode 的 Asset Catalog 和 <code>NSImage</code> 使用 Apple 自带的渲染器绘制 SVG 文件，它会以低分辨率渲染蒙版（mask），并且不显示投影。大多数分层图标文件（包括柔和样式），以及部分线性和双色文件都用到了蒙版，因此在 Xcode 中放大后会显得模糊。</p>
      <p>Swift 软件包根据图形数据绘制每个图标，在任何尺寸下都保持清晰，并保留动效。</p>
      <h2>为什么不用 web view</h2>
      <p>网页的软件包也可以在 <code>WKWebView</code> 中使用，但 web view 会在单独的进程中运行完整的浏览器引擎，并且要先加载页面，图标才会显示。对一个图标来说开销太大，在列表中也会比较慢。Swift 软件包以原生方式绘制同样的图标和动效。只有当界面本来就是网页时（例如混合应用），才使用网页的软件包。</p>
      <h2>UIKit 和 AppKit</h2>
      <p>这些图标是 SwiftUI 视图。在 UIKit 中，把它放进 <code>UIHostingController</code>；在 AppKit 中，放进 <code>NSHostingView</code>：</p>
      <Code lang="swift" code={`import KubaiIcons
import SwiftUI

// UIKit, in a view controller
let host = UIHostingController(rootView: KubaiIcon(.folder, label: "Folder"))
host.sizingOptions = .intrinsicContentSize
host.view.backgroundColor = .clear
addChild(host)
view.addSubview(host.view)
host.didMove(toParent: self)

// AppKit
let icon = NSHostingView(rootView: KubaiIcon(.folder, label: "Folder"))`} />
      <p>要在 UIKit 代码中触发动效，把传给 <code>isActive</code> 或 <code>trigger</code> 的值放在视图读取的 <code>@Observable</code> 模型中。</p>
      <h2>更新</h2>
      <p>新图标随新版本发布。要更新，请在 Xcode 中选择 <strong>File › Packages › Update to Latest Package Versions</strong>。</p>
      <p>每次发布时，软件包都会从主仓库的 <a href={`${REPO}/tree/master/packages/swift`}>packages/swift</a> 发布出来。问题请提交到主仓库。</p>
    </Prose>
  );
}
