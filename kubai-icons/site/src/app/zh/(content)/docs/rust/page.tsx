import { pageMeta } from "@/lib/seo";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO, RUST_PACKAGE } from "@/lib/site";

export const metadata = pageMeta({ title: "Rust 动态图标", path: "/zh/docs/rust/", description: "添加 kubai-icons 软件包，在任何 Rust 程序中以 SVG 绘制分层、双色和线性图标及其悬停动效。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons</code> 是一个 Rust 软件包，以 SVG 输出分层、双色和线性图标，可以是静止画面，也可以是动效中任意时刻的画面，动效与网页版相同。它不运行 JavaScript，也不依赖任何界面框架。</>}>Rust</Title>
      <h2>安装</h2>
      <Code lang="bash" code={`cargo add ${RUST_PACKAGE}`} />
      <p>要求 Rust 1.82 或更高版本。版本号与 npm 软件包保持一致。</p>
      <p>软件包返回的是 SVG 文本，显示时需要 SVG 渲染库（例如 <a href="https://crates.io/crates/resvg">resvg</a>）或 WebView。</p>
      <h2>使用</h2>
      <p>每种风格是一个模块，每个图标对应其中一个函数：</p>
      <Code lang="rust" code={`use kubai_icons::{duotone, layered, line};

let blue = [0x53, 0x93, 0xFF]; // red, green and blue

let folder = layered::folder().svg(&layered::paint(blue));
let camera = duotone::camera().svg(&duotone::paint(blue));
let lock = line::lock().look(line::Variant::Outline, 2.0).svg(&line::paint(blue));`} />
      <p>名称是网站上的图标名称改为下划线写法：<code>alarm-clock</code> 写作 <code>alarm_clock</code>。与 Rust 保留字相同的名称末尾加下划线，例如 <code>line::type_</code>。名称拼错时无法通过编译。</p>
      <h2>动效</h2>
      <p><code>Player</code> 保存屏幕上一个图标的状态。指针移入和移出时通知它，再向它获取每一帧：</p>
      <Code lang="rust" code={`use kubai_icons::layered;

let icon = layered::folder();
let paint = layered::paint([0x53, 0x93, 0xFF]);
let mut player = layered::Player::default();

// The pointer is over the icon. Times are milliseconds on your clock.
player.hover(icon, true, now);

// Draw it, and ask for the next frame while more is true.
let (svg, more) = player.frame(icon, now, &paint);`} />
      <ul>
        <li>分层和双色图标在悬停期间保持姿态，悬停结束后返回。</li>
        <li>线性图标播放一次，循环动效会一直重复到指针离开。</li>
        <li>不使用 <code>Player</code> 时，<code>svg_at</code> 可以绘制指定时刻的画面，时间从悬停开始算起，单位为毫秒。</li>
      </ul>
      <p>软件包不读取系统的“减弱动态效果”设置。该设置开启时，分层和双色图标请用 <code>jump</code> 代替 <code>hover</code>，线性图标保持静止。</p>
      <h2>选项</h2>
      <Code lang="rust" code={`use kubai_icons::layered::{self, Paint, Variant};

let icon = layered::folder_plus();
let paint = Paint {
    variant: Variant::Soft,
    badge: icon.tone(), // green for add, red for remove
    ..layered::paint([0x53, 0x93, 0xFF])
};
let svg = icon.svg(&paint);`} />
      <table>
        <thead><tr><th>名称</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>paint</code></td><td>图标的各种颜色，与网页版一样，由传入的一个颜色生成。</td></tr>
          <tr><td><code>badge</code></td><td>角标（例如加号或对勾）的颜色。分层和线性图标可以用 <code>tone</code> 取得与角标含义对应的颜色。</td></tr>
          <tr><td><code>Variant</code></td><td>分层图标：<code>Color</code>（默认）或 <code>Soft</code>。线性图标：<code>Outline</code>（默认）、<code>LineDuo</code>、<code>Fill</code> 或 <code>SolidTint</code>。</td></tr>
          <tr><td><code>look</code></td><td>线性图标：变体和线条粗细。任何大于 0 的粗细都与网页版的绘制结果相同。</td></tr>
          <tr><td><code>select</code></td><td>分层图标：切换有开启状态的图标（例如书签）。</td></tr>
          <tr><td><code>elements</code></td><td>不含 <code>&lt;svg&gt;</code> 元素的图形内容，可放进你自己的 SVG。</td></tr>
          <tr><td><code>ids</code></td><td>SVG 中 id 的前缀。多个图标放在同一个文档或网页中时，每个图标需要各自的前缀。</td></tr>
        </tbody>
      </table>
      <h2>应用体积</h2>
      <p>只有代码中用到的图标会打包进应用。</p>
      <p>制作图标选择器时，每个模块的 <code>ALL</code> 按名称列出了所有图标。使用它会把该风格的所有图标打包进应用。</p>
      <h2>与网页版的差异</h2>
      <p>有几十个图标包含文字，例如 <code>calendar</code> 和 <code>languages</code>。这些文字用 Go Bold 字体的轮廓绘制，与网页版使用的系统字体略有不同。</p>
      <h2>更新</h2>
      <p>新图标随新版本发布。要更新，请在 <code>Cargo.toml</code> 中调高 <code>kubai-icons</code> 的版本号。</p>
      <p>每次发布时，软件包都会从主仓库的 <a href={`${REPO}/tree/master/packages/rust`}>packages/rust</a> 发布出来。问题请提交到主仓库。它最初由 <a href="https://github.com/ahonn">ahonn</a> 开发，双色和线性图标的动效由其移植到 Rust。</p>
    </Prose>
  );
}
