import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { PACKAGES, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "React Native 动态图标", path: "/zh/docs/react-native/", description: "安装 kubai-icons-react-native，在 React Native 和 Expo 应用中以组件形式使用分层、双色和线性图标，点按时播放动效。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-react-native</code> 以 React Native 组件的形式提供分层、双色和线性图标，动效与网页版相同。图标用 <code>react-native-svg</code> 绘制，支持 Expo。</>}>React Native</Title>
      <h2>安装</h2>
      <p>使用 Expo：</p>
      <Code lang="bash" code={`npx expo install react-native-svg
npm install ${PACKAGES.reactNative}`} />
      <p>不使用 Expo：</p>
      <Code lang="bash" code={`npm install ${PACKAGES.reactNative} react-native-svg
npx pod-install`} />
      <p>要求 React Native 0.79 或更高版本，以及 <code>react-native-svg</code> 15 或更高版本。</p>
      <h2>使用</h2>
      <p>每个图标从各自的文件导入，文件名就是网站上的图标名称：</p>
      <Code lang="tsx" code={`import Bell from "kubai-icons-react-native/layered/icons/bell";
import Folder from "kubai-icons-react-native/duotone/icons/folder";
import Lock from "kubai-icons-react-native/line/icons/lock";

<Bell size={32} color="#F97316" />
<Folder size={32} color="#5A76F2" />
<Lock color="#1F2937" strokeWidth={1.5} />`} />
      <p>图标名称可以在<Link href="/zh/icons/">图标库</Link>中查找，各风格的区别见<Link href="/zh/docs/guides/styles/">选择风格</Link>。</p>
      <p>在网页上，分层图标的阴影和高光是 SVG 滤镜。这个软件包改用路径绘制，在 Android 上更流畅。显示效果与网页版非常接近，但不完全相同。</p>
      <h2>动效</h2>
      <p>点按图标时播放一次动效。要在其他情况下播放：</p>
      <Code lang="tsx" code={`import { KubaiMotionArea } from "kubai-icons-react-native";

// With the button around it
<KubaiMotionArea>
  <Pressable onPress={save}>
    <Download />
    <Text>Save</Text>
  </Pressable>
</KubaiMotionArea>

<Wifi active={connecting} />       // while your state is true
<Bell trigger={unread} />          // once per change
<Folder interactive={false} />     // not at all`} />
      <ul>
        <li><code>KubaiMotionArea</code>：点按它的任意位置，里面的图标都会播放动效。它只监听事件，不影响里面的按钮；滚动不算点按。</li>
        <li><code>active</code>：分层和双色图标在值为 true 时播放进入动效，变为 false 时返回，适合开关和选中的标签页。有两种状态的分层图标（例如 <code>bookmark</code>）则会切换到另一种状态。线性图标在值每次变为 true 时播放一次，循环动效会一直重复到值变为 false。</li>
        <li><code>trigger</code>：值每变化一次，动效播放一次，例如未读消息数变化时。</li>
      </ul>
      <p>设置了 <code>active</code> 或 <code>trigger</code> 的图标，点按时不再播放动效。</p>
      <p>系统开启“减弱动态效果”后，分层和双色图标会直接切换到每个姿态，线性图标保持静止。</p>
      <h2>选项</h2>
      <table>
        <thead><tr><th>参数</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>宽度和高度，默认为 24。</td></tr>
          <tr><td><code>color</code></td><td>主色，图标中的所有颜色都由它生成，默认为黑色。React Native 中的图标无法继承文字颜色，需要自行设置，深色模式下也是如此。</td></tr>
          <tr><td><code>badgeColor</code></td><td>角标（例如加号或对勾）的颜色。设为 <code>&quot;semantic&quot;</code> 时按含义着色：添加为绿色，移除为红色。</td></tr>
          <tr><td><code>lightColor</code></td><td>双色和线性图标：浅色调。不设置时由 <code>color</code> 混合得出。</td></tr>
          <tr><td><code>accessibilityLabel</code></td><td>无障碍标签。不设置时，图标视为装饰性内容，辅助技术不会读出。</td></tr>
          <tr><td><code>strokeWidth</code></td><td>线性图标：线条粗细，默认为 2。</td></tr>
          <tr><td><code>variant</code></td><td>分层图标：<code>color</code>（默认）或 <code>soft</code>。线性图标：<code>outline</code>（默认）、<code>line-duo</code>、<code>fill</code> 或 <code>solid-tint</code>。</td></tr>
          <tr><td><code>background</code></td><td>线性图标：<code>line-duo</code> 和 <code>solid-tint</code> 的浅色调与这个颜色混合得出，默认为白色。</td></tr>
        </tbody>
      </table>
      <p>其他参数会传给 <code>Svg</code> 组件；分层图标的其他参数会传给外层的 <code>View</code>。颜色可以使用 React Native 支持的任何写法。</p>
      <p>线性图标可以通过<Link href="/zh/docs/guides/style-engine/">风格引擎</Link>在圆润与锐利之间调整造型。</p>
      <h2>应用体积</h2>
      <p>逐个导入图标时，只有用到的图标会打包进应用。也可以按名称导入：</p>
      <Code lang="tsx" code={`import { Bell } from "kubai-icons-react-native/layered";
import { Folder } from "kubai-icons-react-native/duotone";
import { Lock } from "kubai-icons-react-native/line";`} />
      <p>按名称导入会经过一个列出该风格所有图标的文件。如果打包工具不移除未使用的代码，所有图标都会打包进应用。</p>
      <h2>更新</h2>
      <p>新图标随新版本发布。要更新，请运行 <code>npm install kubai-icons-react-native@latest</code>。</p>
      <p>源代码和 Expo 示例应用位于主仓库的 <a href={`${REPO}/tree/master/packages/react-native`}>packages/react-native</a>。问题请提交到主仓库。</p>
    </Prose>
  );
}
