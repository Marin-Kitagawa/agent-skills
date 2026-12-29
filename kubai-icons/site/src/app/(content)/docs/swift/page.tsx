import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO, SWIFT_REPO } from "@/lib/site";
import { PACKAGE_VERSION } from "@/lib/version";

export const metadata = pageMeta({ title: "Animated SwiftUI icons", path: "/docs/swift/", description: "Add the KubaiIcons Swift package to draw and animate Kubai icons natively in SwiftUI on iOS, macOS, visionOS, tvOS and watchOS." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>KubaiIcons</code> is a Swift package that draws the icons natively in SwiftUI, each with the same motion as on the web. It uses no web view and no SVG renderer, and has no dependencies.</>}>Swift</Title>
      <h2>Install</h2>
      <p>In Xcode, choose <strong>File › Add Package Dependencies…</strong> and enter the package URL:</p>
      <Code lang="text" code={SWIFT_REPO} />
      <p>Or add it to <code>Package.swift</code>:</p>
      <Code lang="swift" code={`dependencies: [
    .package(url: "${SWIFT_REPO}", from: "${PACKAGE_VERSION}"),
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "KubaiIcons", package: "kubai-icons-swift"),
    ]),
]`} />
      <p>It requires iOS 17, macOS 14, tvOS 17, watchOS 10 or visionOS 1. Versions follow the npm packages.</p>
      <p>The icon data for all three styles is about 1.7 MB compressed. Each style&apos;s data is read the first time one of its icons is drawn.</p>
      <h2>Styles</h2>
      <p>Each style has its own view and its own list of names. The package includes these styles:</p>
      <table>
        <thead><tr><th>Style</th><th>View</th><th>Names</th></tr></thead>
        <tbody>
          <tr><td><Link href="/docs/customize/">Layered</Link> (default)</td><td><code>KubaiIcon</code></td><td><code>KubaiIconName</code></td></tr>
          <tr><td><Link href="/docs/guides/duotone/">Two-tone</Link></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiDuotoneName</code></td></tr>
          <tr><td><Link href="/docs/guides/line/">Line</Link></td><td><code>KubaiLineIcon</code></td><td><code>KubaiLineName</code></td></tr>
        </tbody>
      </table>
      <h2>Layered icons</h2>
      <p>Import the module and pass an icon name:</p>
      <Code lang="swift" code={`import KubaiIcons

KubaiIcon(.folder)                              // plays while the pointer is over it
KubaiIcon(.folder, isActive: dropTarget)        // runs in while true, back when false
KubaiIcon(.bell, trigger: unreadCount)          // plays in and back once per change
KubaiIcon(.bookmark, isOn: saved)               // tap icons: the saved state
KubaiIcon(.folderPlus, color: .green, variant: .soft, badge: .semantic)
KubaiIcon(.folder, progress: 0.5)               // a still, halfway into its motion`} />
      <table className="props-phone">
        <thead><tr><th>Parameter</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>Width and height in points. <code>nil</code> fills the frame you give the icon.</td></tr>
          <tr><td><code>color</code></td><td><code>.kubaiBlue</code></td><td>The accent color. The default is #5393FF. Every color in the icon is derived from it, as on the web.</td></tr>
          <tr><td><code>variant</code></td><td><code>.color</code></td><td><code>.color</code> or <code>.soft</code>, the same variants as on the web.</td></tr>
          <tr><td><code>isOn</code></td><td><code>nil</code></td><td>The on state of an icon that a tap toggles, such as <code>.bookmark</code>. Without it, a tap toggles the icon.</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>The badge color: <code>.primary</code>, <code>.semantic</code> or <code>.custom(Color)</code>. With <code>.semantic</code>, a plus or check is green, a minus or cross is red.</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from VoiceOver.</td></tr>
        </tbody>
      </table>
      <p>The drop shadow reaches a little outside the frame, so leave some room around the icon.</p>
      <p>Layered icons are drawn by SwiftUI, like the other styles. Their motion runs each icon&apos;s own web definition in JavaScriptCore, Apple&apos;s built-in script engine, so it matches the web frame for frame: JavaScriptCore works out the shapes for each frame, and SwiftUI draws them. It is not a web view: there is no page and no separate process, and it starts the first time an icon moves. watchOS has no JavaScriptCore, so there layered icons are drawn at rest, without motion. Two-tone and line icons still move on watchOS.</p>
      <h2>Two-tone icons</h2>
      <Code lang="swift" code={`import KubaiIcons

KubaiDuotoneIcon(.folder)                                  // plays while the pointer is over it
KubaiDuotoneIcon(.bell, isActive: isOn)                    // runs in while true, back when false
KubaiDuotoneIcon(.bell, trigger: unreadCount)              // plays in and back once per change
KubaiDuotoneIcon(.calendarCheck, size: 32, badge: .semantic)
KubaiDuotoneIcon(.heart, color: .pink, label: "Favorite")
KubaiDuotoneIcon(.download, progress: 0.5)                 // held halfway into its motion`} />
      <table className="props-phone">
        <thead><tr><th>Parameter</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>Width and height in points. <code>nil</code> fills the frame you give the icon.</td></tr>
          <tr><td><code>color</code></td><td><code>.kubaiPrimary</code></td><td>The accent color. The default is #5A76F2.</td></tr>
          <tr><td><code>light</code></td><td><code>color</code> at 40% over white</td><td>The light tone of the body.</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>The badge color: <code>.primary</code>, <code>.semantic</code> or <code>.custom(Color)</code>. With <code>.semantic</code>, a plus or check is green, a minus or cross is red.</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from VoiceOver.</td></tr>
        </tbody>
      </table>
      <h2>Line icons</h2>
      <p>Line icons take a stroke width and a variant, as on the web:</p>
      <Code lang="swift" code={`import KubaiIcons

KubaiLineIcon(.bell)                                       // plays when the pointer arrives
KubaiLineIcon(.wifi, isActive: searching)                  // a looping motion runs while true
KubaiLineIcon(.bell, trigger: unreadCount)                 // plays once per change
KubaiLineIcon(.bell, strokeWidth: 1.5, variant: .lineDuo, color: .indigo)
KubaiLineIcon(.globe, progress: 0.3)                       // a still, 30% into its motion`} />
      <table className="props-phone">
        <thead><tr><th>Parameter</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td><code>24</code></td><td>Width and height in points. <code>nil</code> fills the frame you give the icon.</td></tr>
          <tr><td><code>strokeWidth</code></td><td><code>2</code></td><td>The stroke width, any value above 0.</td></tr>
          <tr><td><code>variant</code></td><td><code>.outline</code></td><td><code>.outline</code>, <code>.lineDuo</code>, <code>.fill</code> or <code>.solidTint</code>: the <Link href="/docs/guides/line/">line variants</Link> <code>outline</code>, <code>line-duo</code>, <code>fill</code> and <code>solid-tint</code>.</td></tr>
          <tr><td><code>color</code></td><td><code>.primary</code></td><td>The line color. The default follows the text color.</td></tr>
          <tr><td><code>background</code></td><td><code>nil</code></td><td>The color that the light tone and fill of <code>.lineDuo</code> and <code>.solidTint</code> mix toward. Without one, white, or black in dark mode.</td></tr>
          <tr><td><code>badge</code></td><td><code>.primary</code></td><td>The badge color: <code>.primary</code>, <code>.semantic</code> or <code>.custom(Color)</code>. With <code>.semantic</code>, a plus or check is green, a minus or cross is red.</td></tr>
          <tr><td><code>label</code></td><td><code>nil</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from VoiceOver.</td></tr>
        </tbody>
      </table>
      <h2>Motion</h2>
      <p>A layered or two-tone icon holds its hover pose until the pointer leaves. A line motion plays once and returns to rest; looping ones, such as the Wi-Fi bars, repeat while the pointer stays and stop at the end of a cycle.</p>
      <p>By default, an icon plays its motion while the pointer is over it, on a Mac or an iPad with a pointer. iPhone has no pointer, so start the motion from your own state:</p>
      <ul>
        <li><code>isActive</code> runs a layered or two-tone motion in while it is true and back when it turns false, for toggles and selected tabs. A line icon plays each time it turns true, and a looping one repeats until it turns false.</li>
        <li><code>trigger</code> plays the motion in and back once each time its value changes, for example a count of unread messages.</li>
        <li><code>progress</code> holds the icon still at a point in its motion, from 0 at rest to 1 fully in.</li>
      </ul>
      <p>With Reduce Motion turned on, an icon jumps to each pose without animating.</p>
      <h2>Icon names</h2>
      <p>Names are the icon names on the website in camel case: <code>alarm-clock</code> is <code>.alarmClock</code>. A misspelled name fails to compile. <code>KubaiIconName(rawValue: &quot;alarm-clock&quot;)</code>, <code>KubaiDuotoneName(rawValue: &quot;alarm-clock&quot;)</code> and <code>KubaiLineName(rawValue: &quot;alarm-clock&quot;)</code> look an icon up by its web name, and <code>allCases</code> lists every icon of a style, each with its <code>category</code> and <code>tags</code>.</p>
      <h2>Why not SVG files</h2>
      <p>Xcode asset catalogs and <code>NSImage</code> draw SVG files with Apple&apos;s built-in renderer, which renders masks at low resolution and leaves out drop shadows. Most layered and soft files use masks, as do some line and two-tone files, so in Xcode these look blurry at larger sizes.</p>
      <p>The Swift package draws each icon from its shapes, so it stays sharp at every size and keeps its motion.</p>
      <h2>Why not a web view</h2>
      <p>The web packages also work inside a <code>WKWebView</code>, but a web view runs a full browser engine in its own process and loads a page before the icon appears. That is a lot for an icon, and slow in lists. The Swift package draws the same icons with the same motion natively. Use the web packages only where the screen is already a web page, as in a hybrid app.</p>
      <h2>UIKit and AppKit</h2>
      <p>The icons are SwiftUI views. In UIKit, put one in a <code>UIHostingController</code>; in AppKit, in an <code>NSHostingView</code>:</p>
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
      <p>To start the motion from UIKit code, keep the value you pass to <code>isActive</code> or <code>trigger</code> in an <code>@Observable</code> model that the view reads.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, choose <strong>File › Packages › Update to Latest Package Versions</strong> in Xcode.</p>
      <p>The package is published from <a href={`${REPO}/tree/master/packages/swift`}>packages/swift</a> in the main repository on each release. Report issues there.</p>
    </Prose>
  );
}
