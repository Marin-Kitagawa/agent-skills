import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { DuotoneWall } from "@/learn/style-walls";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/duotone/";
export const metadata = learnMeta(HREF, "zh");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="除分层图标外，图标库还提供一部分双色面性图标：16 网格的实心图形，浅色主体加品牌色点缀，悬停时播放表现图标含义的动效。适用于界面中 16–48 像素的功能图标，如导航、按钮、列表和标签页。">
        {page.zhTitle}
      </Title>
      <DuotoneWall />
      <p>图标会依次播放动效，鼠标悬停时停在悬停姿态。如需搜索、换色或复制代码，在<Link href="/zh/icons/?style=duotone">图标库</Link>中选择<strong>双色</strong>。</p>
      <h2>在项目中使用</h2>
      <p>从 <code>duotone</code> 路径导入双色图标：</p>
      <Code lang="tsx" code={`import { Folder, BellOff } from "kubai-icons-react/duotone";

<Folder size={24} color="#5A76F2" />`} />
      <p>同一个图标在各风格中的名称相同。各软件包的导入路径，以及 Swift、Flutter、Rust 和 Go 中的写法，见<Link href="/zh/docs/guides/styles/">选择风格</Link>。</p>
      <h2>颜色</h2>
      <p>主色取 <code>color</code>，未设置时取 <code>currentColor</code>。浅色由主色以 40% 与白色混合得到。如需自行指定浅色（例如在深色背景上），设置 <code>--kd-b</code>：</p>
      <Code lang="css" code={`.sidebar .kubai-duotone { --kd-b: #2B3566; }`} />
      <p>分层图标的 <code>variant</code> 和 <code>badgeColor</code> 参数对双色图标无效。<code>svg-duotone/</code> 中的文件使用默认颜色 #5A76F2 和 #BDC8FA。</p>
      <h2>动效</h2>
      <p>每个图标在悬停时播放动效，<code>trigger</code>、<code>hover</code>、<code>title</code> 等参数与分层图标相同。例如盖子打开、日历撕下一页、信纸从信封中抽出。只在悬停时出现的部件在服务端渲染的标记中处于隐藏状态，脚本运行前不会闪现。开启“减弱动态效果”时，图标直接显示动作结束时的姿态。</p>
      <h2>变体</h2>
      <p><code>folder-plus</code>、<code>calendar-check</code>、<code>search-sparkle</code>、<code>bell-off</code> 等变体在同一物体上加一个角标：加号、减号、对勾、叉号、星光或斜线，大小和位置固定。</p>
      <h2>绘制更多图标</h2>
      <p>双色图标由 <Link href="/zh/skill/">kubai-duotone Skill</Link> 绘制，遵循同一套规则，每个图标在加入图标库前都经过自检。用它为自己的产品绘制的图标归你所有。</p>
    </Prose>
  );
}
