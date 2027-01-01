import { pageMeta } from "@/lib/seo";
import { Prose, Title } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "许可证", path: "/zh/license/", description: "Kubai Icons 的许可方式：图标和软件包采用 MIT 许可证，网站保留所有权利，Agent Skill 源码可见。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={"图标和软件包采用 MIT 许可证，网站保留所有权利，Skill 源码可见。"}>许可证</Title>
      <div className="my-5 space-y-5">
          <p>本页为中文译文，如有歧义，以英文版为准。</p>
          <h2>图标和软件包</h2>
          <p>图标以及软件包 <code>kubai-icons</code>、<code>kubai-icons-react</code>、<code>kubai-icons-vue</code>、<code>kubai-icons-svelte</code>、<code>kubai-icons-solid</code>、<code>kubai-icons-react-native</code>、<code>kubai-icons-static</code>、<code>KubaiIcons</code>（Swift）、<code>kubai_icons</code>（Flutter）、<code>kubai-icons</code>（Rust）、<code>kubai-icons-nsh</code>（NSH）以及 MyGo 和 NSGo 的 Go 模块均依据 <a href={`${REPO}/blob/master/licenses/LICENSE-ICONS`}>MIT 许可证</a>发布。允许商业使用、修改和再分发，但须随源代码保留版权声明。在已发布的产品中无需署名。</p>
          <h2>风格引擎</h2>
          <p>风格引擎以 <code>kubai-icons-style</code> 发布，依据 <a href={`${REPO}/blob/master/licenses/LICENSE-ENGINE`}>Kubai 风格引擎许可证</a>以源码可见的方式提供。可免费用于任何产品，包括商业产品。调整过风格的图标不得作为图标库发布，引擎也不得用于其他图标库或图标工具。</p>
          <h2>网站</h2>
          <p>本网站（包括其代码、文字、设计和版式）<a href={`${REPO}/blob/master/licenses/LICENSE-SITE`}>保留所有权利</a>。可以阅读其源代码，也可为参与贡献而在本地运行。复制、托管或再分发本网站须取得书面许可。网站上的图标仍适用 MIT 许可证。</p>
          <h2>Skill</h2>
          <p>Skill 依据 <a href={`${REPO}/blob/master/LICENSE`}>Kubai Icons 许可证</a>以源码可见的方式提供。可安装和运行，包括用于商业用途。使用 Skill 绘制的图标归其作者所有，但不得作为通用图标集、图标包或图标库发布或出售；为某一产品、品牌或组织制作的图标集（包括其设计系统）可以发布。</p>
          <p>各文件适用的许可证列于 <a href={`${REPO}/blob/master/LICENSING.md`}>LICENSING.md</a>。</p>
          <h2>署名</h2>
          <p>欢迎署名，但从不强制。如果你的产品用到了 Kubai Icons，或者你自己的图标集参考了它的思路，欢迎附上 <a href="https://icons.kubai.design/zh/">icons.kubai.design</a> 的链接。写一句“图标来自 Kubai Icons”就够了。</p>
          <h2>商标</h2>
          <p>Kubai 和 Lumno 的名称及徽标不在上述任何许可证的涵盖范围内。</p>
        </div>
    </Prose>
  );
}
