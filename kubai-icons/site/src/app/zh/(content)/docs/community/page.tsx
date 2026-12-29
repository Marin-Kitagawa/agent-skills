import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title } from "@/components/docs/prose";
import { COMMUNITY_UPDATED, longDate } from "@/lib/doc-date";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "社区软件包", path: "/zh/docs/community/", description: "由社区开发者制作和维护的非官方软件包，用于在 Rust、Python、Compose Multiplatform、Avalonia 等环境中使用 Kubai Icons。" });

export default function Page() {
  return (
    <Prose>
      <Title lead={"本页收录由社区开发者制作和维护的非官方软件包，用于在其他语言和框架中使用 Kubai Icons。"}>社区软件包</Title>
      <p className="text-control text-muted-foreground">更新时间：<time dateTime={COMMUNITY_UPDATED}>{longDate(COMMUNITY_UPDATED, "zh")}</time></p>
      <table className="stack-phone">
        <thead><tr><th>包名</th><th>适用场景</th><th>风格</th></tr></thead>
        <tbody>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/Chevey339/kubai_icons_flutter">kubai_icons_flutter</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">Chevey339</span></td><td>Flutter 应用，另有<Link href="/zh/docs/flutter/">官方软件包</Link></td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色、线性</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/cuberwu/kubai-icons-compose">kubai-icons-compose</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">cuberwu</span></td><td>Compose Multiplatform 应用，支持 Android、iOS 和桌面端</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色、线性</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/OvertakeWin/kubai-icons-rune">kubai-icons-rune</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">OvertakeWin</span></td><td>基于 Rune 的 Rust 原生应用</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色、线性</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/phucdm2012/KubaiIcons">KubaiIcons</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">phucdm2012</span></td><td>Python 程序，将图标输出为 NumPy 数组格式的静态图像</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色、线性</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/Sylinko/KubaiIcons.Avalonia">KubaiIcons.Avalonia</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">Sylinko</span></td><td>基于 Avalonia 的 .NET 应用</td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/native-shell/nsh-icon">nsh-icon-kubai</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">native-shell</span></td><td>基于 Native Shell（NSH）的 Rust 和 TSX 应用，仅提供静态图标，另有<Link href="/zh/docs/nsh/">官方软件包</Link></td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">双色、线性</td></tr>
          <tr><td className="lg:whitespace-nowrap"><a href="https://github.com/honsunrise/nsh-icons">nsh-icons-kubai</a><br /><span className="inline-block ps-[1.3em] font-normal text-muted-foreground">honsunrise</span></td><td>基于 Native Shell（NSH）的 Rust 和 TSX 应用，另有<Link href="/zh/docs/nsh/">官方软件包</Link></td><td className="max-sm:text-muted-foreground md:whitespace-nowrap">分层、双色、线性</td></tr>
        </tbody>
      </table>
      <p>各软件包的版本号独立于官方软件包，可能尚未包含最新图标。安装方法和许可证以对应仓库的说明为准。</p>
      <p>如在使用中遇到问题，请在对应软件包的仓库中反馈。</p>
      <h2>申请收录</h2>
      <p>如需在本页收录你制作的软件包，请 <a href={`${REPO}/issues/new?template=feedback.yml`}>提交 Issue</a>，并附上仓库链接。</p>
    </Prose>
  );
}
